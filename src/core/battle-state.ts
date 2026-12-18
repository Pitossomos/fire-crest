import { createUnitFor } from './difficulty';
import { awayUnit, heroUnit } from './hero-unit';
import { BattleTally } from './records';
import type { BondState, CacheDef, Difficulty, Faction, InventorySlot, RosterEntry, StageDef, UnitPlacement } from '../data/types';
import { isActiveMember } from './roster';
import { lookup } from '../data';
import { MAX_ITEMS } from './party';
import type { GameDatabase } from '../data';
import { BattleMap } from './battle-map';
import { type Point, neighbors, pointKey } from './grid';
import { PHASE_ORDER } from './faction';
import { Unit } from './unit';
import { type ReachNode, attackTiles, buildPath, computeReach, movementTiles } from './pathfinding';
import { type CombatResult, type SupportFn, canAttackWith, inWeaponRange, resolveCombat } from './combat';
import { BondTracker, bondBonus } from './bonds';
import { HEAL_EXP, type LevelUp, combatExp, gainExp } from './leveling';
import { areHostile } from './faction';
import { Rng } from './rng';

export interface BattleOptions {
  /** Semente do RNG (combate e level-up reproduzíveis). */
  seed?: number;
  /** Unidades já montadas (campanha); padrão: criadas a partir da fase. */
  units?: Unit[];
  /** Laços salvos (dão bônus de combate e acumulam pontos). */
  bonds?: Record<string, BondState>;
  /** Próximo índice para ids de unidades novas (ao continuar uma batalha suspensa). */
  spawnIndex?: number;
  /** Dificuldade do save: vale para os reforços que surgem no meio da batalha. */
  difficulty?: Difficulty;
  /** Roster do save: quem já está no time chega por evento com os dados salvos (Novo Jogo+). */
  roster?: readonly RosterEntry[];
  /** Piso de nível efetivo dos inimigos (Novo Jogo+), também para os reforços. */
  enemyFloor?: number;
}

/** EXP ganha por uma unidade numa ação. */
export interface ExpGain {
  unit: Unit;
  amount: number;
  levelUps: LevelUp[];
}

/** Cura recebida por terreno no início da fase. */
export interface TerrainHeal {
  unit: Unit;
  amount: number;
}

export interface HealOutcome {
  amount: number;
  exp?: ExpGain;
  /** Laços que acabaram de liberar uma conversa. */
  bondsReady?: string[];
}

/** O que o grupo achou investigando nesta fase (vai para o save na vitória). */
export interface FoundLoot {
  /** Itens que não couberam no inventário de quem achou (vão para o baú). */
  items: InventorySlot[];
  /** Armas achadas (vão para o baú). */
  weapons: string[];
  /** Armaduras achadas (vão para o baú). */
  armors: string[];
}

/** Resultado de uma investigação. */
export interface InvestigateOutcome {
  cache?: CacheDef;
  /** Descrições curtas do que foi achado (para texto flutuante). */
  gained: string[];
  /** Fala do narrador. */
  text: string;
}

/** Falas para construções sem nada escondido (escolhidas pela posição). */
const EMPTY_LINES = [
  'Só poeira e teias de aranha.',
  'Gavetas vazias e um cheiro de fumaça antiga.',
  'Alguém já passou por aqui antes de vocês.',
  'Nada além de cinzas frias.',
  'Um velho diário ilegível. Nada de útil.',
];

export interface AttackOutcome {
  result: CombatResult;
  exp: ExpGain[];
  /** Laços que acabaram de liberar uma conversa. */
  bondsReady?: string[];
}

/** Áreas destacadas quando uma unidade é selecionada. */
export interface RangeInfo {
  reach: Map<string, ReachNode>;
  move: Point[];
  attack: Point[];
}

/**
 * Estado completo de uma batalha, sem dependência de renderização.
 * A cena Phaser lê este estado e envia comandos (mover, esperar, fim de fase).
 */
export class BattleState {
  readonly stage: StageDef;
  readonly map: BattleMap;
  readonly units: Unit[];
  readonly db: GameDatabase;
  readonly rng: Rng;
  turn = 1;
  phase: Faction = 'player';
  /** Objetivo "tomar" cumprido. */
  seized = false;
  /** Curas de terreno aplicadas no início da fase atual. */
  phaseHeals: TerrainHeal[] = [];
  private nextIndex: number;
  /** Tiles já investigados nesta fase ("x,y"). */
  readonly searched = new Set<string>();
  /** Achados das investigações nesta fase. */
  readonly found: FoundLoot = { items: [], weapons: [], armors: [] };
  /** Abates, dano e cura de cada herói nesta batalha (estatísticas e destaque). */
  readonly tally = new BattleTally();
  readonly difficulty: Difficulty;
  readonly roster: readonly RosterEntry[];
  readonly enemyFloor: number;
  /** Pontos de laço ganhos nesta fase. */
  readonly bonds: BondTracker;
  /** Bônus de apoio usado na previsão e no combate. */
  readonly support: SupportFn;
  /** Laços liberados no último fim de fase do jogador (para a cena avisar). */
  bondsReadyAtPhaseEnd: string[] = [];
  /**
   * Névoa: ids de quem lutou, revelados até o fim da próxima fase do jogador
   * (quem ataca da névoa fica à vista no turno em que o jogador responde).
   */
  readonly revealed = new Set<string>();

  constructor(stage: StageDef, db: GameDatabase, opts: BattleOptions = {}) {
    this.stage = stage;
    this.db = db;
    this.rng = new Rng(opts.seed ?? Date.now());
    this.map = new BattleMap(stage.map, db.terrain);
    this.difficulty = opts.difficulty ?? 'normal';
    this.roster = opts.roster ?? [];
    this.enemyFloor = opts.enemyFloor ?? 0;
    this.units = opts.units ?? stage.units.map((p, i) => createUnitFor(p, db, i, this.difficulty, this.enemyFloor));
    this.nextIndex = opts.spawnIndex ?? this.units.length;
    this.bonds = new BondTracker(db, opts.bonds ?? {});
    this.support = (u, at) => bondBonus(u, at, this.livingUnits, this.bonds.saved, db);
    for (const u of this.units) {
      if (!this.map.inBounds(u.position)) throw new Error(`${u.name} fora do mapa`);
      if (this.map.moveCost(u.position, u.classDef.movement) === null) throw new Error(`${u.name} em terreno intransponível`);
    }
  }

  /** Próximo índice para ids de unidades que entrarem em cena. */
  get spawnIndex(): number {
    return this.nextIndex;
  }

  get livingUnits(): Unit[] {
    return this.units.filter((u) => u.isAlive());
  }

  unitAt(p: Point): Unit | undefined {
    return this.units.find((u) => u.isAlive() && u.x === p.x && u.y === p.y);
  }

  unitsOf(faction: Faction): Unit[] {
    return this.livingUnits.filter((u) => u.faction === faction);
  }

  /** Movimento + alcance de ataque/cura de uma unidade a partir da posição atual. */
  rangeFor(unit: Unit): RangeInfo {
    const occupancy = (p: Point) => this.unitAt(p);
    const reach = computeReach(this.map, unit, occupancy);
    const move = movementTiles(reach, unit, occupancy);
    const attack = attackTiles(this.map, move, unit.weapon.minRange, unit.weapon.maxRange);
    return { reach, move, attack };
  }

  /** Move a unidade se o destino for válido; retorna o caminho percorrido. */
  moveUnit(unit: Unit, to: Point): Point[] {
    if (unit.faction !== this.phase) throw new Error(`Não é a fase de ${unit.faction}`);
    if (!unit.canAct()) throw new Error(`${unit.name} já agiu`);
    const range = this.rangeFor(unit);
    if (!range.move.some((p) => pointKey(p) === pointKey(to))) {
      throw new Error(`Destino inválido (${to.x},${to.y}) para ${unit.name}`);
    }
    const path = buildPath(range.reach, to);
    unit.moveTo(to);
    return path;
  }

  /**
   * Cria uma unidade no meio da batalha (reforço/recruta). Se o tile pedido
   * estiver ocupado, usa o tile livre e transponível mais próximo.
   */
  /**
   * Um herói do roster caído no Clássico, ou fora do time (`away`), não volta
   * por evento; ausente, só do outro lado, e perdido no Cinzento, nunca.
   */
  canSpawn(p: UnitPlacement): boolean {
    const e = p.characterId ? this.roster.find((r) => r.characterId === p.characterId) : undefined;
    if (!e) return true;
    return e.away ? p.faction !== 'player' && !e.lost : e.alive && p.faction !== 'enemy';
  }

  spawnUnit(p: UnitPlacement): Unit {
    const entry = p.characterId ? this.roster.find((r) => r.characterId === p.characterId) : undefined;
    const unit = entry && isActiveMember(entry)
      ? heroUnit(p, entry, this.db, this.nextIndex++)
      : entry?.away && p.faction !== 'player'
        ? awayUnit(p, entry, this.db, this.nextIndex++)
        : createUnitFor(p, this.db, this.nextIndex++, this.difficulty, this.enemyFloor);
    unit.moveTo(this.nearestFree(unit.position));
    this.units.push(unit);
    return unit;
  }

  private nearestFree(start: Point): Point {
    const seen = new Set([pointKey(start)]);
    const queue = [start];
    while (queue.length > 0) {
      const p = queue.shift()!;
      if (this.map.moveCost(p) !== null && !this.unitAt(p)) return p;
      for (const n of neighbors(p)) {
        if (this.map.inBounds(n) && !seen.has(pointKey(n))) {
          seen.add(pointKey(n));
          queue.push(n);
        }
      }
    }
    throw new Error('Mapa sem espaço livre');
  }

  /** Inimigos vivos que a unidade pode atacar da posição atual. */
  targetsInRange(unit: Unit): Unit[] {
    if (!canAttackWith(unit)) return [];
    return this.livingUnits.filter(
      (t) => areHostile(unit.faction, t.faction) && inWeaponRange(unit, unit.position, t.position),
    );
  }

  /** Executa um ataque, distribui EXP às unidades do jogador e marca o atacante como tendo agido. */
  attack(attacker: Unit, defender: Unit): AttackOutcome {
    if (!this.targetsInRange(attacker).includes(defender)) {
      throw new Error(`${attacker.name} não alcança ${defender.name}`);
    }
    const hpBefore: [number, number] = [attacker.hp, defender.hp];
    const result = resolveCombat(this.map, attacker, defender, this.rng, this.support);
    this.tally.recordCombat(attacker, defender, hpBefore, result);
    const exp: ExpGain[] = [];
    for (const [u, enemy, killed] of [
      [attacker, defender, result.defenderDied],
      [defender, attacker, result.attackerDied],
    ] as const) {
      if (u.faction !== 'player' || !u.isAlive()) continue;
      const dealt = result.strikes.some((s) => s.attackerId === u.id && s.damage > 0);
      const amount = combatExp(u, enemy, dealt, killed);
      exp.push({ unit: u, amount, levelUps: gainExp(u, amount, this.rng) });
    }
    attacker.hasActed = true;
    this.reveal(attacker, defender);
    const bondsReady = [attacker, defender].filter((u) => u.isAlive()).flatMap((u) => this.bonds.afterCombat(u, this.livingUnits));
    return { result, exp, bondsReady };
  }

  /** Névoa: deixa à vista quem vai lutar (até o fim da próxima fase do jogador). */
  reveal(...units: Unit[]): void {
    for (const u of units) this.revealed.add(u.id);
  }

  /** Aliados feridos que a unidade pode curar com o cajado da posição atual. */
  healTargets(unit: Unit): Unit[] {
    const w = unit.weapon;
    if (w.type !== 'staff' || !w.heal) return [];
    return this.livingUnits.filter(
      (t) => t !== unit && !areHostile(unit.faction, t.faction) && t.hp < t.maxHp
        && inWeaponRange(unit, unit.position, t.position),
    );
  }

  /** Cura com cajado: cura do cajado + MAG/2; dá EXP ao curandeiro do jogador. */
  healUnit(healer: Unit, target: Unit): HealOutcome {
    if (!this.healTargets(healer).includes(target)) throw new Error(`${healer.name} não pode curar ${target.name}`);
    const amount = target.heal((healer.weapon.heal ?? 0) + Math.floor(healer.stats.mag / 2));
    this.tally.recordHeal(healer, amount);
    healer.hasActed = true;
    if (healer.faction !== 'player') return { amount };
    const ready = healer.characterId && target.characterId && target.faction === 'player' ? this.bonds.add(healer.characterId, target.characterId) : undefined;
    return { amount, exp: { unit: healer, amount: HEAL_EXP, levelUps: gainExp(healer, HEAL_EXP, this.rng) }, bondsReady: ready ? [ready] : [] };
  }

  /** Usa o item do slot indicado (Poção etc.); remove o item quando os usos acabam. */
  useItem(unit: Unit, index: number): number {
    const slot = unit.items[index];
    if (!slot) throw new Error(`${unit.name} não tem item no slot ${index}`);
    const amount = unit.heal(slot.def.heal);
    slot.uses--;
    if (slot.uses <= 0) unit.items.splice(index, 1);
    unit.hasActed = true;
    return amount;
  }

  /** A unidade pode investigar a construção onde está? (uma vez por tile, só o jogador) */
  canInvestigate(unit: Unit): boolean {
    return unit.faction === 'player' && unit.isAlive()
      && this.map.terrainAt(unit.position).searchable === true
      && !this.searched.has(pointKey(unit.position));
  }

  /**
   * Investiga a construção: aplica o esconderijo da fase (item para a unidade,
   * ou para o baú se ela já carrega o máximo; armas e armaduras para o baú do
   * grupo) e consome a ação.
   */
  investigate(unit: Unit): InvestigateOutcome {
    if (!this.canInvestigate(unit)) throw new Error(`${unit.name} não pode investigar aqui`);
    this.searched.add(pointKey(unit.position));
    unit.hasActed = true;
    const cache = this.stage.caches?.find((c) => c.x === unit.x && c.y === unit.y);
    if (!cache) {
      return { gained: [], text: EMPTY_LINES[(unit.x * 7 + unit.y * 13) % EMPTY_LINES.length] };
    }
    const gained: string[] = [];
    if (cache.itemId) {
      const def = lookup(this.db.items, cache.itemId, 'Item');
      if (unit.items.length < MAX_ITEMS) {
        unit.items.push({ def, uses: def.uses });
        gained.push(def.name);
      } else {
        this.found.items.push({ itemId: def.id, uses: def.uses });
        gained.push(`${def.name} (baú)`);
      }
    }
    if (cache.weaponId) {
      const w = lookup(this.db.weapons, cache.weaponId, 'Arma');
      this.found.weapons.push(w.id);
      gained.push(`${w.name} (baú)`);
    }
    if (cache.armorId) {
      const a = lookup(this.db.armors, cache.armorId, 'Armadura');
      this.found.armors.push(a.id);
      gained.push(`${a.name} (baú)`);
    }
    const text = cache.text ?? `${unit.name} encontrou: ${gained.join(', ')}.`;
    return { cache, gained, text };
  }

  /** O lorde pode tomar o objetivo estando onde está? */
  canSeize(unit: Unit): boolean {
    const o = this.stage.objective;
    return o.kind === 'seize' && unit.isLord && unit.x === o.x && unit.y === o.y;
  }

  seize(unit: Unit): void {
    if (!this.canSeize(unit)) throw new Error(`${unit.name} não pode tomar este ponto`);
    this.seized = true;
    unit.hasActed = true;
  }

  /** Desfaz um movimento ainda não confirmado (antes de escolher a ação). */
  undoMove(unit: Unit, origin: Point): void {
    unit.moveTo(origin);
  }

  /** Encerra a ação da unidade neste turno. */
  wait(unit: Unit): void {
    unit.hasActed = true;
  }

  /** Verdadeiro quando nenhuma unidade da fase atual pode agir. */
  phaseExhausted(): boolean {
    return this.unitsOf(this.phase).every((u) => !u.canAct());
  }

  /**
   * Avança para a próxima fase com unidades vivas (jogador → inimigo → aliado).
   * Ao voltar ao jogador, incrementa o turno. Retorna a nova fase.
   */
  endPhase(): Faction {
    this.bondsReadyAtPhaseEnd = this.phase === 'player' ? this.bonds.endPlayerPhase(this.livingUnits) : [];
    if (this.phase === 'player') this.revealed.clear();
    let idx = PHASE_ORDER.indexOf(this.phase);
    for (let i = 0; i < PHASE_ORDER.length; i++) {
      idx = (idx + 1) % PHASE_ORDER.length;
      const next = PHASE_ORDER[idx];
      if (next === 'player') this.turn++;
      if (next === 'player' || this.unitsOf(next).length > 0) {
        this.phase = next;
        break;
      }
    }
    this.phaseHeals = [];
    // Só a facção da vez fica "acinzentada" ao agir; as demais voltam ao normal.
    for (const u of this.livingUnits) u.hasActed = false;
    for (const u of this.unitsOf(this.phase)) {
      const pct = this.map.terrainAt(u.position).heal;
      if (pct > 0 && u.hp < u.maxHp) {
        const amount = u.heal(Math.max(1, Math.floor((u.maxHp * pct) / 100)));
        if (amount > 0) this.phaseHeals.push({ unit: u, amount });
      }
    }
    return this.phase;
  }
}
