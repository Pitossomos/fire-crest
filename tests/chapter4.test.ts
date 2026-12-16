import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { campSegment, campTalk } from '../src/core/camp';
import { buildStageUnits, newCampaignAt } from '../src/core/campaign';
import { DB } from '../src/data';
import { DEFAULT_LEGEND } from '../src/data/terrain';
import type { CampSegment } from '../src/data/types';
import { drawTerrain } from '../src/render/art';

const C4 = ['c4s1', 'c4s2', 'c4s3'];

describe('Capítulo 4, parte 1 — A Costa das Marés', () => {
  it('vem depois do Cap. 3, com as fases 1 a 3 em ordem', () => {
    expect(DB.chapterOrder).toEqual(['c1', 'c2', 'c3', 'c4']);
    const ch = DB.chapters.c4;
    expect(ch.name).toBe('A Costa das Marés');
    expect(ch.order).toBe(4);
    expect(ch.stageIds).toEqual(C4);
    expect(C4.map((id) => DB.stages[id].order)).toEqual([1, 2, 3]);
    for (const id of C4) expect(DB.stages[id].chapterId).toBe('c4');
  });

  it('time pré-montado: os dez heróis em classes mestras (tier 3)', () => {
    const premade = DB.chapters.c4.premade ?? [];
    expect(premade.map((m) => m.characterId).sort()).toEqual(
      ['aren', 'brielle', 'corvin', 'hadric', 'ilian', 'kaira', 'lys', 'mira', 'sorrel', 'wren'],
    );
    for (const m of premade) expect(DB.classes[m.classId!]?.tier, m.characterId).toBe(3);
  });

  it('a recruta de Salgema entra no time na Fase 1, com arpão e retrato', () => {
    const iara = DB.characters.iara;
    expect(iara).toBeDefined();
    expect(iara.villain).toBeFalsy();
    expect(iara.look).toBeDefined();
    expect(iara.hair).toMatch(/^#[0-9a-f]{6}$/i);
    expect(DB.weapons[iara.weaponId].id).toBe('harpoon');
    const p = DB.stages.c4s1.units.find((u) => u.characterId === 'iara');
    expect(p?.faction).toBe('player');
    expect(p?.joins).toBe(true);
    // Começando o capítulo pelo título, ela entra junto com o time pronto.
    const save = newCampaignAt('casual', 'c4', DB);
    const units = buildStageUnits(DB.stages.c4s1, save, DB);
    expect(units.some((u) => u.characterId === 'iara' && u.faction === 'player')).toBe(true);
  });

  it('a recruta tem laços com o time', () => {
    const bonds = DB.bonds.filter((b) => b.a === 'iara' || b.b === 'iara');
    expect(bonds.length).toBeGreaterThanOrEqual(2);
  });

  it('arpão: lança de arremesso (alcance 1–2), mais fraca que a Lança de Aço', () => {
    const h = DB.weapons.harpoon;
    expect(h.type).toBe('lance');
    expect([h.minRange, h.maxRange]).toEqual([1, 2]);
    expect(h.might).toBeLessThan(DB.weapons.steel_lance.might);
  });

  it('Corsário: inimigo novo de machado, nas fases do capítulo', () => {
    const c = DB.classes.corsair;
    expect(c.weaponTypes).toContain('axe');
    expect(C4.some((id) => DB.stages[id].units.some((u) => u.classId === 'corsair'))).toBe(true);
  });

  it('terrenos novos: Areia (lenta, pior para cavalos e armaduras) e Cais', () => {
    const sand = DB.terrain.sand;
    expect(sand.moveCost).toBe(2);
    expect(sand.costs?.mounted).toBe(3);
    expect(sand.costs?.armored).toBe(3);
    expect(sand.avoid).toBeLessThan(0);
    expect(DB.terrain.dock.moveCost).toBe(1);
    expect(Object.values(DEFAULT_LEGEND)).toEqual(expect.arrayContaining(['sand', 'dock']));
    for (const id of ['sand', 'dock']) expect(drawTerrain(id, 0).get(8, 8), id).not.toBe('#ff00ff');
  });

  it('o acampamento do Cap. 4 tem conversas próprias (c4a e c4b)', () => {
    const s = newCampaignAt('casual', 'c4', DB);
    expect(campSegment(s, DB)).toBe('c4a');
    expect(campSegment({ ...s, nextStageIndex: 3 }, DB)).toBe('c4b');
    for (const seg of ['c4a', 'c4b'] as CampSegment[]) expect(campTalk(DB, 'aren', seg), seg).toBeDefined();
  });

  it('cada fase tem um ponto no mapa da jornada', () => {
    for (const id of C4) expect(DB.journey.find((n) => n.stageId === id), id).toBeDefined();
  });

  it('as fases abrem com o time pré-montado', () => {
    const save = newCampaignAt('casual', 'c4', DB);
    for (const id of C4) {
      const state = new BattleState(DB.stages[id], DB, { seed: 1, units: buildStageUnits(DB.stages[id], save, DB) });
      expect(state.unitsOf('player').length, id).toBeGreaterThanOrEqual(8);
      expect(state.unitsOf('enemy').length, id).toBeGreaterThan(0);
    }
  });
});
