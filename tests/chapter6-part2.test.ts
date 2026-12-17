import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { battleTrack } from '../src/core/battle-music';
import {
  applyVictory, buildStageUnits, canNewGamePlus, closingDialogue, newCampaignAt, newGamePlus, openingDialogue, startNextChapter,
} from '../src/core/campaign';
import { evaluate } from '../src/core/objectives';
import { isActiveMember } from '../src/core/roster';
import { DB } from '../src/data';
import { TRACKS } from '../src/data/music';
import type { GameMode, SaveData } from '../src/data/types';

const PART2 = ['c6s4', 'c6s5'];
const corvinOf = (save: SaveData) => save.roster.find((r) => r.characterId === 'corvin')!;

/** Save às portas do Farol da Névoa (c6s5). */
function beforeMistBeacon(mode: GameMode = 'casual', corvinAlive = true): SaveData {
  const s = newCampaignAt(mode, 'c6', DB);
  return {
    ...s,
    nextStageIndex: DB.chapters.c6.stageIds.indexOf('c6s5'),
    roster: s.roster.map((r) => (r.characterId === 'corvin' ? { ...r, alive: corvinAlive } : r)),
  };
}

/** Vence o Farol da Névoa derrubando o Corvin, o chefe. */
function winMistBeacon(save: SaveData): { state: BattleState; after: SaveData } {
  const stage = DB.stages.c6s5;
  const state = new BattleState(stage, DB, { seed: 1, units: buildStageUnits(stage, save, DB), roster: save.roster });
  state.units.find((u) => u.characterId === 'corvin')!.hp = 0;
  return { state, after: applyVictory(save, state) };
}

describe('Capítulo 6, parte 2 — a travessia e o Farol da Névoa', () => {
  it('o capítulo tem as cinco fases, todas na névoa', () => {
    expect(DB.chapters.c6.stageIds).toEqual(['c6s1', 'c6s2', 'c6s3', 'c6s4', 'c6s5']);
    expect(PART2.map((id) => DB.stages[id].order)).toEqual([4, 5]);
    for (const id of PART2) {
      expect(DB.stages[id].chapterId).toBe('c6');
      expect(DB.stages[id].fog, id).toBe(true);
    }
  });

  it('a travessia: chegar ao Farol (tomar o portão)', () => {
    const s4 = DB.stages.c6s4;
    expect(s4.objective.kind).toBe('seize');
    expect(s4.map.rows[s4.objective.y!][s4.objective.x!]).toBe('*');
  });

  it('o Farol da Névoa: o chefe é o Corvin, com a Chama Fria e trilha própria', () => {
    const s5 = DB.stages.c6s5;
    expect(s5.objective).toMatchObject({ kind: 'boss', targetId: 'corvin' });
    const p = s5.units.find((u) => u.characterId === 'corvin');
    expect(p).toMatchObject({ faction: 'enemy', boss: true, weaponId: 'cold_flame' });
    expect(s5.bossTheme).toBe('herald');
  });

  it('as fases abrem com o time, sem o Corvin do lado dos heróis', () => {
    const save = newCampaignAt('casual', 'c6', DB);
    for (const id of PART2) {
      const units = buildStageUnits(DB.stages[id], save, DB);
      const players = units.filter((u) => u.faction === 'player');
      expect(players.length, id).toBeGreaterThanOrEqual(10);
      expect(players.some((u) => u.characterId === 'corvin'), id).toBe(false);
    }
  });
});

describe('o Corvin derrotado foge, ferido', () => {
  it('derrubá-lo vence a fase', () => {
    const { state } = winMistBeacon(beforeMistBeacon());
    expect(evaluate(state)).toBe('victory');
  });

  it('não morre: segue ausente e vivo no roster', () => {
    const before = beforeMistBeacon();
    const { after } = winMistBeacon(before);
    expect(corvinOf(after)).toEqual(corvinOf(before));
    expect(corvinOf(after).alive).toBe(true);
  });

  it('nem no Clássico', () => {
    const before = beforeMistBeacon('classic');
    const { after } = winMistBeacon(before);
    expect(corvinOf(after).alive).toBe(true);
    expect(corvinOf(after).away).toBe(true);
    expect(isActiveMember(corvinOf(after))).toBe(false);
  });

  it('o fim da fase conta a fuga; com o Corvin Esvaído, as falas mudam e ele não fala', () => {
    const s5 = DB.stages.c6s5;
    expect(s5.postDialogue.some((l) => l.speakerId === 'corvin')).toBe(true);
    expect(s5.postDialogue.map((l) => l.text).join(' ')).toMatch(/fug|foge|fugiu|névoa/i);
    expect(s5.preDialogue.some((l) => l.speakerId === 'corvin')).toBe(true);
    const fallen = beforeMistBeacon('classic', false);
    for (const lines of [closingDialogue(s5, fallen), openingDialogue(s5, fallen)]) {
      expect(lines.length).toBeGreaterThan(0);
      expect(lines.some((l) => l.speakerId === 'corvin')).toBe(false);
      expect(lines.map((l) => l.text).join(' ')).toMatch(/Esvaído|névoa|Cinzento/i);
    }
    const alive = beforeMistBeacon('classic');
    expect(openingDialogue(s5, alive)).toBe(s5.preDialogue);
    expect(closingDialogue(s5, alive)).toBe(s5.postDialogue);
  });

  it('a aldeia dos Esvaídos também tem abertura própria para o Corvin Esvaído', () => {
    const s2 = DB.stages.c6s2;
    const fallen = { ...beforeMistBeacon('classic', false), nextStageIndex: 1 };
    const lines = openingDialogue(s2, fallen);
    expect(lines).not.toBe(s2.preDialogue);
    expect(lines.some((l) => l.speakerId === 'corvin')).toBe(false);
    // Fase sem o Corvin: sempre a abertura normal.
    expect(openingDialogue(DB.stages.c6s1, fallen)).toBe(DB.stages.c6s1.preDialogue);
  });

  it('falas de chefe com todos os heróis que têm laço com ele', () => {
    const partners = DB.bonds.filter((b) => b.a === 'corvin' || b.b === 'corvin').map((b) => (b.a === 'corvin' ? b.b : b.a));
    expect(partners.length).toBeGreaterThanOrEqual(4);
    for (const hero of partners) {
      expect(DB.bossTalks.some((t) => t.bossId === 'corvin' && t.heroId === hero), hero).toBe(true);
    }
  });
});

describe('a trilha do Arauto', () => {
  it('toca nas duas vezes enquanto o Corvin vive, e volta ao normal depois', () => {
    expect(TRACKS.herald.loop).toBe(true);
    expect(battleTrack('player', 'herald', true)).toBe('herald');
    expect(battleTrack('enemy', 'herald', true)).toBe('herald');
    expect(battleTrack('enemy', 'herald', false)).toBe('enemy');
  });
});

describe('o Cap. 5 segue para o Cap. 6, e o Cap. 6 para o Cap. 7', () => {
  it('ligações', () => {
    expect(DB.chapters.c5.nextChapterId).toBe('c6');
    // O Cap. 6 segue para o Cap. 7 (#49).
    expect(DB.chapters.c6.nextChapterId).toBe('c7');
    const last = DB.stages.c6s5.postDialogue;
    expect(last[last.length - 1].text).toContain('Fim do Capítulo 6');
  });

  it('do fim do Cap. 5, o time segue para o vale com o Corvin do outro lado', () => {
    const c5 = newCampaignAt('casual', 'c5', DB);
    const done: SaveData = {
      ...c5,
      nextStageIndex: DB.chapters.c5.stageIds.length,
      roster: c5.roster.map((r) => (r.characterId === 'corvin' ? { ...r, away: true, items: [] } : r)),
    };
    expect(canNewGamePlus(done, DB)).toBe(false);
    const c6 = startNextChapter(done, DB)!;
    expect(c6.chapterId).toBe('c6');
    expect(c6.nextStageIndex).toBe(0);
    const units = buildStageUnits(DB.stages.c6s2, c6, DB);
    expect(units.find((u) => u.characterId === 'corvin')?.faction).toBe('enemy');
  });

  it('o fim do Cap. 6 segue para o Cap. 7 (sem Novo Jogo+ ainda); o NG+ devolve o Corvin ao time', () => {
    const { after } = winMistBeacon(beforeMistBeacon());
    expect(after.nextStageIndex).toBe(DB.chapters.c6.stageIds.length);
    expect(canNewGamePlus(after, DB)).toBe(false);
    expect(startNextChapter(after, DB)?.chapterId).toBe('c7');
    const ng = newGamePlus(after, DB);
    expect(ng.chapterId).toBe('c1');
    expect(isActiveMember(corvinOf(ng))).toBe(true);
  });
});

describe('jornada da parte 2', () => {
  it('cada fase tem ponto no mapa', () => {
    for (const id of PART2) expect(DB.journey.find((n) => n.stageId === id), id).toBeDefined();
  });
});
