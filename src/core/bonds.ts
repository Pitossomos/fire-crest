import type { GameDatabase } from '../data';
import type { BondDef, BondState, DialogueLine, Faction, SaveData } from '../data/types';
import { isActiveMember } from './roster';
import type { Point } from './grid';

/**
 * Laços entre heróis: lutar lado a lado dá pontos; com pontos suficientes,
 * abre uma conversa de apoio no acampamento. Cada conversa vista sobe o nível
 * do laço (C, B, A), que dá bônus de combate quando os dois estão adjacentes.
 */

export const BOND_RANKS = ['C', 'B', 'A'] as const;
/** Pontos para abrir as conversas C, B e A. */
export const BOND_THRESHOLDS = [8, 20, 36];

export interface CombatBonus {
  hit: number;
  avoid: number;
  crit: number;
}

export const NO_BONUS: CombatBonus = { hit: 0, avoid: 0, crit: 0 };
/** Bônus por nível visto (0 = nenhum, 1 = C, 2 = B, 3 = A). */
export const BOND_BONUS: CombatBonus[] = [NO_BONUS, { hit: 5, avoid: 5, crit: 0 }, { hit: 10, avoid: 10, crit: 0 }, { hit: 10, avoid: 10, crit: 5 }];

/** Chave do par, independente da ordem. */
export function bondKey(a: string, b: string): string {
  return a < b ? `${a}+${b}` : `${b}+${a}`;
}

export function bondBetween(db: GameDatabase, a: string, b: string): BondDef | undefined {
  return db.bonds.find((d) => (d.a === a && d.b === b) || (d.a === b && d.b === a));
}

/** Quantas conversas os pontos já liberaram (0 a 3). */
export function unlockedRank(points: number): number {
  return BOND_THRESHOLDS.filter((t) => points >= t).length;
}

export function bondState(bonds: Record<string, BondState> | undefined, key: string): BondState {
  return bonds?.[key] ?? { points: 0, rank: 0 };
}

/** Conversas liberadas e ainda não vistas (os dois heróis vivos no time). */
export function pendingTalks(save: SaveData, db: GameDatabase): { bond: BondDef; rank: number }[] {
  const alive = new Set(save.roster.filter(isActiveMember).map((r) => r.characterId));
  const out: { bond: BondDef; rank: number }[] = [];
  for (const bond of db.bonds) {
    if (!alive.has(bond.a) || !alive.has(bond.b)) continue;
    const st = bondState(save.bonds, bondKey(bond.a, bond.b));
    if (unlockedRank(st.points) > st.rank && st.rank < bond.talks.length) out.push({ bond, rank: st.rank });
  }
  return out;
}

/** Uma conversa de apoio já vista, para reler na consulta. */
export interface SupportEntry {
  key: string;
  bond: BondDef;
  /** 0 = C, 1 = B, 2 = A. */
  rank: number;
  label: (typeof BOND_RANKS)[number];
  lines: DialogueLine[];
}

/**
 * Registro de apoios: as conversas já vistas, na ordem dos laços e, em cada
 * laço, na ordem C, B, A. Saves sem `bonds` dão lista vazia.
 */
export function supportLog(save: SaveData | undefined, db: GameDatabase): SupportEntry[] {
  const out: SupportEntry[] = [];
  for (const bond of db.bonds) {
    const key = bondKey(bond.a, bond.b);
    const seen = Math.min(bondState(save?.bonds, key).rank, bond.talks.length, BOND_RANKS.length);
    for (let rank = 0; rank < seen; rank++) {
      out.push({ key, bond, rank, label: BOND_RANKS[rank], lines: bond.talks[rank] });
    }
  }
  return out;
}

/** Marca a próxima conversa do laço como vista (sobe o nível). */
export function viewTalk(save: SaveData, bond: BondDef): SaveData {
  const key = bondKey(bond.a, bond.b);
  const st = bondState(save.bonds, key);
  if (unlockedRank(st.points) <= st.rank) throw new Error(`Conversa de ${key} ainda não liberada`);
  return { ...save, bonds: { ...save.bonds, [key]: { ...st, rank: st.rank + 1 } } };
}

/** O mínimo de uma unidade que os laços precisam. */
export interface BondUnit {
  readonly characterId?: string;
  readonly faction: Faction;
  readonly x: number;
  readonly y: number;
  isAlive(): boolean;
}

const adjacent = (a: Point, b: Point) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;

/**
 * Melhor bônus de laço de `unit` estando em `at`: o do parceiro adjacente com
 * o laço mais alto (não soma vários parceiros).
 */
export function bondBonus(
  unit: BondUnit, at: Point, others: readonly BondUnit[], bonds: Record<string, BondState> | undefined, db: GameDatabase,
): CombatBonus {
  if (unit.faction !== 'player' || !unit.characterId) return NO_BONUS;
  let best = 0;
  for (const o of others) {
    if (o === unit || o.faction !== 'player' || !o.characterId || !o.isAlive() || !adjacent(at, o)) continue;
    if (!bondBetween(db, unit.characterId, o.characterId)) continue;
    best = Math.max(best, bondState(bonds, bondKey(unit.characterId, o.characterId)).rank);
  }
  return BOND_BONUS[best];
}

/** Ganhos de pontos de laço numa batalha (somados ao save só na vitória). */
export class BondTracker {
  readonly gained = new Map<string, number>();

  constructor(private readonly db: GameDatabase, readonly saved: Record<string, BondState> = {}) {}

  points(key: string): number {
    return bondState(this.saved, key).points + (this.gained.get(key) ?? 0);
  }

  /** Soma pontos ao par (se houver laço). Devolve a chave se uma conversa acabou de ser liberada. */
  add(a: string, b: string, amount = 1): string | undefined {
    const bond = bondBetween(this.db, a, b);
    if (!bond) return undefined;
    const key = bondKey(a, b);
    const before = unlockedRank(this.points(key));
    this.gained.set(key, (this.gained.get(key) ?? 0) + amount);
    const after = unlockedRank(this.points(key));
    return after > before && bondState(this.saved, key).rank < after ? key : undefined;
  }

  /** Fim da fase do jogador: +1 para cada par de heróis com laço lado a lado. */
  endPlayerPhase(units: readonly BondUnit[]): string[] {
    const heroes = units.filter((u) => u.faction === 'player' && u.characterId && u.isAlive());
    const ready: string[] = [];
    for (let i = 0; i < heroes.length; i++) {
      for (let j = i + 1; j < heroes.length; j++) {
        if (!adjacent(heroes[i], heroes[j])) continue;
        const r = this.add(heroes[i].characterId!, heroes[j].characterId!);
        if (r) ready.push(r);
      }
    }
    return ready;
  }

  /** Combate de um herói com um parceiro de laço ao lado: +1 por parceiro. */
  afterCombat(fighter: BondUnit, units: readonly BondUnit[]): string[] {
    if (fighter.faction !== 'player' || !fighter.characterId) return [];
    const ready: string[] = [];
    for (const o of units) {
      if (o === fighter || o.faction !== 'player' || !o.characterId || !o.isAlive() || !adjacent(fighter, o)) continue;
      const r = this.add(fighter.characterId, o.characterId);
      if (r) ready.push(r);
    }
    return ready;
  }

  /** Laços somados ao save (pontos novos), para gravar na vitória. */
  merged(): Record<string, BondState> {
    const out: Record<string, BondState> = { ...this.saved };
    for (const [key, n] of this.gained) out[key] = { ...bondState(this.saved, key), points: bondState(this.saved, key).points + n };
    return out;
  }
}
