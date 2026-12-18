import { describe, expect, it } from 'vitest';
import { bondKey } from '../src/core/bonds';
import { newCampaignAt } from '../src/core/campaign';
import { gameEnding } from '../src/core/ending';
import { DB } from '../src/data';
import type { RosterEntry, SaveData } from '../src/data/types';

/** Save no fim do jogo: o Cap. 7 todo vencido, com o roster e os laços dados. */
function finished(change: (r: RosterEntry) => RosterEntry = (r) => r, bonds: SaveData['bonds'] = {}): SaveData {
  const s = newCampaignAt('classic', 'c7', DB);
  return { ...s, nextStageIndex: DB.chapters.c7.stageIds.length, roster: s.roster.map(change), bonds };
}
const back = (r: RosterEntry) => (r.characterId === 'corvin' ? { ...r, away: undefined } : r);
const hero = (save: SaveData, id: string) => gameEnding(save, DB).heroes.find((h) => h.characterId === id)!;

describe('epílogos (dados)', () => {
  it('todo herói tem epílogo, e o Corvin tem um para cada destino', () => {
    for (const ch of Object.values(DB.characters).filter((c) => !c.villain)) {
      const def = DB.epilogues.find((e) => e.characterId === ch.id);
      expect(def?.alive, ch.id).toBeTruthy();
    }
    const corvin = DB.epilogues.find((e) => e.characterId === 'corvin')!;
    expect(corvin.lost).toBeTruthy();
    expect(corvin.hollowed).toBeTruthy();
  });

  it('todo laço tem uma cena para o nível A', () => {
    for (const b of DB.bonds) {
      const pair = DB.pairEpilogues.find((p) => bondKey(p.a, p.b) === bondKey(b.a, b.b));
      expect(pair?.text, `${b.a}+${b.b}`).toBeTruthy();
    }
  });
});

describe('o fim do jogo', () => {
  it('os Sete Faróis, em ordem', () => {
    expect(gameEnding(finished(back), DB).beacons).toEqual(['Brasalva', 'Vessa', 'Capital', 'Marés', 'Geada', 'Névoa', 'Sol']);
  });

  it('um epílogo por herói, na ordem do roster', () => {
    const save = finished(back);
    expect(gameEnding(save, DB).heroes.map((h) => h.characterId)).toEqual(save.roster.map((r) => r.characterId));
  });

  it('herói vivo: o epílogo dele', () => {
    const h = hero(finished(back), 'mira');
    expect(h.fate).toBe('alive');
    expect(h.text).toBe(DB.epilogues.find((e) => e.characterId === 'mira')!.alive);
    expect(h.name).toBe(DB.characters.mira.name);
  });

  it('caído no Clássico: uma lembrança com o nome dele', () => {
    const h = hero(finished((r) => (r.characterId === 'kaira' ? { ...r, alive: false } : back(r))), 'kaira');
    expect(h.fate).toBe('fallen');
    expect(h.text).toMatch(/Kaira/);
    expect(h.text).not.toBe(DB.epilogues.find((e) => e.characterId === 'kaira')!.alive);
  });

  it('o Corvin de volta ao time', () => {
    const h = hero(finished(back), 'corvin');
    expect(h.fate).toBe('alive');
    expect(h.text).toBe(DB.epilogues.find((e) => e.characterId === 'corvin')!.alive);
  });

  it('o Corvin perdido no Cinzento, ou que nunca voltou', () => {
    const def = DB.epilogues.find((e) => e.characterId === 'corvin')!;
    const lost = hero(finished((r) => (r.characterId === 'corvin' ? { ...r, lost: true } : r)), 'corvin');
    expect(lost.fate).toBe('lost');
    expect(lost.text).toBe(def.lost);
    // Ausente até o fim, sem ter voltado nem caído: também ficou na névoa.
    const away = hero(finished(), 'corvin');
    expect(away.fate).toBe('lost');
  });

  it('o Corvin Esvaído (Clássico)', () => {
    const h = hero(finished((r) => (r.characterId === 'corvin' ? { ...r, alive: false } : r)), 'corvin');
    expect(h.fate).toBe('hollowed');
    expect(h.text).toBe(DB.epilogues.find((e) => e.characterId === 'corvin')!.hollowed);
  });

  it('o Corvin que voltou e caiu depois é lembrado como caído, não como Esvaído', () => {
    const h = hero(finished((r) => (r.characterId === 'corvin' ? { ...r, away: undefined, alive: false } : r)), 'corvin');
    expect(h.fate).toBe('fallen');
  });

  it('cenas extras para os laços em nível A, com os dois vivos no time', () => {
    const a = { [bondKey('aren', 'mira')]: { points: 40, rank: 3 }, [bondKey('wren', 'runa')]: { points: 22, rank: 2 } };
    const pairs = gameEnding(finished(back, a), DB).pairs;
    expect(pairs.map((p) => bondKey(p.a, p.b))).toEqual([bondKey('aren', 'mira')]);
    expect(pairs[0].text).toBe(DB.pairEpilogues.find((p) => bondKey(p.a, p.b) === bondKey('aren', 'mira'))!.text);
    // Com um dos dois caído, a cena não aparece.
    const fallen = finished((r) => (r.characterId === 'mira' ? { ...r, alive: false } : back(r)), a);
    expect(gameEnding(fallen, DB).pairs).toEqual([]);
    // Laço A com o Corvin perdido também não.
    const lost = finished((r) => (r.characterId === 'corvin' ? { ...r, lost: true } : r), { [bondKey('aren', 'corvin')]: { points: 40, rank: 3 } });
    expect(gameEnding(lost, DB).pairs).toEqual([]);
  });
});
