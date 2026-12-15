import type { GameDatabase } from '../data';
import type { Difficulty, SaveData, Stats, UnitPlacement } from '../data/types';
import { STAT_KEYS } from './leveling';
import { scaledLevel } from './roster';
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
 * Cria a unidade de uma fase na dificuldade escolhida. No normal e sem piso é
 * igual a `createUnit`. Só os inimigos mudam:
 * - `floor` (Novo Jogo+): sobem até esse nível efetivo, nunca descem;
 * - Difícil, por cima do piso: comuns +2 níveis, e `guard` vira `aggressive`
 *   (vão atrás do time); chefes +1 nível, com a IA da fase (a sala do chefe
 *   continua de pé); `stationary` continua parado (arqueiros de posto, defesas).
 * Genéricos ganham os atributos do nível novo; nomeados, o crescimento médio.
 */
export function createUnitFor(p: UnitPlacement, db: GameDatabase, index: number, difficulty: Difficulty, floor = 0): Unit {
  if (p.faction !== 'enemy' || (difficulty === 'normal' && floor <= 0)) return createUnit(p, db, index);
  const hard = difficulty === 'hard';
  const ai = hard && !p.boss && p.ai === 'guard' ? 'aggressive' : p.ai;
  const unit = createUnit({ ...p, ai }, db, index);
  const levels = Math.max(0, floor - scaledLevel(unit.level, unit.classDef))
    + (hard ? (p.boss ? HARD_BOSS_LEVELS : HARD_LEVELS) : 0);
  if (levels === 0) return unit;
  if (!p.characterId) return createUnit({ ...p, ai, level: unit.level + levels }, db, index);
  unit.level += levels;
  unit.stats = grown(unit.stats, unit.growths, levels);
  unit.hp = unit.maxHp;
  return unit;
}
