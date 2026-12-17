import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { pendingTalks } from '../src/core/bonds';
import {
  applyVictory, awayFate, buildStageUnits, canNewGamePlus, canPromote, closingDialogue, livingRoster,
  newCampaignAt, newGamePlus, startNextChapter,
} from '../src/core/campaign';
import { isActiveMember } from '../src/core/roster';
import { skirmishHeroes } from '../src/core/skirmish';
import { DB } from '../src/data';
import type { GameMode, SaveData } from '../src/data/types';

/** Save às portas do Farol da Geada (c5s5), com o Corvin carregando arma, armadura e itens. */
function beforeBeacon(mode: GameMode = 'casual', corvinAlive = true): SaveData {
  const s = newCampaignAt(mode, 'c5', DB);
  return {
    ...s,
    nextStageIndex: DB.chapters.c5.stageIds.indexOf('c5s5'),
    roster: s.roster.map((r) => (r.characterId === 'corvin'
      ? { ...r, armorId: 'chainmail', items: [{ itemId: 'potion', uses: 2 }, { itemId: 'elixir', uses: 1 }], alive: corvinAlive }
      : r)),
    convoy: { items: [], weapons: ['iron_sword'], armors: [] },
    bonds: { 'aren+corvin': { points: 12, rank: 1 } },
  };
}

/** Vence o Farol da Geada; `killCorvin` derruba o Corvin durante a fase. */
function winBeacon(save: SaveData, killCorvin = false): SaveData {
  const stage = DB.stages.c5s5;
  const state = new BattleState(stage, DB, { seed: 1, units: buildStageUnits(stage, save, DB), roster: save.roster });
  const corvin = state.units.find((u) => u.characterId === 'corvin');
  if (killCorvin && corvin) corvin.hp = 0;
  return applyVictory(save, state);
}

const entry = (save: SaveData, id: string) => save.roster.find((r) => r.characterId === id)!;

describe('a traição do Corvin (fim do Cap. 5)', () => {
  it('o Farol da Geada tira o Corvin do time ao fim da fase', () => {
    expect(DB.stages.c5s5.leavesOnClear).toEqual(['corvin']);
    expect(DB.stages.c5s4.leavesOnClear ?? []).toEqual([]);
  });

  it('ele sai: fica no roster como ausente, e a arma, a armadura e os itens vão para o baú', () => {
    const before = beforeBeacon();
    const weapon = entry(before, 'corvin').weaponId;
    const after = winBeacon(before);
    const corvin = entry(after, 'corvin');
    expect(corvin.away).toBe(true);
    expect(corvin.alive).toBe(true);
    expect(corvin.items).toEqual([]);
    expect(corvin.armorId).toBeUndefined();
    // O roster guarda nível, classe e atributos para a volta no Cap. 7.
    expect(corvin.level).toBe(entry(before, 'corvin').level);
    expect(corvin.classId).toBe(entry(before, 'corvin').classId);
    expect(after.convoy.weapons).toEqual(['iron_sword', weapon]);
    expect(after.convoy.armors).toEqual(['chainmail']);
    expect(after.convoy.items).toEqual([{ itemId: 'potion', uses: 2 }, { itemId: 'elixir', uses: 1 }]);
    expect(awayFate(after, 'corvin')).toBe('away');
  });

  it('os outros heróis seguem no time como antes', () => {
    const after = winBeacon(beforeBeacon());
    for (const r of after.roster.filter((x) => x.characterId !== 'corvin')) {
      expect(r.away, r.characterId).toBeFalsy();
      expect(isActiveMember(r), r.characterId).toBe(true);
    }
  });

  it('fora do time: não entra nas fases, no acampamento, nos treinos, nas promoções nem nas conversas', () => {
    const after = winBeacon(beforeBeacon());
    const corvin = entry(after, 'corvin');
    expect(isActiveMember(corvin)).toBe(false);
    // Uma fase que ainda o posiciona como herói (as do Cap. 5) o deixa de fora.
    expect(buildStageUnits(DB.stages.c5s1, after, DB).some((u) => u.characterId === 'corvin')).toBe(false);
    expect(livingRoster(after).some((r) => r.characterId === 'corvin')).toBe(false);
    expect(skirmishHeroes(after, DB)).not.toContain('corvin');
    expect(canPromote({ ...corvin, level: 9, classId: undefined }, DB)).toBe(false);
    const ready = { ...after, bonds: { 'aren+corvin': { points: 30, rank: 0 } } };
    expect(pendingTalks(ready, DB).some((t) => t.bond.a === 'corvin' || t.bond.b === 'corvin')).toBe(false);
  });

  it('no Casual, mesmo caindo na fase, ele trai (o Casual devolve os caídos)', () => {
    const after = winBeacon(beforeBeacon('casual'), true);
    expect(awayFate(after, 'corvin')).toBe('away');
    expect(closingDialogue(DB.stages.c5s5, after)).toBe(DB.stages.c5s5.postDialogue);
  });

  it('no Clássico, com o Corvin caído antes, liga-se a variante Esvaída', () => {
    const after = winBeacon(beforeBeacon('classic', false));
    const corvin = entry(after, 'corvin');
    expect(corvin.alive).toBe(false);
    expect(corvin.away).toBe(true);
    expect(awayFate(after, 'corvin')).toBe('hollowed');
    expect(isActiveMember(corvin)).toBe(false);
  });

  it('no Clássico, caindo na própria fase do Farol, também vira o Esvaído', () => {
    const after = winBeacon(beforeBeacon('classic'), true);
    expect(awayFate(after, 'corvin')).toBe('hollowed');
  });

  it('o fim da fase muda com a variante: o Corvin Esvaído não fala', () => {
    const stage = DB.stages.c5s5;
    const fallen = stage.postDialogueFallen ?? [];
    expect(fallen.length).toBeGreaterThan(0);
    expect(fallen.some((l) => l.speakerId === 'corvin')).toBe(false);
    expect(fallen.map((l) => l.text).join(' ')).toMatch(/Esvaído|névoa|Cinzento/i);
    expect(stage.postDialogue.some((l) => l.speakerId === 'corvin')).toBe(true);
    const hollowed = winBeacon(beforeBeacon('classic', false));
    expect(closingDialogue(stage, hollowed)).toBe(fallen);
    expect(closingDialogue(stage, winBeacon(beforeBeacon('classic')))).toBe(stage.postDialogue);
    // Fase sem saída de herói: sempre o fim normal.
    expect(closingDialogue(DB.stages.c5s1, hollowed)).toBe(DB.stages.c5s1.postDialogue);
  });

  it('heróis que nunca estiveram no roster não têm destino de ausência', () => {
    const after = winBeacon(beforeBeacon());
    expect(awayFate(after, 'aren')).toBeUndefined();
    expect(awayFate(after, 'runa')).toBeUndefined();
  });
});

describe('o Cap. 4 segue para o Cap. 5, e o Novo Jogo+ devolve o Corvin', () => {
  it('ligações e Novo Jogo+', () => {
    expect(DB.chapters.c4.nextChapterId).toBe('c5');
    // O Cap. 5 segue para o Cap. 6 (#47): o fim do arco não é mais aqui.
    expect(DB.chapters.c5.nextChapterId).toBe('c6');
    const c4Done = { ...newCampaignAt('casual', 'c4', DB), nextStageIndex: DB.chapters.c4.stageIds.length };
    expect(startNextChapter(c4Done, DB)?.chapterId).toBe('c5');
    expect(canNewGamePlus(c4Done, DB)).toBe(false);
    const c5Done = winBeacon(beforeBeacon());
    expect(c5Done.nextStageIndex).toBe(DB.chapters.c5.stageIds.length);
    expect(canNewGamePlus(c5Done, DB)).toBe(false);
    expect(startNextChapter(c5Done, DB)?.chapterId).toBe('c6');
  });

  it('o Novo Jogo+ devolve o Corvin ao time, com a arma dele de volta do baú', () => {
    const done = winBeacon(beforeBeacon());
    const weapon = entry(done, 'corvin').weaponId;
    const ng = newGamePlus(done, DB);
    const corvin = entry(ng, 'corvin');
    expect(corvin.away).toBeFalsy();
    expect(corvin.alive).toBe(true);
    expect(corvin.weaponId).toBe(weapon);
    expect(isActiveMember(corvin)).toBe(true);
    // A arma volta para ele (sai do baú); o resto do baú fica.
    expect(ng.convoy.weapons).toEqual(['iron_sword']);
    expect(ng.convoy.armors).toEqual(['chainmail']);
    expect(buildStageUnits(DB.stages.c1s5, ng, DB).some((u) => u.characterId === 'corvin')).toBe(true);
  });

  it('no Clássico, o Corvin Esvaído continua caído no Novo Jogo+', () => {
    const done = winBeacon(beforeBeacon('classic', false));
    const corvin = entry(newGamePlus(done, DB), 'corvin');
    expect(corvin.alive).toBe(false);
    expect(isActiveMember(corvin)).toBe(false);
  });
});
