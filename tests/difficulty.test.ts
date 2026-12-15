import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { buildStageUnits, newCampaign } from '../src/core/campaign';
import { termEntries } from '../src/core/codex';
import {
  HARD_BOSS_LEVELS, HARD_LEVELS, createUnitFor, difficultyLabel, difficultyOf,
} from '../src/core/difficulty';
import { EventEngine } from '../src/core/events';
import { restoreBattle, snapshotBattle } from '../src/core/suspend';
import { createUnit, genericStats } from '../src/core/unit-factory';
import { DB, lookup } from '../src/data';
import type { SaveData, UnitPlacement } from '../src/data/types';
import { makeStage } from './helpers';

const bandit: UnitPlacement = { classId: 'bandit', weaponId: 'iron_axe', faction: 'enemy', x: 1, y: 1, level: 3, ai: 'guard' };
const archer: UnitPlacement = { classId: 'archer', weaponId: 'iron_bow', faction: 'enemy', x: 2, y: 1, level: 2, ai: 'stationary' };
const vela: UnitPlacement = { characterId: 'vela', faction: 'enemy', x: 3, y: 1, ai: 'guard', boss: true };
const brom: UnitPlacement = { characterId: 'brom', faction: 'enemy', x: 3, y: 2, ai: 'guard' };

describe('dificuldade', () => {
  it('saves sem `difficulty` jogam no normal', () => {
    expect(difficultyOf(newCampaign('classic'))).toBe('normal');
    expect(difficultyOf({ ...newCampaign('classic'), difficulty: 'hard' })).toBe('hard');
    expect(difficultyOf(undefined)).toBe('normal');
    expect(difficultyLabel('hard')).toBe('Difícil');
    expect(difficultyLabel('normal')).toBe('Normal');
  });

  it('no normal nada muda', () => {
    for (const p of [bandit, archer, vela, brom]) {
      const a = createUnitFor(p, DB, 0, 'normal');
      const b = createUnit(p, DB, 0);
      expect({ level: a.level, stats: a.stats, ai: a.ai, hp: a.hp }).toEqual({ level: b.level, stats: b.stats, ai: b.ai, hp: b.hp });
    }
  });

  it('no Difícil, inimigos comuns sobem 2 níveis e `guard` vira `aggressive`', () => {
    const u = createUnitFor(bandit, DB, 0, 'hard');
    const cls = DB.classes.bandit;
    expect(u.level).toBe(3 + HARD_LEVELS);
    expect(u.stats).toEqual(genericStats(cls.baseStats, cls.growths, 3 + HARD_LEVELS));
    expect(u.hp).toBe(u.maxHp);
    expect(u.ai).toBe('aggressive');
    // `stationary` (arqueiros de posto, defesas) continua parado.
    expect(createUnitFor(archer, DB, 1, 'hard').ai).toBe('stationary');
  });

  it('chefes sobem só 1 nível, pelo crescimento médio, e mantêm a IA', () => {
    const normal = createUnit(vela, DB, 0);
    const hard = createUnitFor(vela, DB, 0, 'hard');
    const ch = DB.characters.vela;
    expect(hard.level).toBe(normal.level + HARD_BOSS_LEVELS);
    for (const k of Object.keys(ch.stats) as (keyof typeof ch.stats)[]) {
      expect(hard.stats[k]).toBe(normal.stats[k] + Math.floor((HARD_BOSS_LEVELS * ch.growths[k]) / 100));
    }
    expect(hard.hp).toBe(hard.maxHp);
    expect(hard.ai).toBe('guard');
  });

  it('inimigos nomeados que não são chefe sobem 2 níveis', () => {
    const normal = createUnit(brom, DB, 0);
    const hard = createUnitFor(brom, DB, 0, 'hard');
    expect(hard.level).toBe(normal.level + HARD_LEVELS);
    expect(hard.stats.hp).toBe(normal.stats.hp + Math.floor((HARD_LEVELS * DB.characters.brom.growths.hp) / 100));
    expect(hard.ai).toBe('aggressive');
  });

  it('heróis, aliados e NPCs não mudam', () => {
    const ally: UnitPlacement = { characterId: 'ilian', faction: 'ally', x: 0, y: 0, ai: 'guard' };
    const hero: UnitPlacement = { characterId: 'aren', faction: 'player', x: 0, y: 1 };
    for (const p of [ally, hero]) {
      const a = createUnitFor(p, DB, 0, 'hard');
      const b = createUnit(p, DB, 0);
      expect({ level: a.level, stats: a.stats, ai: a.ai }).toEqual({ level: b.level, stats: b.stats, ai: b.ai });
    }
  });

  it('buildStageUnits aplica a dificuldade do save só aos inimigos', () => {
    const stage = lookup(DB.stages, 'c1s2', 'Fase');
    const normalSave = newCampaign('classic');
    const hardSave: SaveData = { ...normalSave, difficulty: 'hard' };
    const n = buildStageUnits(stage, normalSave, DB);
    const h = buildStageUnits(stage, hardSave, DB);
    expect(h.length).toBe(n.length);
    h.forEach((u, i) => {
      const extra = u.faction !== 'enemy' ? 0 : u.boss ? HARD_BOSS_LEVELS : HARD_LEVELS;
      expect(u.level).toBe(n[i].level + extra);
    });
  });

  it('reforços no meio da batalha também seguem a dificuldade, inclusive depois de suspender', () => {
    const stage = makeStage(['.....', '.....'], [{ characterId: 'aren', faction: 'player', x: 0, y: 0 }]);
    const hard = new BattleState(stage, DB, { seed: 1, difficulty: 'hard' });
    expect(hard.spawnUnit(bandit).level).toBe(3 + HARD_LEVELS);
    expect(new BattleState(stage, DB, { seed: 1 }).spawnUnit(bandit).level).toBe(3);

    const save: SaveData = { ...newCampaign('classic'), difficulty: 'hard' };
    const real = lookup(DB.stages, 'c1s1', 'Fase');
    const state = new BattleState(real, DB, { seed: 2, units: buildStageUnits(real, save, DB), difficulty: 'hard' });
    const snap = JSON.parse(JSON.stringify(snapshotBattle(state, new EventEngine(state), save)));
    const { state: restored } = restoreBattle(snap, save, DB);
    expect(restored.difficulty).toBe('hard');
    // Os inimigos já vêm escalados do snapshot: não sobem de novo.
    expect(restored.units.map((u) => u.level)).toEqual(state.units.map((u) => u.level));
  });

  it('a consulta explica a dificuldade com os números do jogo', () => {
    const term = termEntries(DB).find((t) => t.id === 'difficulty');
    expect(term).toBeDefined();
    const text = term!.lines.join(' ');
    expect(text).toContain(`+${HARD_LEVELS}`);
    expect(text).toContain(`+${HARD_BOSS_LEVELS}`);
  });
});
