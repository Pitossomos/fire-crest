import type { GameDatabase } from '../data';
import type { Difficulty, SaveData, Stats, UnitPlacement } from '../data/types';
import { STAT_KEYS } from './leveling';
import { createUnit } from './unit-factory';
import type { Unit } from './unit';

/** Níveis a mais dos inimigos comuns (genéricos e nomeados que não são chefe) no Difícil. */
export const HARD_LEVELS = 2;
/** Níveis a mais dos chefes no Difícil. */
export const HARD_BOSS_LEVELS = 1;

export function difficultyOf(save: SaveData | undefined): Difficulty {
  return save?.difficulty ?? 'normal';
}

export function difficultyLabel(d: Difficulty): string {
  return d === 'hard' ? 'Difícil' : 'Normal';
}

/** Atributos de quem sobe `levels` níveis pelo crescimento médio (mesma conta dos times prontos). */
function grown(stats: Stats, growths: Stats, levels: number): Stats {
  const out = { ...stats };
  for (const k of STAT_KEYS) out[k] += Math.floor((levels * growths[k]) / 100);
  return out;
}

/**
 * Cria a unidade de uma fase na dificuldade escolhida. No normal é igual a
 * `createUnit`. No Difícil, só os inimigos mudam:
 * - comuns: +2 níveis, e `guard` vira `aggressive` (vão atrás do time);
 * - chefes: +1 nível, com a IA da fase (a sala do chefe continua de pé);
 * - `stationary` continua parado (arqueiros de posto, defesas).
 * Genéricos ganham os atributos do nível novo; nomeados, o crescimento médio.
 */
export function createUnitFor(p: UnitPlacement, db: GameDatabase, index: number, difficulty: Difficulty): Unit {
  if (difficulty === 'normal' || p.faction !== 'enemy') return createUnit(p, db, index);
  const levels = p.boss ? HARD_BOSS_LEVELS : HARD_LEVELS;
  const ai = !p.boss && p.ai === 'guard' ? 'aggressive' : p.ai;
  if (!p.characterId) return createUnit({ ...p, ai, level: (p.level ?? 1) + levels }, db, index);
  const unit = createUnit({ ...p, ai }, db, index);
  unit.level += levels;
  unit.stats = grown(unit.stats, unit.growths, levels);
  unit.hp = unit.maxHp;
  return unit;
}
