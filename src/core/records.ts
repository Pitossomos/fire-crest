import type { HeroRecord, HeroTally, SaveData } from '../data/types';
import type { CombatResult } from './combat';
import type { Unit } from './unit';

/** Ficha zerada (heróis que ainda não lutaram e saves antigos). */
export const EMPTY_RECORD: HeroRecord = {
  battles: 0, kills: 0, damageDealt: 0, damageTaken: 0, heals: 0, falls: 0, mvps: 0,
};

const emptyTally = (): HeroTally => ({ kills: 0, damageDealt: 0, damageTaken: 0, heals: 0 });

/** Herói do jogador cujos números contam (inimigos, aliados e genéricos ficam de fora). */
const tracked = (u: Unit): string | undefined => (u.faction === 'player' ? u.characterId : undefined);

/** Contagem de uma batalha, por id de personagem. Só os heróis do jogador entram. */
export class BattleTally {
  private readonly rows = new Map<string, HeroTally>();

  /** Linha do herói (criada zerada na primeira consulta). */
  row(characterId: string): HeroTally {
    let r = this.rows.get(characterId);
    if (!r) {
      r = emptyTally();
      this.rows.set(characterId, r);
    }
    return r;
  }

  ids(): IterableIterator<string> {
    return this.rows.keys();
  }

  /**
   * Soma um combate. O dano é o HP que cada lado perdeu (um golpe de 20 num
   * inimigo com 3 de HP conta 3); o abate vai para quem derrubou, também no
   * contra-ataque.
   */
  recordCombat(attacker: Unit, defender: Unit, hpBefore: [number, number], result: CombatResult): void {
    const lost: [number, number] = [hpBefore[0] - attacker.hp, hpBefore[1] - defender.hp];
    const sides: [Unit, number, number, boolean][] = [
      [attacker, lost[1], lost[0], result.defenderDied],
      [defender, lost[0], lost[1], result.attackerDied],
    ];
    for (const [u, dealt, taken, killed] of sides) {
      const id = tracked(u);
      if (!id) continue;
      const r = this.row(id);
      r.damageDealt += dealt;
      r.damageTaken += taken;
      if (killed) r.kills += 1;
    }
  }

  recordHeal(healer: Unit, amount: number): void {
    const id = tracked(healer);
    if (id) this.row(id).heals += amount;
  }

  /** Para o snapshot da batalha suspensa. */
  toJSON(): Record<string, HeroTally> {
    return Object.fromEntries([...this.rows].map(([id, r]) => [id, { ...r }]));
  }

  /** Volta de um snapshot (ausente em snapshots antigos: fica zerada). */
  load(rows: Record<string, HeroTally> | undefined): void {
    for (const [id, r] of Object.entries(rows ?? {})) this.rows.set(id, { ...emptyTally(), ...r });
  }
}

/**
 * Destaque da fase entre os heróis que lutaram: mais abates, depois mais dano
 * causado, depois menos dano sofrido. Sem abate nem dano, não há destaque.
 */
export function stageMvp(tally: BattleTally, heroIds: readonly string[]): string | undefined {
  let best: string | undefined;
  let bestRow: HeroTally | undefined;
  for (const id of heroIds) {
    const r = tally.row(id);
    if (r.kills === 0 && r.damageDealt === 0) continue;
    const better = !bestRow
      || r.kills > bestRow.kills
      || (r.kills === bestRow.kills && (r.damageDealt > bestRow.damageDealt
        || (r.damageDealt === bestRow.damageDealt && r.damageTaken < bestRow.damageTaken)));
    if (better) {
      best = id;
      bestRow = r;
    }
  }
  return best;
}

/**
 * Linha do destaque na tela de resultado: "Destaque: Kaira — 3 abates, 41 de
 * dano" (sem abates, só o dano).
 */
export function highlightText(name: string, row: HeroTally): string {
  const kills = row.kills === 0 ? '' : row.kills === 1 ? '1 abate, ' : `${row.kills} abates, `;
  return `Destaque: ${name} — ${kills}${row.damageDealt} de dano`;
}

/** Heróis do jogador que estavam na batalha (vivos ou caídos). */
export function battleHeroes(units: readonly Unit[]): string[] {
  return units.filter((u) => u.faction === 'player' && u.characterId).map((u) => u.characterId!);
}

/** Soma uma batalha vencida às fichas: números, batalhas, quedas e destaque. */
export function mergeRecords(
  records: Record<string, HeroRecord> | undefined,
  battle: { readonly units: readonly Unit[]; readonly tally: BattleTally },
): Record<string, HeroRecord> {
  const out: Record<string, HeroRecord> = Object.fromEntries(
    Object.entries(records ?? {}).map(([id, r]) => [id, { ...EMPTY_RECORD, ...r }]),
  );
  const heroes = battleHeroes(battle.units);
  const mvp = stageMvp(battle.tally, heroes);
  for (const u of battle.units) {
    if (u.faction !== 'player' || !u.characterId) continue;
    const id = u.characterId;
    const t = battle.tally.row(id);
    const r = out[id] ?? { ...EMPTY_RECORD };
    out[id] = {
      battles: r.battles + 1,
      kills: r.kills + t.kills,
      damageDealt: r.damageDealt + t.damageDealt,
      damageTaken: r.damageTaken + t.damageTaken,
      heals: r.heals + t.heals,
      falls: r.falls + (u.isAlive() ? 0 : 1),
      mvps: r.mvps + (id === mvp ? 1 : 0),
    };
  }
  return out;
}

/** Ficha de um herói no save (zerada se ainda não lutou). */
export function heroRecord(save: SaveData, characterId: string): HeroRecord {
  return { ...EMPTY_RECORD, ...save.records?.[characterId] };
}
