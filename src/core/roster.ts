import { type GameDatabase, lookup } from '../data';
import type { ClassDef, HeroFate, RosterEntry } from '../data/types';

/** Nível mínimo para promover (ao fim da fase, se o jogador quiser). */
export const PROMOTION_LEVEL = 5;

/** Membro que luta e acampa com o time: vivo e não ausente. */
export function isActiveMember(entry: RosterEntry): boolean {
  return entry.alive && !entry.away;
}

/**
 * Destino de um herói pelo roster: no time, caído, longe do time, perdido
 * no Cinzento ou Esvaído (ausente e caído). `undefined` se nunca entrou.
 */
export function heroFate(roster: readonly RosterEntry[], characterId: string): HeroFate | undefined {
  const entry = roster.find((r) => r.characterId === characterId);
  if (!entry) return undefined;
  if (entry.away) return !entry.alive ? 'hollowed' : entry.lost ? 'lost' : 'away';
  return entry.alive ? 'active' : 'fallen';
}

/** Classe atual de um membro do roster. */
export function rosterClassId(entry: RosterEntry, db: GameDatabase): string {
  return entry.classId ?? lookup(db.characters, entry.characterId, 'Personagem').classId;
}

/**
 * Nível de uma unidade para a escala dos inimigos (não confundir com o
 * `effectiveLevel` da EXP, que soma 10 por tier): cada promoção
 * volta ao nível 1, então soma o nível em que ela acontece.
 */
export function scaledLevel(level: number, classDef: ClassDef): number {
  return level + ((classDef.tier ?? 1) - 1) * PROMOTION_LEVEL;
}
