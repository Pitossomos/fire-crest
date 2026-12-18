import { planAction } from '../src/core/ai';
import { actionOrder } from '../src/core/ai';
import { BattleState } from '../src/core/battle-state';
import { canPromote, promote, promotionOptions } from '../src/core/campaign';
import { forecast, inWeaponRange } from '../src/core/combat';
import { threatAt } from '../src/core/danger';
import { isHidden, visibleTiles } from '../src/core/fog';
import { EventEngine, activeEvents } from '../src/core/events';
import { type Point, pointKey, samePoint } from '../src/core/grid';
import { evaluate } from '../src/core/objectives';
import { distanceField } from '../src/core/pathfinding';
import { canEquip, canEquipArmor, equipArmor, equipWeapon } from '../src/core/party';
import type { Unit } from '../src/core/unit';
import type { GameDatabase } from '../src/data';
import type { SaveData } from '../src/data/types';

/**
 * Joga como o "jogador" de forma simples: lorde cauteloso, curandeira cura,
 * poções quando fraco. Na Névoa do Cinzento, só mira e só teme os inimigos à
 * vista, e avança rumo aos últimos vistos (`lastSeen`).
 */
function playerTurn(s: BattleState, ev: EventEngine, u: Unit, lastSeen: Map<string, Point>): void {
  const vis = visibleTiles(s);
  const canSee = (e: Unit) => !isHidden(e, vis);
  const hidden = s.livingUnits.filter((e) => !canSee(e));
  for (const e of s.unitsOf('enemy')) if (canSee(e)) lastSeen.set(e.id, e.position);
  // Os tiles ameaçados por cada inimigo não mudam enquanto esta unidade decide.
  const cache = new Map<Unit, Set<string>>();
  const threat = (p: Point, ignore: Unit[] = [], mode: 'worst' | 'expected' = 'worst') => threatAt(s, u, p, [...ignore, ...hidden], mode, cache);
  // Rumo dos inimigos: os à vista; senão, onde foram vistos por último; sem
  // nenhum visto ainda, o lado do mapa onde eles estão (o jogador conhece a fase).
  const enemyGoals = (): Point[] => {
    const seen = s.unitsOf('enemy').filter(canSee);
    if (seen.length) return seen.map((e) => e.position);
    const remembered = s.unitsOf('enemy').map((e) => lastSeen.get(e.id)).filter((p): p is Point => !!p && !samePoint(p, u.position));
    return remembered.length ? remembered : s.unitsOf('enemy').map((e) => e.position);
  };
  const range = s.rangeFor(u);
  const o = s.stage.objective;
  // Conversas de recrutamento: vai até o interlocutor e conversa (como o jogador faria).
  for (const e of activeEvents(s.stage.events, s.roster)) {
    if (e.on !== 'talk' || e.unitId !== u.characterId || ev.hasFired(e.id)) continue;
    const other = s.livingUnits.find((x) => x.characterId === e.otherUnitId);
    if (!other) continue;
    const spot = range.move.find((p) => Math.abs(p.x - other.x) + Math.abs(p.y - other.y) === 1);
    if (!spot) continue;
    if (!samePoint(spot, u.position)) s.moveUnit(u, spot);
    // Já andou: conversa se puder; se não, a ação da unidade acaba aqui
    // (ela não pode se mover duas vezes no mesmo turno).
    if (ev.talkOptions(u).some(([t]) => t === e)) ev.talk(u, e);
    return;
  }
  // Tomar o objetivo quando possível.
  if (u.isLord && o.kind === 'seize') {
    const goal = { x: o.x!, y: o.y! };
    if (range.move.some((p) => samePoint(p, goal))) {
      s.moveUnit(u, goal);
      s.seize(u);
      return;
    }
  }
  // Esconderijos: se dá para chegar a um ainda fechado sem correr risco de
  // morrer, vai lá e investiga (como o jogador faria ao ver a construção).
  if (s.stage.caches?.length) {
    const spot = range.move.find((p) => s.stage.caches!.some((c) => c.x === p.x && c.y === p.y)
      && !s.searched.has(pointKey(p)) && threat(p) < u.hp);
    if (spot) {
      s.moveUnit(u, spot);
      ev.tileReached(u);
      if (s.canInvestigate(u)) s.investigate(u);
      return;
    }
  }
  // Curandeira: vai até o aliado mais ferido e cura.
  if (u.weapon.type === 'staff') {
    // O mais ferido que ela alcança neste turno (não fica presa a quem está longe).
    const hurt = s.unitsOf(u.faction).filter((a) => a !== u && a.hp < a.maxHp).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp);
    const spots = [u.position, ...range.move];
    for (const h of hurt) {
      const spot = spots.find((p) => Math.abs(p.x - h.x) + Math.abs(p.y - h.y) === 1);
      if (!spot) continue;
      if (!samePoint(spot, u.position)) s.moveUnit(u, spot);
      ev.tileReached(u);
      if (s.healTargets(u).includes(h)) s.healUnit(u, h);
      return;
    }
    const goals = (hurt.length > 0 ? hurt : s.unitsOf(u.faction).filter((a) => a !== u)).map((a) => a.position);
    approach(s, u, range.move, goals);
    return;
  }
  // Poção quando está fraco.
  if (u.hp < u.maxHp * 0.4 && u.items.length > 0) {
    s.useItem(u, 0);
    return;
  }
  const plan: { moveTo: Point; target?: Unit } = planAction(s, u, canSee);
  if (u.isLord && plan.target) {
    const f = forecast(s.map, u, plan.target, plan.moveTo);
    const counter = f.defenderStats.damage * f.defenderStats.strikes;
    const kills = killChance(f.attackerStats, plan.target.hp) >= 0.95;
    // Não arrisca o lorde. Recua se:
    // - o alvo pode sobreviver e o contra-ataque, somado ao golpe dele na fase
    //   inimiga, mata no pior caso (2 × contra-ataque); ou
    // - o dano esperado (contra-ataque + quem alcança o tile na fase inimiga),
    //   com folga de 20%, mata.
    const expCounter = kills ? 0 : (counter * f.defenderStats.hit) / 100;
    const later = threat(plan.moveTo, kills ? [plan.target] : [], 'expected');
    if ((!kills && 2 * counter >= u.hp) || 1.2 * (expCounter + later) >= u.hp) {
      // Arriscado: recua, a menos que só sobrem inimigos que não vêm até o
      // grupo; aí avança com cuidado (abaixo) em vez de esperar para sempre.
      if (s.unitsOf('enemy').some((e) => e.ai === 'aggressive')) {
        retreat(s, u, range.move, cache, hidden);
        return;
      }
      plan.target = undefined;
    }
  }
  if (u.isLord && !plan.target) {
    // Sem alvo: enquanto houver inimigos que vêm até o grupo, o lorde espera
    // (recuando se onde está for letal). Se só sobram inimigos parados (o chefe
    // no trono), avança rumo ao objetivo só por tiles onde o pior caso da fase
    // inimiga não o mata.
    // `guard` só reage a quem entra na área dele; quem vem até o grupo é o `aggressive`.
    if (s.unitsOf('enemy').some((e) => e.ai === 'aggressive')) {
      if (threat(u.position) >= u.hp) retreat(s, u, range.move, cache, hidden);
      return;
    }
    const goals = o.kind === 'seize' ? [{ x: o.x!, y: o.y! }] : enemyGoals();
    // Ao tomar um tile, também não encosta em inimigos: o tile ao lado de quem
    // guarda o objetivo é de quem vai atacá-lo.
    const foes = o.kind === 'seize' ? s.unitsOf('enemy').filter(canSee) : [];
    const apart = (p: Point) => !foes.some((e) => Math.abs(e.x - p.x) + Math.abs(e.y - p.y) === 1);
    const safe = [u.position, ...range.move].filter((p) => apart(p) && threat(p) < u.hp);
    if (safe.length > 0) approach(s, u, safe, goals);
    else retreat(s, u, range.move, cache, hidden);
    return;
  }
  if (!u.isLord) {
    // Como um jogador faria: entre todos os tiles e alvos ao alcance, o melhor
    // ataque que não é suicida (derrubar > dano esperado > menos contra-ataque).
    const best = bestSafeAttack(s, u, range.move, threat, canSee);
    if (best) {
      if (!samePoint(best.from, u.position)) s.moveUnit(u, best.from);
      ev.tileReached(u);
      s.attack(u, best.target);
      for (const x of [u, best.target]) if (!x.isAlive()) ev.unitDefeated(x);
      return;
    }
  }
  if (!u.isLord && !s.unitsOf('enemy').some((e) => e.ai === 'aggressive')) {
    // Só sobram inimigos parados ou de guarda: ninguém vem até o grupo, então
    // avança rumo ao objetivo (ou aos inimigos) só por tiles que não matam.
    const goals = o.kind === 'seize' ? [{ x: o.x!, y: o.y! }] : enemyGoals();
    // O tile a tomar fica livre para o lorde.
    const free = (p: Point) => o.kind !== 'seize' || p.x !== o.x || p.y !== o.y;
    const safe = [u.position, ...range.move].filter((p) => free(p) && threat(p) < u.hp);
    if (safe.length > 0) approach(s, u, safe, goals);
    ev.tileReached(u);
    return;
  }
  if (!u.isLord && plan.target) {
    // Os outros também evitam ataques suicidas: se o contra-ataque mais o que
    // sobra de inimigos em volta deve matar (dano esperado), recua em vez disso.
    const f = forecast(s.map, u, plan.target, plan.moveTo);
    const kills = killChance(f.attackerStats, plan.target.hp) >= 0.9;
    const counter = kills ? 0 : (f.defenderStats.damage * f.defenderStats.strikes * f.defenderStats.hit) / 100;
    if (counter + threat(plan.moveTo, kills ? [plan.target] : [], 'expected') >= u.hp) {
      retreat(s, u, range.move, cache, hidden);
      return;
    }
  }
  if (!u.isLord && !plan.target && threat(plan.moveTo, [], 'expected') >= u.hp) {
    // Sem alvo, não avança para onde a fase inimiga deve matá-lo (como o
    // Hadric parando ao alcance do Corvin e da escolta no portão): segura a
    // linha no tile seguro mais perto dos inimigos.
    const safe = [u.position, ...range.move].filter((p) => threat(p, [], 'expected') < u.hp);
    if (safe.length > 0) approach(s, u, safe, enemyGoals());
    else retreat(s, u, range.move, cache, hidden);
    ev.tileReached(u);
    return;
  }
  if (!samePoint(plan.moveTo, u.position)) s.moveUnit(u, plan.moveTo);
  ev.tileReached(u);
  if (plan.target) {
    s.attack(u, plan.target);
    for (const x of [u, plan.target]) if (!x.isAlive()) ev.unitDefeated(x);
  }
}

/**
 * Melhor ataque seguro da unidade: o contra-ataque esperado mais o que os
 * inimigos que sobram fazem na fase deles não pode matá-la.
 */
function bestSafeAttack(
  s: BattleState, u: Unit, moves: Point[],
  threat: (p: Point, ignore?: Unit[], mode?: 'worst' | 'expected') => number,
  canSee: (t: Unit) => boolean,
): { from: Point; target: Unit } | undefined {
  let best: { from: Point; target: Unit; score: number } | undefined;
  const foes = s.livingUnits.filter((t) => t.faction === 'enemy' && canSee(t));
  for (const from of [u.position, ...moves]) {
    for (const t of foes) {
      if (!inWeaponRange(u, from, t.position)) continue;
      const f = forecast(s.map, u, t, from);
      const kills = killChance(f.attackerStats, t.hp) >= 0.9;
      const taken = kills ? 0 : (f.defenderStats.damage * f.defenderStats.strikes * f.defenderStats.hit) / 100;
      if (taken + threat(from, kills ? [t] : [], 'expected') >= u.hp) continue;
      const dealt = Math.min(t.hp, (f.attackerStats.damage * f.attackerStats.strikes * f.attackerStats.hit) / 100);
      if (dealt <= 0 && !kills) continue;
      const score = (kills ? 1000 : 0) + dealt - taken * 0.5;
      if (!best || score > best.score) best = { from, target: t, score };
    }
  }
  return best;
}

/** Chance de o atacante derrubar um alvo com `hp` (ignora críticos). */
function killChance(st: { damage: number; hit: number; strikes: number }, hp: number): number {
  const h = st.hit / 100;
  if (st.damage >= hp) return 1 - (1 - h) ** st.strikes;
  if (st.strikes >= 2 && st.damage * 2 >= hp) return h * h;
  return 0;
}

/** Vai para o tile menos ameaçado do alcance (empate: fica onde está); `hidden` são os inimigos que ele não vê. */
function retreat(s: BattleState, u: Unit, moves: Point[], cache?: Map<Unit, Set<string>>, hidden: Unit[] = []): void {
  let best = u.position;
  let bestThreat = threatAt(s, u, u.position, hidden, 'worst', cache);
  for (const p of moves) {
    const t = threatAt(s, u, p, hidden, 'worst', cache);
    if (t < bestThreat) { best = p; bestThreat = t; }
  }
  if (!samePoint(best, u.position)) s.moveUnit(u, best);
}

function approach(s: BattleState, u: Unit, moves: Point[], goals: Point[]): void {
  const field = distanceField(s.map, goals);
  const best = [...moves].sort((a, b) => (field.get(pointKey(a)) ?? 99) - (field.get(pointKey(b)) ?? 99))[0];
  if (best && !samePoint(best, u.position)) s.moveUnit(u, best);
}

export type SimResult = { result: 'victory' | 'defeat' | 'timeout'; turn: number; state: BattleState };

/** Simula a fase inteira (IA dos dois lados). */
export function simulate(s: BattleState, maxTurns = 25): SimResult {
  const ev = new EventEngine(s);
  const lastSeen = new Map<string, Point>();
  ev.turnStart();
  for (;;) {
    for (const u of actionOrder(s, s.unitsOf(s.phase))) {
      if (!u.isAlive() || !u.canAct()) continue;
      if (u.faction === 'player') {
        playerTurn(s, ev, u, lastSeen);
      } else {
        const plan = planAction(s, u);
        if (!samePoint(plan.moveTo, u.position)) s.moveUnit(u, plan.moveTo);
        if (plan.target) {
          s.attack(u, plan.target);
          for (const x of [u, plan.target]) if (!x.isAlive()) ev.unitDefeated(x);
        }
      }
      s.wait(u);
      const r = evaluate(s);
      if (r !== 'ongoing') return { result: r, turn: s.turn, state: s };
    }
    s.endPhase();
    if (s.phase === 'player') ev.turnStart();
    const r = evaluate(s);
    if (r !== 'ongoing') return { result: r, turn: s.turn, state: s };
    if (s.turn > maxTurns) return { result: 'timeout', turn: s.turn, state: s };
  }
}

/**
 * O acampamento entre as fases, como um jogador simples faria: promove quem
 * pode (primeiro caminho), troca a arma pela mais forte do baú que a classe
 * usa e veste as armaduras do baú em quem ainda não tem.
 */
export function campStep(save: SaveData, db: GameDatabase): SaveData {
  let next = save;
  for (const r of next.roster) {
    if (canPromote(r, db)) next = promote(next, r.characterId, db, promotionOptions(r, db)[0]);
  }
  const might = (id: string) => (db.weapons[id].type === 'staff' ? -1 : db.weapons[id].might);
  for (const r of next.roster.filter((x) => x.alive)) {
    const cur = next.roster.find((x) => x.characterId === r.characterId)!;
    if (db.weapons[cur.weaponId].type === 'staff') continue;
    let best = -1;
    next.convoy.weapons.forEach((w, i) => {
      if (canEquip(next, r.characterId, w, db) && might(w) > might(best < 0 ? cur.weaponId : next.convoy.weapons[best])) best = i;
    });
    if (best >= 0) next = equipWeapon(next, r.characterId, best, db);
  }
  for (const r of next.roster.filter((x) => x.alive && !x.armorId)) {
    const i = next.convoy.armors.findIndex((a) => canEquipArmor(next, r.characterId, a, db));
    if (i >= 0) next = equipArmor(next, r.characterId, i, db);
  }
  return next;
}
