import { describe, expect, it } from 'vitest';
import { DB } from '../src/data';
import { QuoteBook, type Speaker } from '../src/core/quotes';

const hero = (id: string, hp = 20, maxHp = 20): Speaker => ({ characterId: id, faction: 'player', hp, maxHp });
const foe = (id?: string): Speaker => ({ characterId: id, faction: 'enemy', hp: 20, maxHp: 20 });

describe('falas de batalha', () => {
  it('todo herói jogável tem falas em todos os momentos', () => {
    const heroes = Object.values(DB.characters).filter((c) => !c.villain && c.id !== 'narrator');
    for (const h of heroes) {
      const q = DB.quotes[h.id];
      expect(q, h.id).toBeDefined();
      expect(q.characterId).toBe(h.id);
      for (const m of ['crit', 'bossAttack', 'levelUp', 'lowHp', 'death', 'retreat'] as const) {
        expect(q[m].length, `${h.id}.${m}`).toBeGreaterThan(0);
        for (const line of q[m]) expect(line.length, `${h.id}.${m}`).toBeLessThan(80);
      }
    }
  });

  it('percorre a lista em ordem e só fala por heróis', () => {
    const book = new QuoteBook(DB);
    const list = DB.quotes.aren.crit;
    expect(book.quote(hero('aren'), 'crit')).toBe(list[0]);
    expect(book.quote(hero('aren'), 'crit')).toBe(list[1 % list.length]);
    expect(book.quote(foe('grull'), 'crit')).toBeUndefined();
    expect(book.quote({ faction: 'player', hp: 1, maxHp: 1 }, 'crit')).toBeUndefined();
  });

  it('comenta HP baixo uma vez por batalha, só se vivo', () => {
    const book = new QuoteBook(DB);
    expect(book.lowHp(hero('mira', 15))).toBeUndefined();
    expect(book.lowHp(hero('mira', 0))).toBeUndefined();
    expect(book.lowHp(hero('mira', 5))).toBe(DB.quotes.mira.lowHp[0]);
    expect(book.lowHp(hero('mira', 3))).toBeUndefined();
    expect(book.lowHp(hero('kaira', 2))).toBeDefined();
  });

  it('diálogo de chefe: específico por par, genérico uma vez por chefe', () => {
    const book = new QuoteBook(DB);
    const kairaTalk = book.bossTalk(hero('kaira'), foe('brom'));
    expect(kairaTalk?.[0].speakerId).toBe('brom');
    expect(kairaTalk?.some((l) => l.speakerId === 'kaira')).toBe(true);
    expect(book.bossTalk(foe('brom'), hero('kaira'))).toBeUndefined();
    const generic = book.bossTalk(hero('aren'), foe('brom'));
    expect(generic).toBeDefined();
    expect(book.bossTalk(hero('mira'), foe('brom'))).toBeUndefined();
    expect(book.bossTalk(hero('aren'), foe())).toBeUndefined();
  });

  it('diálogos de chefe referenciam personagens existentes', () => {
    // Um herói que luta do outro lado (o Corvin no Cap. 6) também tem falas de chefe.
    const enemyHeroes = new Set(Object.values(DB.stages).flatMap((s) => s.units)
      .filter((u) => u.faction === 'enemy' && u.characterId).map((u) => u.characterId!));
    for (const t of DB.bossTalks) {
      expect(DB.characters[t.bossId]?.villain || enemyHeroes.has(t.bossId), t.bossId).toBe(true);
      if (t.heroId) expect(DB.characters[t.heroId]?.villain, t.heroId).toBeFalsy();
      for (const l of t.lines) expect(l.speakerId in DB.characters, l.speakerId).toBe(true);
    }
    for (const v of Object.values(DB.characters).filter((c) => c.villain)) {
      expect(DB.bossTalks.some((t) => t.bossId === v.id && !t.heroId), v.id).toBe(true);
    }
  });
});
