import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { applyVictory, buildStageUnits, currentStageId, newCampaign } from '../src/core/campaign';
import { codexEntries, heroEntries } from '../src/core/codex';
import { EventEngine } from '../src/core/events';
import { BattleTally, EMPTY_RECORD, heroRecord, highlightText, mergeRecords, stageMvp } from '../src/core/records';
import { restoreBattle, snapshotBattle } from '../src/core/suspend';
import { DB, lookup } from '../src/data';
import type { SaveData, UnitPlacement } from '../src/data/types';
import { SAVE_KEY, loadSave } from '../src/save/save';
import { makeStage } from './helpers';

const ROWS = ['.....', '.....', '.....'];

/** Batalha mínima: Aren e Lys contra um bandido ao lado do Aren. */
function duel(seed: number, extra: UnitPlacement[] = []) {
  const stage = makeStage(ROWS, [
    { characterId: 'aren', faction: 'player', x: 1, y: 1 },
    { characterId: 'lys', faction: 'player', x: 0, y: 1 },
    { classId: 'bandit', weaponId: 'iron_axe', faction: 'enemy', x: 2, y: 1, level: 1, ai: 'aggressive' },
    ...extra,
  ]);
  const state = new BattleState(stage, DB, { seed });
  const aren = state.units.find((u) => u.characterId === 'aren')!;
  const lys = state.units.find((u) => u.characterId === 'lys')!;
  const bandit = state.units.find((u) => u.faction === 'enemy')!;
  return { state, aren, lys, bandit };
}

describe('contagem da batalha', () => {
  it('dano causado e sofrido batem com o HP perdido em cada lado', () => {
    const { state, aren, bandit } = duel(3);
    const arenBefore = aren.hp;
    const banditBefore = bandit.hp;
    state.attack(aren, bandit);
    const row = state.tally.row('aren');
    expect(row.damageDealt).toBe(banditBefore - bandit.hp);
    expect(row.damageTaken).toBe(arenBefore - aren.hp);
    expect(row.kills).toBe(bandit.isAlive() ? 0 : 1);
  });

  it('o abate conta para quem derruba, também no contra-ataque', () => {
    // Procura uma semente em que o golpe acerta (o bandido tem 1 de HP).
    let attackKill = false;
    for (let seed = 1; seed < 60 && !attackKill; seed++) {
      const { state, aren, bandit } = duel(seed);
      bandit.hp = 1;
      state.attack(aren, bandit);
      if (!bandit.isAlive()) {
        attackKill = true;
        expect(state.tally.row('aren').kills).toBe(1);
        expect(state.tally.row('aren').damageDealt).toBe(1);
      }
    }
    expect(attackKill).toBe(true);

    let counterKill = false;
    for (let seed = 1; seed < 60 && !counterKill; seed++) {
      const { state, aren, bandit } = duel(seed);
      bandit.hp = 1;
      state.endPhase(); // vez do inimigo: o bandido ataca e o Aren contra-ataca
      state.attack(bandit, aren);
      if (!bandit.isAlive()) {
        counterKill = true;
        expect(state.tally.row('aren').kills).toBe(1);
      }
    }
    expect(counterKill).toBe(true);
  });

  it('inimigos não entram na contagem', () => {
    const { state, aren, bandit } = duel(5);
    state.attack(aren, bandit);
    expect([...state.tally.ids()].sort()).toEqual(['aren']);
  });

  it('cura com cajado soma em heals', () => {
    const { state, aren, lys } = duel(4);
    aren.hp = 5;
    const { amount } = state.healUnit(lys, aren);
    expect(amount).toBeGreaterThan(0);
    expect(state.tally.row('lys').heals).toBe(amount);
  });
});

describe('destaque da fase', () => {
  const tally = (rows: Record<string, Partial<{ kills: number; damageDealt: number; damageTaken: number }>>) => {
    const t = new BattleTally();
    for (const [id, r] of Object.entries(rows)) Object.assign(t.row(id), r);
    return t;
  };

  it('mais abates, depois mais dano causado, depois menos dano sofrido', () => {
    expect(stageMvp(tally({ aren: { kills: 2 }, mira: { kills: 3 } }), ['aren', 'mira'])).toBe('mira');
    expect(stageMvp(tally({ aren: { kills: 2, damageDealt: 30 }, mira: { kills: 2, damageDealt: 20 } }), ['aren', 'mira'])).toBe('aren');
    expect(stageMvp(tally({
      aren: { kills: 1, damageDealt: 20, damageTaken: 9 },
      mira: { kills: 1, damageDealt: 20, damageTaken: 4 },
    }), ['aren', 'mira'])).toBe('mira');
  });

  it('texto do destaque, com singular e plural', () => {
    expect(highlightText('Kaira', { kills: 3, damageDealt: 41, damageTaken: 0, heals: 0 })).toBe('Destaque: Kaira — 3 abates, 41 de dano');
    expect(highlightText('Mira', { kills: 1, damageDealt: 9, damageTaken: 0, heals: 0 })).toBe('Destaque: Mira — 1 abate, 9 de dano');
    expect(highlightText('Aren', { kills: 0, damageDealt: 18, damageTaken: 0, heals: 0 })).toBe('Destaque: Aren — 18 de dano');
  });

  it('sem abate nem dano não há destaque; só concorre quem lutou na fase', () => {
    expect(stageMvp(tally({ aren: {} }), ['aren'])).toBeUndefined();
    expect(stageMvp(tally({ aren: { kills: 1 }, mira: { kills: 5 } }), ['aren'])).toBe('aren');
  });
});

describe('estatísticas no save', () => {
  function victoryOnFirstStage(seed = 9) {
    const save = newCampaign('casual');
    const stage = lookup(DB.stages, currentStageId(save, DB)!, 'Fase');
    const state = new BattleState(stage, DB, { seed, units: buildStageUnits(stage, save, DB) });
    return { save, state };
  }

  it('a vitória soma batalhas, números, quedas e o destaque', () => {
    const { save, state } = victoryOnFirstStage();
    const heroes = state.units.filter((u) => u.faction === 'player' && u.characterId).map((u) => u.characterId!);
    Object.assign(state.tally.row('aren'), { kills: 2, damageDealt: 25, damageTaken: 6, heals: 0 });
    Object.assign(state.tally.row('mira'), { kills: 1, damageDealt: 10 });
    const fallen = state.units.find((u) => u.characterId === 'kaira')!;
    fallen.hp = 0;
    const after = applyVictory(save, state);
    for (const id of heroes) expect(after.records?.[id]?.battles).toBe(1);
    expect(after.records?.aren).toMatchObject({ kills: 2, damageDealt: 25, damageTaken: 6, mvps: 1, falls: 0 });
    expect(after.records?.mira).toMatchObject({ kills: 1, damageDealt: 10, mvps: 0 });
    expect(after.records?.kaira?.falls).toBe(1);

    // Uma segunda vitória soma em cima da primeira.
    const again = mergeRecords(after.records, state);
    expect(again.aren.battles).toBe(2);
    expect(again.aren.kills).toBe(4);
    expect(again.aren.mvps).toBe(2);
  });

  it('heroRecord devolve zeros para quem ainda não lutou (saves antigos)', () => {
    const save = newCampaign('classic');
    expect(save.records).toBeUndefined();
    expect(heroRecord(save, 'aren')).toEqual(EMPTY_RECORD);
  });

  it('um save sem `records` carrega', () => {
    const { records: _none, ...old } = { ...newCampaign('classic'), records: undefined } as SaveData;
    const store = new Map<string, string>([[SAVE_KEY, JSON.stringify(old)]]);
    const loaded = loadSave({ getItem: (k) => store.get(k) ?? null, setItem: () => {}, removeItem: () => {} });
    expect(loaded).toBeDefined();
    expect(heroRecord(loaded!, 'aren').battles).toBe(0);
  });

  it('suspender e continuar preserva a contagem', () => {
    const { save, state } = victoryOnFirstStage();
    Object.assign(state.tally.row('aren'), { kills: 1, damageDealt: 7, damageTaken: 3, heals: 0 });
    const snap = JSON.parse(JSON.stringify(snapshotBattle(state, new EventEngine(state), save)));
    const { state: restored } = restoreBattle(snap, save, DB);
    expect(restored.tally.row('aren')).toEqual(state.tally.row('aren'));
    // Snapshot antigo, sem a contagem, ainda restaura (com a contagem zerada).
    const { tally: _t, ...oldSnap } = snap;
    expect(restoreBattle(oldSnap, save, DB).state.tally.row('aren').kills).toBe(0);
  });
});

describe('aba Heróis da consulta', () => {
  it('uma ficha por herói do time, com classe, nível e números', () => {
    const save: SaveData = {
      ...newCampaign('casual'),
      roster: [{
        characterId: 'aren', level: 3, exp: 0, stats: DB.characters.aren.stats, weaponId: 'iron_sword', items: [], alive: true,
      }],
      records: { aren: { ...EMPTY_RECORD, battles: 4, kills: 7, damageDealt: 90, damageTaken: 30, mvps: 2 } },
    };
    const entries = heroEntries(save, DB);
    expect(entries.map((e) => e.id)).toEqual(['hero-aren']);
    const text = [entries[0].subtitle, ...entries[0].lines].join('\n');
    expect(text).toContain(DB.classes.bearer.name);
    expect(text).toContain('nível 3');
    for (const n of ['4', '7', '90', '30', '2']) expect(text).toContain(n);
    expect(entries[0].portraitId).toBe('aren');
    expect(codexEntries('heroes', save, DB)).toEqual(entries);
    expect(codexEntries('heroes', undefined, DB)).toEqual([]);
  });
});
