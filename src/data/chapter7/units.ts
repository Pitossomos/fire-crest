import type { UnitPlacement } from '../types';

/** Inimigos do Cap. 7: os servos do Cinzento perto do último Farol, mais fortes. */
export const hollow = (x: number, y: number, level = 17): UnitPlacement => ({
  classId: 'hollow', weaponId: 'claws', faction: 'enemy', x, y, level, ai: 'aggressive',
});
export const herald = (x: number, y: number, level = 12, ai: UnitPlacement['ai'] = 'guard'): UnitPlacement => ({
  classId: 'grey_herald', weaponId: 'eclipse_tome', faction: 'enemy', x, y, level, ai,
});
export const sentinel = (x: number, y: number, level = 15): UnitPlacement => ({
  classId: 'ash_sentinel', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai: 'guard',
});
export const wolf = (x: number, y: number, level = 16): UnitPlacement => ({
  classId: 'frost_wolf', weaponId: 'frost_fangs', faction: 'enemy', x, y, level, ai: 'aggressive',
});
export const berserker = (x: number, y: number, level = 10): UnitPlacement => ({
  classId: 'berserker', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai: 'aggressive',
});
export const blademaster = (x: number, y: number, level = 10): UnitPlacement => ({
  classId: 'blademaster', weaponId: 'steel_sword', faction: 'enemy', x, y, level, ai: 'aggressive',
});
export const sniper = (x: number, y: number, level = 11): UnitPlacement => ({
  classId: 'sniper', weaponId: 'steel_bow', faction: 'enemy', x, y, level, ai: 'guard',
});
export const mage = (x: number, y: number, level = 11): UnitPlacement => ({
  classId: 'archmage', weaponId: 'flare_tome', faction: 'enemy', x, y, level, ai: 'guard',
});
