import type { SaveData } from '../data/types';
import { scaledLevel } from './roster';
import type { Unit } from './unit';

/** No Novo Jogo+, os inimigos sobem até o nível efetivo médio do time menos isto. */
export const NG_PLUS_GAP = 2;

/** Volta da campanha: 0 na primeira, 1 no NG+1... (saves antigos: 0). */
export function cycleOf(save: SaveData | undefined): number {
  return save?.cycle ?? 0;
}

/**
 * Piso de nível efetivo dos inimigos da fase: no NG+, a média dos heróis
 * escalados (cada promoção conta como `PROMOTION_LEVEL` níveis) menos
 * `NG_PLUS_GAP`. Na primeira volta, 0 (os inimigos ficam como a fase define).
 */
export function enemyFloor(heroes: readonly Unit[], save: SaveData): number {
  if (cycleOf(save) === 0 || heroes.length === 0) return 0;
  const total = heroes.reduce((sum, u) => sum + scaledLevel(u.level, u.classDef), 0);
  return Math.max(0, Math.round(total / heroes.length) - NG_PLUS_GAP);
}
