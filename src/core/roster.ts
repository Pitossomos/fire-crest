import { type GameDatabase, lookup } from '../data';
import type { RosterEntry } from '../data/types';

/** Classe atual de um membro do roster. */
export function rosterClassId(entry: RosterEntry, db: GameDatabase): string {
  return entry.classId ?? lookup(db.characters, entry.characterId, 'Personagem').classId;
}
