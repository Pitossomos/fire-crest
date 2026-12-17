import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { campSegment, campTalk } from '../src/core/camp';
import { applyVictory, buildStageUnits, newCampaignAt } from '../src/core/campaign';
import { EventEngine } from '../src/core/events';
import { isActiveMember } from '../src/core/roster';
import { DB } from '../src/data';
import type { CampSegment, SaveData } from '../src/data/types';

const PART1 = ['c6s1', 'c6s2', 'c6s3'];
const corvinOf = (save: SaveData) => save.roster.find((r) => r.characterId === 'corvin')!;

/** Save do Cap. 6 com o Corvin ausente, numa classe e num nível que o jogador escolheu. */
function withCorvin(change: Partial<SaveData['roster'][number]>, mode: 'casual' | 'classic' = 'casual'): SaveData {
  const s = newCampaignAt(mode, 'c6', DB);
  return { ...s, roster: s.roster.map((r) => (r.characterId === 'corvin' ? { ...r, ...change } : r)) };
}

describe('Capítulo 6 — O Vale Cinzento (parte 1)', () => {
  it('existe, com as fases da parte 1 em ordem, todas na névoa', () => {
    const ch = DB.chapters.c6;
    expect(ch.name).toBe('O Vale Cinzento');
    expect(ch.order).toBe(6);
    expect(ch.stageIds.slice(0, 3)).toEqual(PART1);
    expect(PART1.map((id) => DB.stages[id].order)).toEqual([1, 2, 3]);
    for (const id of PART1) {
      expect(DB.stages[id].chapterId).toBe('c6');
      expect(DB.stages[id].fog, id).toBe(true);
    }
  });

  it('objetivos: tomar o braseiro, sobreviver na aldeia e limpar o santuário', () => {
    const s1 = DB.stages.c6s1;
    expect(s1.objective.kind).toBe('seize');
    expect(s1.map.rows[s1.objective.y!][s1.objective.x!]).toBe('*');
    expect(DB.stages.c6s2.objective.kind).toBe('survive');
    expect(DB.stages.c6s3.objective.kind).toBe('rout');
  });

  it('time pré-montado: os doze heróis em classes mestras, com o Corvin fora do time', () => {
    const save = newCampaignAt('casual', 'c6', DB);
    const ids = save.roster.map((r) => r.characterId).sort();
    expect(ids).toEqual(['aren', 'brielle', 'corvin', 'hadric', 'iara', 'ilian', 'kaira', 'lys', 'mira', 'runa', 'sorrel', 'wren']);
    for (const r of save.roster) expect(DB.classes[r.classId!]?.tier, r.characterId).toBe(3);
    const corvin = corvinOf(save);
    expect(corvin.away).toBe(true);
    expect(corvin.alive).toBe(true);
    expect(isActiveMember(corvin)).toBe(false);
    expect(save.roster.filter(isActiveMember)).toHaveLength(11);
  });

  it('as fases abrem com o time, sem o Corvin do lado dos heróis', () => {
    const save = newCampaignAt('casual', 'c6', DB);
    for (const id of PART1) {
      const units = buildStageUnits(DB.stages[id], save, DB);
      const players = units.filter((u) => u.faction === 'player');
      expect(players.length, id).toBeGreaterThanOrEqual(10);
      expect(players.some((u) => u.characterId === 'corvin'), id).toBe(false);
      expect(units.some((u) => u.faction === 'enemy'), id).toBe(true);
    }
  });
});

describe('o Corvin inimigo, feito do roster', () => {
  it('a Chama Fria é um tomo novo, que o Corvin pode usar', () => {
    const w = DB.weapons.cold_flame;
    expect(w.name).toBe('Chama Fria');
    expect(w.type).toBe('tome');
    expect(w.magic).toBe(true);
    for (const cls of ['pyromancer', 'archmage', 'flame_lord', 'arcane_sage']) expect(DB.classes[cls].weaponTypes, cls).toContain('tome');
  });

  it('aparece na aldeia dos Esvaídos como inimigo, com a Chama Fria', () => {
    const p = DB.stages.c6s2.units.find((u) => u.characterId === 'corvin');
    expect(p?.faction).toBe('enemy');
    expect(p?.weaponId).toBe('cold_flame');
  });

  it('usa a classe, o nível e os atributos que o jogador deu a ele', () => {
    const stats = { hp: 33, str: 2, mag: 21, skl: 14, spd: 12, lck: 9, def: 7, res: 15 };
    const save = withCorvin({ classId: 'arcane_sage', level: 7, stats });
    const corvin = buildStageUnits(DB.stages.c6s2, save, DB).find((u) => u.characterId === 'corvin')!;
    expect(corvin.faction).toBe('enemy');
    expect(corvin.classDef.id).toBe('arcane_sage');
    expect(corvin.level).toBe(7);
    expect(corvin.stats).toEqual(stats);
    expect(corvin.weapon.id).toBe('cold_flame');
    expect(corvin.name).toBe('Corvin Ash');
    expect(corvin.items).toEqual([]);
  });

  it('a dificuldade e o NG+ não mexem nele: é o Corvin que o jogador treinou', () => {
    const stats = { hp: 33, str: 2, mag: 21, skl: 14, spd: 12, lck: 9, def: 7, res: 15 };
    const hard: SaveData = { ...withCorvin({ classId: 'flame_lord', level: 6, stats }), difficulty: 'hard', cycle: 1 };
    const corvin = buildStageUnits(DB.stages.c6s2, hard, DB).find((u) => u.characterId === 'corvin')!;
    expect(corvin.level).toBe(6);
    expect(corvin.stats).toEqual(stats);
  });

  it('chegando por evento, também vem do roster', () => {
    const stats = { hp: 30, str: 2, mag: 19, skl: 12, spd: 11, lck: 8, def: 6, res: 13 };
    const save = withCorvin({ classId: 'flame_lord', level: 5, stats });
    const state = new BattleState(DB.stages.c6s1, DB, { seed: 1, units: buildStageUnits(DB.stages.c6s1, save, DB), roster: save.roster });
    expect(state.canSpawn({ characterId: 'corvin', faction: 'enemy', x: 1, y: 1 })).toBe(true);
    expect(state.canSpawn({ characterId: 'corvin', faction: 'player', x: 1, y: 1 })).toBe(false);
    const u = state.spawnUnit({ characterId: 'corvin', faction: 'enemy', weaponId: 'cold_flame', x: 1, y: 1 });
    expect(u.faction).toBe('enemy');
    expect(u.classDef.id).toBe('flame_lord');
    expect(u.stats).toEqual(stats);
  });

  it('no Clássico, com o Corvin caído, vem a variante Esvaída', () => {
    const save = withCorvin({ alive: false }, 'classic');
    const corvin = buildStageUnits(DB.stages.c6s2, save, DB).find((u) => u.characterId === 'corvin')!;
    expect(corvin.faction).toBe('enemy');
    expect(corvin.name).toBe('Corvin Esvaído');
    expect(corvin.weapon.id).toBe('cold_flame');
  });

  it('derrotá-lo não muda o roster: ele segue ausente (foge na névoa)', () => {
    const save = withCorvin({});
    const state = new BattleState(DB.stages.c6s2, DB, { seed: 1, units: buildStageUnits(DB.stages.c6s2, save, DB), roster: save.roster });
    state.units.find((u) => u.characterId === 'corvin')!.hp = 0;
    const after = applyVictory(save, state);
    expect(corvinOf(after)).toEqual(corvinOf(save));
  });

  it('tem falas de chefe com os heróis', () => {
    expect(DB.bossTalks.some((t) => t.bossId === 'corvin' && !t.heroId)).toBe(true);
    expect(DB.bossTalks.some((t) => t.bossId === 'corvin' && t.heroId === 'wren')).toBe(true);
  });
});

describe('Arauto Cinzento', () => {
  it('inimigo novo de magia, presente nas fases', () => {
    const cls = DB.classes.grey_herald;
    expect(cls.name).toBe('Arauto Cinzento');
    expect(cls.weaponTypes.some((t) => ['tome', 'dark', 'light'].includes(t))).toBe(true);
    const count = PART1.flatMap((id) => DB.stages[id].units).filter((u) => u.classId === 'grey_herald').length;
    expect(count).toBeGreaterThanOrEqual(3);
  });
});

describe('a Guardiã Vela, curada', () => {
  it('personagem nova, não vilã; a Vela do Cap. 1 continua vilã', () => {
    const vela = DB.characters.vela_guardian;
    expect(vela).toBeDefined();
    expect(vela.villain).toBeFalsy();
    expect(vela.name).toMatch(/Vela/);
    expect(vela.look).toBeDefined();
    expect(vela.look!.hollow).toBeFalsy();
    expect(vela.hair).toMatch(/^#[0-9a-f]{6}$/i);
    expect(DB.classes[vela.classId].promotesTo?.length).toBeGreaterThan(0);
    expect(DB.characters.vela.villain).toBe(true);
    expect(DB.quotes.vela_guardian).toBeDefined();
    expect(DB.bonds.filter((b) => b.a === 'vela_guardian' || b.b === 'vela_guardian').length).toBeGreaterThanOrEqual(2);
  });

  it('a Wren conversa com ela no santuário e ela entra no time', () => {
    const stage = DB.stages.c6s3;
    expect(stage.units.find((u) => u.characterId === 'vela_guardian')?.faction).not.toBe('player');
    const talk = stage.events.find((e) => e.on === 'talk' && e.recruitId === 'vela_guardian');
    expect(talk?.unitId).toBe('wren');
    expect(talk?.otherUnitId).toBe('vela_guardian');

    const save = newCampaignAt('casual', 'c6', DB);
    const state = new BattleState(stage, DB, { seed: 1, units: buildStageUnits(stage, save, DB), roster: save.roster });
    const wren = state.units.find((u) => u.characterId === 'wren')!;
    const vela = state.units.find((u) => u.characterId === 'vela_guardian')!;
    const spot = [{ x: vela.x + 1, y: vela.y }, { x: vela.x - 1, y: vela.y }, { x: vela.x, y: vela.y + 1 }, { x: vela.x, y: vela.y - 1 }]
      .find((p) => state.map.inBounds(p) && state.map.moveCost(p, wren.classDef.movement) !== null && !state.unitAt(p))!;
    wren.moveTo(spot);
    const ev = new EventEngine(state);
    const effects = ev.talk(wren, talk!);
    expect(effects.recruited.map((u) => u.characterId)).toEqual(['vela_guardian']);
    expect(vela.faction).toBe('player');
    const after = applyVictory(save, state);
    expect(after.roster.some((r) => r.characterId === 'vela_guardian' && r.alive)).toBe(true);
  });
});

describe('acampamento e jornada do Cap. 6', () => {
  it('trechos c6a e c6b', () => {
    const s = newCampaignAt('casual', 'c6', DB);
    expect(campSegment(s, DB)).toBe('c6a');
    expect(campSegment({ ...s, nextStageIndex: 3 }, DB)).toBe('c6b');
    for (const seg of ['c6a', 'c6b'] as CampSegment[]) {
      for (const id of ['aren', 'wren', 'lys', 'runa']) expect(campTalk(DB, id, seg), `${id}/${seg}`).toBeDefined();
    }
  });

  it('cada fase tem ponto no mapa da jornada', () => {
    for (const id of PART1) {
      const node = DB.journey.find((n) => n.stageId === id);
      expect(node, id).toBeDefined();
    }
  });
});
