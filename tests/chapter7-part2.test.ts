import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { battleTrack } from '../src/core/battle-music';
import { BOND_THRESHOLDS, bondKey } from '../src/core/bonds';
import {
  applyVictory, awayFate, buildStageUnits, canNewGamePlus, closingDialogue, newCampaignAt, newGamePlus, openingDialogue, startNextChapter,
} from '../src/core/campaign';
import { EventEngine, activeEvents } from '../src/core/events';
import { isActiveMember } from '../src/core/roster';
import { DB } from '../src/data';
import * as journey from '../src/data/journey';
import { TRACKS } from '../src/data/music';
import type { BondState, GameMode, RosterEntry, SaveData } from '../src/data/types';
import type { Unit } from '../src/core/unit';

const PART2 = ['c7s4', 'c7s5'];
const corvinOf = (save: SaveData) => save.roster.find((r) => r.characterId === 'corvin')!;
const partners = () => DB.bonds.filter((b) => b.a === 'corvin' || b.b === 'corvin').map((b) => (b.a === 'corvin' ? b.b : b.a));

/** Save às portas da fase do Cap. 7, com o Corvin mudado e os laços dados. */
function c7At(stageId: string, corvin: Partial<RosterEntry> = {}, bonds?: Record<string, BondState>, mode: GameMode = 'casual'): SaveData {
  const s = newCampaignAt(mode, 'c7', DB);
  return {
    ...s,
    nextStageIndex: DB.chapters.c7.stageIds.indexOf(stageId),
    roster: s.roster.map((r) => (r.characterId === 'corvin' ? { ...r, ...corvin } : r)),
    ...(bonds ? { bonds } : {}),
  };
}
const battle = (stageId: string, save: SaveData) =>
  new BattleState(DB.stages[stageId], DB, { seed: 1, units: buildStageUnits(DB.stages[stageId], save, DB), roster: save.roster, bonds: save.bonds });

function besideCorvin(state: BattleState, heroId: string): Unit {
  const hero = state.units.find((u) => u.characterId === heroId)!;
  const corvin = state.units.find((u) => u.characterId === 'corvin')!;
  const spot = [{ x: corvin.x + 1, y: corvin.y }, { x: corvin.x - 1, y: corvin.y }, { x: corvin.x, y: corvin.y + 1 }, { x: corvin.x, y: corvin.y - 1 }]
    .find((p) => state.map.inBounds(p) && state.map.moveCost(p, hero.classDef.movement) !== null && !state.unitAt(p))!;
  hero.moveTo(spot);
  return hero;
}
const corvins = (save: SaveData, stageId: string) => buildStageUnits(DB.stages[stageId], save, DB).filter((u) => u.characterId === 'corvin');

describe('Capítulo 7, parte 2 — a escada e o coração do Farol do Sol', () => {
  it('o capítulo tem as cinco fases', () => {
    expect(DB.chapters.c7.stageIds).toEqual(['c7s1', 'c7s2', 'c7s3', 'c7s4', 'c7s5']);
    expect(PART2.map((id) => DB.stages[id].order)).toEqual([4, 5]);
    for (const id of PART2) expect(DB.stages[id].chapterId).toBe('c7');
  });

  it('as fases abrem com o time (onze ou mais heróis)', () => {
    const save = c7At('c7s4');
    for (const id of PART2) {
      expect(buildStageUnits(DB.stages[id], save, DB).filter((u) => u.faction === 'player').length, id).toBeGreaterThanOrEqual(11);
    }
  });
});

describe('a escada: a última chance do Corvin', () => {
  it('ausente, ele luta do outro lado; de volta, do lado do time; perdido, não aparece', () => {
    expect(corvins(c7At('c7s4'), 'c7s4').map((u) => u.faction)).toEqual(['enemy']);
    expect(corvins(c7At('c7s4', { away: undefined }), 'c7s4').map((u) => u.faction)).toEqual(['player']);
    expect(corvins(c7At('c7s4', { lost: true }), 'c7s4')).toEqual([]);
  });

  it('a mesma conversa de volta, com laço B, e quem cai sem voltar se perde', () => {
    const s4 = DB.stages.c7s4;
    const talks = s4.events.filter((e) => e.on === 'talk' && e.rejoinId === 'corvin');
    expect(talks.map((e) => e.unitId).sort()).toEqual(partners().sort());
    for (const e of talks) expect(e.minBond).toBe(2);
    expect(s4.lostOnDefeat).toEqual(['corvin']);
    const state = battle('c7s4', c7At('c7s4', {}, { [bondKey('kaira', 'corvin')]: { points: BOND_THRESHOLDS[1], rank: 2 } }));
    const ev = new EventEngine(state);
    const kaira = besideCorvin(state, 'kaira');
    const [[talk]] = ev.talkOptions(kaira).filter(([e]) => e.rejoinId);
    ev.talk(kaira, talk);
    expect(state.units.find((u) => u.characterId === 'corvin')!.faction).toBe('player');
  });

  it('no Clássico, com o Corvin Esvaído, a conversa vira despedida', () => {
    const s4 = DB.stages.c7s4;
    const farewells = s4.events.filter((e) => e.on === 'talk' && e.farewellId === 'corvin');
    expect(farewells.map((e) => e.unitId).sort()).toEqual(partners().sort());
    const hollow = c7At('c7s4', { alive: false }, {}, 'classic');
    const active = activeEvents(s4.events, hollow.roster, {});
    expect(active.some((e) => e.farewellId)).toBe(true);
    expect(active.some((e) => e.rejoinId)).toBe(false);
    // Vivo (ausente, de volta ou perdido), não há despedida.
    for (const change of [{}, { away: undefined }, { lost: true }]) {
      expect(activeEvents(s4.events, c7At('c7s4', change).roster, {}).some((e) => e.farewellId)).toBe(false);
    }
  });

  it('as falas da escada seguem o destino do Corvin: quem não está lá não espera na escada', () => {
    const s4 = DB.stages.c7s4;
    expect(openingDialogue(s4, c7At('c7s4'))).toBe(s4.preDialogue);
    expect(openingDialogue(s4, c7At('c7s4', { alive: false }, {}, 'classic'))).toBe(s4.preDialogueFallen);
    // De volta, perdido, ou de volta e caído depois (Clássico): nenhum deles está na escada.
    for (const change of [{ away: undefined }, { lost: true }, { away: undefined, alive: false }]) {
      const save = c7At('c7s4', change, {}, 'classic');
      expect(openingDialogue(s4, save), JSON.stringify(change)).not.toBe(s4.preDialogue);
      expect(closingDialogue(s4, save), JSON.stringify(change)).not.toBe(s4.postDialogue);
    }
  });

  it('a despedida deixa o Corvin Esvaído descansar: ele sai do mapa e segue caído', () => {
    const save = c7At('c7s4', { alive: false }, {}, 'classic');
    const state = battle('c7s4', save);
    const ev = new EventEngine(state);
    const wren = besideCorvin(state, 'wren');
    const [[farewell]] = ev.talkOptions(wren).filter(([e]) => e.farewellId);
    const fx = ev.talk(wren, farewell);
    expect(fx.departed.map((u) => u.characterId)).toEqual(['corvin']);
    expect(state.units.find((u) => u.characterId === 'corvin')!.isAlive()).toBe(false);
    const after = applyVictory(save, state);
    expect(corvinOf(after).alive).toBe(false);
    expect(corvinOf(after).lost).toBeFalsy();
    expect(awayFate(after, 'corvin')).toBe('hollowed');
  });
});

describe('o coração do Farol: o avatar do Cinzento', () => {
  it('chefe final com classe, arma e trilha próprias', () => {
    const s5 = DB.stages.c7s5;
    expect(s5.objective).toMatchObject({ kind: 'boss', targetId: 'cinzento' });
    expect(s5.bossTheme).toBe('avatar');
    const boss = DB.characters.cinzento;
    expect(boss.villain).toBe(true);
    expect(boss.look).toBeDefined();
    expect(boss.classId).toBe('grey_avatar');
    expect(DB.classes.grey_avatar.name).toMatch(/Cinzento/);
    expect(DB.weapons[boss.weaponId]).toBeDefined();
    expect(s5.units.find((u) => u.characterId === 'cinzento')).toMatchObject({ faction: 'enemy', boss: true });
    expect(DB.bossTalks.some((t) => t.bossId === 'cinzento' && !t.heroId)).toBe(true);
    expect(DB.bossTalks.some((t) => t.bossId === 'cinzento' && t.heroId === 'aren')).toBe(true);
    expect(TRACKS.avatar.loop).toBe(true);
    expect(battleTrack('player', 'avatar', true)).toBe('avatar');
  });

  it('o Corvin de volta sobe com o time; ausente ou perdido, não aparece', () => {
    expect(corvins(c7At('c7s5', { away: undefined }), 'c7s5').map((u) => u.faction)).toEqual(['player']);
    expect(corvins(c7At('c7s5'), 'c7s5')).toEqual([]);
    expect(corvins(c7At('c7s5', { lost: true }), 'c7s5')).toEqual([]);
  });
});

describe('o Cap. 6 segue para o Cap. 7, e o jogo termina no fim do Cap. 7', () => {
  it('ligações e o fim', () => {
    expect(DB.chapters.c6.nextChapterId).toBe('c7');
    expect(DB.chapters.c7.nextChapterId).toBeUndefined();
    const last = DB.stages.c7s5.postDialogue;
    expect(last[last.length - 1].text).toContain('Fim do Capítulo 7');
  });

  it('do fim do Cap. 6, o time segue para a planície de cinzas, com o Corvin ainda ausente', () => {
    const c6 = newCampaignAt('casual', 'c6', DB);
    const done: SaveData = { ...c6, nextStageIndex: DB.chapters.c6.stageIds.length };
    expect(canNewGamePlus(done, DB)).toBe(false);
    const c7 = startNextChapter(done, DB)!;
    expect(c7.chapterId).toBe('c7');
    expect(corvinOf(c7).away).toBe(true);
  });

  it('o fim do Cap. 7 oferece o Novo Jogo+, que devolve até o Corvin perdido', () => {
    const done = { ...c7At('c7s5', { lost: true }), nextStageIndex: DB.chapters.c7.stageIds.length };
    expect(canNewGamePlus(done, DB)).toBe(true);
    const ng = newGamePlus(done, DB);
    expect(ng.chapterId).toBe('c1');
    expect(isActiveMember(corvinOf(ng))).toBe(true);
  });

  it('a jornada chega ao Farol do Sol, e o horizonte desconhecido some do mapa', () => {
    for (const id of PART2) expect(DB.journey.find((n) => n.stageId === id), id).toBeDefined();
    expect('JOURNEY_HORIZON' in journey).toBe(false);
  });
});
