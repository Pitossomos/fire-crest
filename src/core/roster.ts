import { type GameDatabase, lookup } from '../data';
import type { ClassDef, RosterEntry } from '../data/types';

/** Nível mínimo para promover (ao fim da fase, se o jogador quiser). */
export const PROMOTION_LEVEL = 5;

/** Membro que luta e acampa com o time: vivo e não ausente. */
export function isActiveMember(entry: RosterEntry): boolean {
  return entry.alive && !entry.away;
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
