import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { campSegment, campTalk } from '../src/core/camp';
import { buildStageUnits, newCampaignAt } from '../src/core/campaign';
import { bondKey } from '../src/core/bonds';
import { DB } from '../src/data';
import { DEFAULT_LEGEND } from '../src/data/terrain';
import type { CampSegment } from '../src/data/types';
import { drawTerrain, drawUnit } from '../src/render/art';
import { artSpecFor } from '../src/render/textures';

const PART1 = ['c5s1', 'c5s2', 'c5s3'];
const HEROES_C4 = ['aren', 'mira', 'hadric', 'kaira', 'ilian', 'wren', 'lys', 'corvin', 'brielle', 'sorrel', 'iara'];

describe('Capítulo 5 — As Montanhas do Norte (parte 1)', () => {
  it('existe, com as fases da parte 1 em ordem', () => {
    const ch = DB.chapters.c5;
    expect(ch.name).toBe('As Montanhas do Norte');
    expect(ch.order).toBe(5);
    expect(ch.stageIds.slice(0, 3)).toEqual(PART1);
    expect(PART1.map((id) => DB.stages[id].order)).toEqual([1, 2, 3]);
    for (const id of PART1) expect(DB.stages[id].chapterId).toBe('c5');
  });

  it('time pré-montado: os onze heróis do Cap. 4 em classes mestras', () => {
    const premade = DB.chapters.c5.premade ?? [];
    expect(premade.map((m) => m.characterId).sort()).toEqual([...HEROES_C4].sort());
    for (const m of premade) expect(DB.classes[m.classId!]?.tier, m.characterId).toBe(3);
  });

  it('a guia das montanhas entra no time na Fase 1, com retrato', () => {
    const runa = DB.characters.runa;
    expect(runa).toBeDefined();
    expect(runa.villain).toBeFalsy();
    expect(runa.look).toBeDefined();
    expect(runa.hair).toMatch(/^#[0-9a-f]{6}$/i);
    expect(DB.classes[runa.classId].weaponTypes).toContain('bow');
    const p = DB.stages.c5s1.units.find((u) => u.characterId === 'runa');
    expect(p?.faction).toBe('player');
    expect(p?.joins).toBe(true);
    const units = buildStageUnits(DB.stages.c5s1, newCampaignAt('casual', 'c5', DB), DB);
    expect(units.some((u) => u.characterId === 'runa' && u.faction === 'player')).toBe(true);
    expect(DB.quotes.runa).toBeDefined();
  });

  it('a guia tem laços com o time', () => {
    expect(DB.bonds.filter((b) => b.a === 'runa' || b.b === 'runa').length).toBeGreaterThanOrEqual(2);
  });

  it('laços novos com o Corvin: Aren e Lys (para a volta dele no Cap. 7)', () => {
    const keys = new Set(DB.bonds.map((b) => bondKey(b.a, b.b)));
    for (const other of ['aren', 'lys', 'wren', 'kaira']) expect(keys.has(bondKey('corvin', other)), other).toBe(true);
  });

  it('terrenos novos: Neve (lenta, pior para cavalos e armaduras) e Gelo (escorrega)', () => {
    const snow = DB.terrain.snow;
    expect(snow.moveCost).toBe(2);
    expect(snow.costs?.mounted).toBe(3);
    expect(snow.costs?.armored).toBe(3);
    const ice = DB.terrain.ice;
    expect(ice.moveCost).toBe(1);
    expect(ice.avoid).toBe(-10);
    expect(Object.values(DEFAULT_LEGEND)).toEqual(expect.arrayContaining(['snow', 'ice']));
    for (const id of ['snow', 'ice']) expect(drawTerrain(id, 0).get(8, 8), id).not.toBe('#ff00ff');
    expect(PART1.some((id) => DB.stages[id].map.rows.join('').includes('s'))).toBe(true);
  });

  it('Lobo da Geada: inimigo de garras, rápido, com desenho próprio', () => {
    const wolf = DB.classes.frost_wolf;
    expect(wolf.name).toBe('Lobo da Geada');
    expect(wolf.weaponTypes).toEqual(['claw']);
    expect(wolf.move).toBe(6);
    const art = (cls: string) => drawUnit(artSpecFor(DB.classes[cls], 'claw', 'enemy'));
    expect(art('frost_wolf').get(2, 12)).not.toBe(art('hollow').get(2, 12));
    expect(PART1.some((id) => DB.stages[id].units.some((u) => u.classId === 'frost_wolf'))).toBe(true);
  });

  it('os inimigos já vêm em classes promovidas', () => {
    const tiers = PART1.flatMap((id) => DB.stages[id].units.filter((u) => u.faction === 'enemy' && u.classId))
      .map((u) => DB.classes[u.classId!].tier ?? 1);
    expect(tiers.filter((t) => t >= 2).length).toBeGreaterThanOrEqual(5);
  });

  it('objetivos variados, e a primeira névoa na Ponte de Gelo, com braseiros', () => {
    expect(DB.stages.c5s1.objective.kind).toBe('rout');
    expect(DB.stages.c5s2.objective.kind).toBe('survive');
    expect(DB.stages.c5s3.objective.kind).toBe('seize');
    expect(DB.stages.c5s1.fog).toBeFalsy();
    expect(DB.stages.c5s2.fog).toBeFalsy();
    expect(DB.stages.c5s3.fog).toBe(true);
    expect(DB.stages.c5s3.map.rows.join('').split('*').length - 1).toBeGreaterThanOrEqual(3);
  });

  it('o Mestre da Matilha guarda a ponte, com falas de chefe (também com a guia)', () => {
    const vargo = DB.characters.vargo;
    expect(vargo?.villain).toBe(true);
    expect(vargo.look).toBeDefined();
    const s3 = DB.stages.c5s3;
    const o = s3.objective;
    const p = s3.units.find((u) => u.characterId === 'vargo');
    expect(p?.boss).toBe(true);
    expect([p?.x, p?.y]).toEqual([o.x, o.y]);
    expect(DB.bossTalks.some((t) => t.bossId === 'vargo' && !t.heroId)).toBe(true);
    expect(DB.bossTalks.some((t) => t.bossId === 'vargo' && t.heroId === 'runa')).toBe(true);
  });

  it('o acampamento do Cap. 5 tem conversas próprias, e o Corvin dá sinais da crise', () => {
    const s = newCampaignAt('casual', 'c5', DB);
    expect(campSegment(s, DB)).toBe('c5a');
    expect(campSegment({ ...s, nextStageIndex: 3 }, DB)).toBe('c5b');
    for (const seg of ['c5a', 'c5b'] as CampSegment[]) {
      const corvin = campTalk(DB, 'corvin', seg)!;
      expect(corvin.lines.map((l) => l.text).join(' '), seg).toMatch(/frio|Cinzento|brasa|voz/i);
    }
  });

  it('cada fase tem um ponto no mapa da jornada, ao norte', () => {
    for (const id of PART1) {
      const node = DB.journey.find((n) => n.stageId === id);
      expect(node, id).toBeDefined();
      expect(node!.y, id).toBeLessThan(0.35);
    }
  });

  it('as fases abrem com o time pré-montado', () => {
    const save = newCampaignAt('casual', 'c5', DB);
    for (const id of PART1) {
      const state = new BattleState(DB.stages[id], DB, { seed: 1, units: buildStageUnits(DB.stages[id], save, DB) });
      expect(state.unitsOf('player').length, id).toBeGreaterThanOrEqual(10);
      expect(state.unitsOf('enemy').length, id).toBeGreaterThan(0);
    }
  });
});

const PART2 = ['c5s4', 'c5s5'];

describe('Capítulo 5 — parte 2: as ruínas e o Farol da Geada', () => {
  it('o capítulo tem as cinco fases', () => {
    expect(DB.chapters.c5.stageIds).toEqual([...PART1, ...PART2]);
    expect(PART2.map((id) => DB.stages[id].order)).toEqual([4, 5]);
    for (const id of PART2) expect(DB.stages[id].chapterId).toBe('c5');
  });

  it('as ruínas dos primeiros portadores ficam na névoa, e o Corvin lê os registros', () => {
    const s4 = DB.stages.c5s4;
    expect(s4.fog).toBe(true);
    expect(s4.map.rows.join('')).toContain('R');
    const corvinLines = [...s4.preDialogue, ...s4.events.flatMap((e) => e.dialogue), ...s4.postDialogue]
      .filter((l) => l.speakerId === 'corvin').map((l) => l.text).join(' ');
    expect(corvinLines).toMatch(/portadores|registros|Crista/i);
  });

  it('o Farol da Geada: chefe tomado pela névoa, com falas (também com o Corvin)', () => {
    const s5 = DB.stages.c5s5;
    const o = s5.objective;
    expect(o.kind).toBe('boss');
    const boss = DB.characters[o.targetId!];
    expect(boss?.villain).toBe(true);
    expect(boss.look).toBeDefined();
    expect(s5.units.find((u) => u.characterId === o.targetId)?.boss).toBe(true);
    expect(DB.bossTalks.some((t) => t.bossId === o.targetId && !t.heroId)).toBe(true);
    expect(DB.bossTalks.some((t) => t.bossId === o.targetId && t.heroId === 'corvin')).toBe(true);
    // O Farol (terreno de luz) está no mapa.
    expect(s5.map.rows.join('')).toContain('L');
  });

  it('o fim do capítulo: o Farol acende e o Corvin rouba a brasa', () => {
    const last = DB.stages.c5s5.postDialogue;
    expect(last[last.length - 1].text).toContain('Fim do Capítulo 5');
    const corvin = last.filter((l) => l.speakerId === 'corvin').map((l) => l.text).join(' ');
    expect(corvin).toMatch(/brasa/i);
    const fallen = DB.stages.c5s5.postDialogueFallen ?? [];
    expect(fallen[fallen.length - 1].text).toContain('Fim do Capítulo 5');
  });

  it('cada fase da parte 2 tem ponto na jornada, ao norte', () => {
    for (const id of PART2) {
      const node = DB.journey.find((n) => n.stageId === id);
      expect(node, id).toBeDefined();
      expect(node!.y, id).toBeLessThan(0.35);
    }
  });

  it('as fases abrem com o time pré-montado', () => {
    const save = newCampaignAt('casual', 'c5', DB);
    for (const id of PART2) {
      const state = new BattleState(DB.stages[id], DB, { seed: 1, units: buildStageUnits(DB.stages[id], save, DB) });
      expect(state.unitsOf('player').length, id).toBeGreaterThanOrEqual(10);
      expect(state.unitsOf('enemy').length, id).toBeGreaterThan(0);
    }
  });
});
