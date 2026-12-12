import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { buildStageUnits, newCampaignAt, premadeEntry } from '../src/core/campaign';
import { pointKey } from '../src/core/grid';
import { distanceField } from '../src/core/pathfinding';
import {
  SKIRMISH_FALLBACK_CLASS, SKIRMISH_MAX_HEROES, applySkirmish, effectiveLevel, generateSkirmish, generateSkirmishMap,
  skirmishHeroes, teamLevel,
} from '../src/core/skirmish';
import { DB } from '../src/data';
import type { SaveData } from '../src/data/types';
import { checkStage } from './stage-checks';
import { simulate } from './simulate';

/** Save do Cap. 2 com o time pré-montado e algumas classes já vistas. */
function campSave(over: Partial<SaveData> = {}): SaveData {
  return {
    ...newCampaignAt('classic', 'c2', DB),
    nextStageIndex: 2,
    seen: { classes: ['bandit', 'hollow', 'dusk_monk', 'dusk_knight'], characters: ['grull'] },
    ...over,
  };
}

const SEEDS = [1, 2, 3, 7, 42, 99, 1234, 98765];

describe.each(SEEDS.map((s) => [`escaramuça semente ${s}`, s] as [string, number]))('%s', (_n, seed) => {
  const stage = generateSkirmish(seed, campSave(), DB);
  checkStage(stage);

  it('mapa 15×10 e objetivo "derrotar todos"', () => {
    expect(stage.map.rows).toHaveLength(10);
    for (const r of stage.map.rows) expect(r).toHaveLength(15);
    expect(stage.objective.kind).toBe('rout');
  });

  it('todo tile transponível está conectado (inimigos alcançam os heróis)', () => {
    const state = new BattleState(stage, DB, { seed: 1 });
    const lord = state.units.find((u) => u.isLord)!;
    const field = distanceField(state.map, [lord.position]);
    for (let y = 0; y < state.map.height; y++) {
      for (let x = 0; x < state.map.width; x++) {
        if (state.map.moveCost({ x, y }) !== null) expect(field.has(pointKey({ x, y })), `${x},${y}`).toBe(true);
      }
    }
  });

  it('é determinística pela semente', () => {
    expect(generateSkirmish(seed, campSave(), DB)).toEqual(stage);
  });
});

describe('escaramuça', () => {
  it('sementes diferentes geram mapas diferentes', () => {
    const maps = new Set(SEEDS.map((s) => generateSkirmishMap(s).join('\n')));
    expect(maps.size).toBe(SEEDS.length);
  });

  it('leva o lorde e até 6 heróis vivos, de maior nível primeiro', () => {
    const save = campSave();
    save.roster = save.roster.map((r, i) => ({ ...r, alive: i !== 1, level: r.characterId === 'aren' ? 1 : r.level }));
    const heroes = skirmishHeroes(save, DB);
    expect(heroes[0]).toBe('aren');
    expect(heroes.length).toBeLessThanOrEqual(SKIRMISH_MAX_HEROES);
    expect(heroes).not.toContain(save.roster[1].characterId);
  });

  it('inimigos só das classes já vistas (ou a padrão com o bestiário vazio)', () => {
    const stage = generateSkirmish(5, campSave(), DB);
    const seen = campSave().seen!.classes;
    for (const u of stage.units.filter((p) => p.faction === 'enemy')) expect(seen).toContain(u.classId);
    const empty = generateSkirmish(5, campSave({ seen: undefined }), DB);
    for (const u of empty.units.filter((p) => p.faction === 'enemy')) expect(u.classId).toBe(SKIRMISH_FALLBACK_CLASS);
  });

  it('o nível dos inimigos acompanha a média do time (±1)', () => {
    for (const lv of [2, 6, 12]) {
      const save = campSave();
      save.roster = save.roster.map((r) => ({ ...r, level: lv }));
      const avg = teamLevel(save, skirmishHeroes(save, DB), DB);
      expect(avg).toBe(lv);
      const enemies = generateSkirmish(11, save, DB).units.filter((u) => u.faction === 'enemy');
      for (const e of enemies) expect(Math.abs(e.level! - avg)).toBeLessThanOrEqual(1);
    }
  });

  it('o nível efetivo soma as promoções', () => {
    expect(effectiveLevel(3, DB.classes.bearer)).toBe(3);
    expect(effectiveLevel(1, DB.classes.sunlord)).toBe(6);
    expect(effectiveLevel(2, DB.classes.solar_king)).toBe(12);
  });

  it('a vitória grava EXP e níveis sem avançar a fase, e os caídos voltam', () => {
    const save = campSave();
    const stage = generateSkirmish(3, save, DB);
    const state = new BattleState(stage, DB, { seed: 3, units: buildStageUnits(stage, save, DB) });
    const aren = state.units.find((u) => u.characterId === 'aren')!;
    aren.exp = 77;
    aren.level += 1;
    const fallen = state.units.find((u) => u.faction === 'player' && !u.isLord)!;
    fallen.hp = 0;
    const after = applySkirmish(save, state);
    expect(after.nextStageIndex).toBe(save.nextStageIndex);
    expect(after.chapterId).toBe(save.chapterId);
    expect(after.mode).toBe('classic');
    const a = after.roster.find((r) => r.characterId === 'aren')!;
    expect([a.level, a.exp]).toEqual([aren.level, 77]);
    expect(after.roster.find((r) => r.characterId === fallen.characterId)!.alive).toBe(true);
    // Heróis que ficaram de fora continuam no time.
    expect(after.roster.map((r) => r.characterId).sort()).toEqual(save.roster.map((r) => r.characterId).sort());
  });

  it('heróis mortos de antes (Clássico) não voltam pelo treino', () => {
    const dead = premadeEntry('hadric', 5, DB);
    const save = campSave();
    save.roster = [...save.roster.filter((r) => r.characterId !== 'hadric'), { ...dead, alive: false }];
    const stage = generateSkirmish(4, save, DB);
    expect(stage.units.some((u) => u.characterId === 'hadric')).toBe(false);
    const state = new BattleState(stage, DB, { seed: 4, units: buildStageUnits(stage, save, DB) });
    expect(applySkirmish(save, state).roster.find((r) => r.characterId === 'hadric')!.alive).toBe(false);
  });

  it('o jogador simulado consegue vencer (o treino roda até o fim)', () => {
    let wins = 0;
    for (const seed of [1, 2, 3, 4]) {
      const save = campSave();
      const stage = generateSkirmish(seed, save, DB);
      const r = simulate(new BattleState(stage, DB, { seed, units: buildStageUnits(stage, save, DB) }));
      if (r.result === 'victory') wins++;
    }
    expect(wins).toBeGreaterThanOrEqual(1);
  });
});
