import { type GameDatabase, lookup } from '../data';
import type { RosterEntry, UnitPlacement } from '../data/types';
import { applyArmor } from './equipment';
import { Unit } from './unit';
import { createUnit } from './unit-factory';

/**
 * Herói do roster na posição `p` da fase: classe, nível, EXP, atributos e
 * itens salvos. Vale para heróis do jogador, para quem a fase traria como NPC
 * ou recruta e já está no time (Novo Jogo+) e para quem chega por evento.
 */
export function heroUnit(p: UnitPlacement, entry: RosterEntry, db: GameDatabase, index: number): Unit {
  const base = createUnit(p, db, index);
  const armor = entry.armorId ? lookup(db.armors, entry.armorId, 'Armadura') : undefined;
  return new Unit({
    id: base.id,
    name: base.name,
    faction: 'player',
    classDef: entry.classId ? lookup(db.classes, entry.classId, 'Classe') : base.classDef,
    // A arma da fase (ex.: presente de enredo) só substitui a arma inicial,
    // nunca uma arma que o jogador equipou.
    weapon: lookup(db.weapons, p.weaponId && entry.weaponId === lookup(db.characters, entry.characterId, 'Personagem').weaponId
      ? p.weaponId : entry.weaponId, 'Arma'),
    level: entry.level,
    exp: entry.exp,
    // O roster guarda os atributos de base; a armadura soma o bônus na batalha.
    stats: applyArmor(entry.stats, armor, 1),
    armor,
    growths: base.growths,
    position: base.position,
    characterId: entry.characterId,
    items: entry.items.map((slot) => ({ def: lookup(db.items, slot.itemId, 'Item'), uses: slot.uses })),
  });
}
