import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { applyVictory, buildStageUnits, newCampaign } from '../src/core/campaign';
import { bestiaryEntries, classEntries, glossaryEntries, seenAfterBattle } from '../src/core/codex';
import { CRIT_MULTIPLIER, DOUBLE_ATTACK_SPEED, TRIANGLE_HIT } from '../src/core/combat';
import { DB } from '../src/data';
import { CHAPTER_1_STAGES } from '../src/data/chapter1';
import { GLOSSARY } from '../src/data/glossary';
import { scrollWindow } from '../src/render/menu-geometry';
import { SAVE_KEY, loadSave } from '../src/save/save';

const memory = () => {
  const store = new Map<string, string>();
  return { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
};

describe('glossário', () => {
  const terms = glossaryEntries(DB);

  it('todo terreno aparece, com custo, defesa e esquiva tirados dos dados', () => {
    for (const t of Object.values(DB.terrain)) {
      const e = terms.find((x) => x.id === `terrain:${t.id}`);
      expect(e, t.id).toBeDefined();
      expect(e!.title).toBe(t.name);
      const text = e!.body.join(' ');
      if (t.moveCost === null) expect(text).toMatch(/intransponível/i);
      else expect(text).toContain(`DEF +${t.def}`);
    }
  });

  it('cobre triângulo, atributos, crítico e ataque duplo, laços, promoção e modos', () => {
    const ids = GLOSSARY.map((g) => g.id);
    for (const id of ['triangle', 'stats', 'crit', 'double', 'bonds', 'promotion', 'modes']) expect(ids).toContain(id);
  });

  it('os números vêm das regras do jogo, sem marcador sobrando', () => {
    const all = terms.map((e) => e.body.join(' ')).join(' ');
    expect(all).not.toMatch(/\{[A-Z_]+\}/);
    expect(terms.find((e) => e.id === 'triangle')!.body.join(' ')).toContain(`${TRIANGLE_HIT}`);
    expect(terms.find((e) => e.id === 'double')!.body.join(' ')).toContain(`${DOUBLE_ATTACK_SPEED}`);
    expect(terms.find((e) => e.id === 'crit')!.body.join(' ')).toContain(`${CRIT_MULTIPLIER}`);
  });

  it('ids únicos', () => {
    expect(new Set(terms.map((e) => e.id)).size).toBe(terms.length);
  });
});

describe('classes', () => {
  it('toda classe aparece, com movimento, armas e atributos-base', () => {
    const entries = classEntries(DB);
    for (const c of Object.values(DB.classes)) {
      const e = entries.find((x) => x.id === c.id);
      expect(e, c.id).toBeDefined();
      expect(e!.title).toBe(c.name);
      const text = e!.body.join(' ');
      expect(text).toContain(`Movimento ${c.move}`);
      expect(text).toContain(`HP ${c.baseStats.hp}`);
    }
  });
});

describe('bestiário', () => {
  it('sem nada visto, fica vazio (inclusive sem save)', () => {
    expect(bestiaryEntries(undefined, DB)).toEqual([]);
    expect(bestiaryEntries(newCampaign('casual'), DB)).toEqual([]);
  });

  it('a vitória registra as classes inimigas e os chefes da fase', () => {
    const save = newCampaign('casual');
    const stage = CHAPTER_1_STAGES[0];
    const state = new BattleState(stage, DB, { seed: 1, units: buildStageUnits(stage, save, DB) });
    const after = applyVictory(save, state);
    const enemyClasses = new Set(state.units.filter((u) => u.faction === 'enemy').map((u) => u.classDef.id));
    expect(new Set(after.seen)).toEqual(new Set([...enemyClasses, ...state.units.filter((u) => u.boss && u.characterId).map((u) => u.characterId!)]));
    // Classes de heróis não entram no bestiário.
    expect(after.seen).not.toContain('bearer');
    expect(seenAfterBattle(after, state)).toEqual(after.seen); // sem repetir
  });

  it('só mostra o que já foi visto: chefes com título e biografia', () => {
    const save = { ...newCampaign('casual'), seen: ['bandit', 'grull'] };
    const entries = bestiaryEntries(save, DB);
    expect(entries.map((e) => e.id)).toEqual(['bandit', 'grull']);
    const grull = entries.find((e) => e.id === 'grull')!;
    expect(grull.title).toBe(DB.characters.grull.name);
    expect(grull.subtitle).toContain(DB.characters.grull.title);
    expect(grull.portraitId).toBe('grull');
    expect(grull.body.join(' ')).toContain(DB.characters.grull.bio);
    // Ids desconhecidos (conteúdo removido numa atualização) são ignorados.
    expect(bestiaryEntries({ ...save, seen: ['bandit', 'nao_existe'] }, DB).map((e) => e.id)).toEqual(['bandit']);
  });

  it('saves sem `seen` continuam carregando', () => {
    const kv = memory();
    const { seen: _none, ...old } = { ...newCampaign('classic'), seen: undefined };
    kv.setItem(SAVE_KEY, JSON.stringify(old));
    const loaded = loadSave(kv);
    expect(loaded).toBeDefined();
    expect(loaded!.seen).toBeUndefined();
    expect(bestiaryEntries(loaded, DB)).toEqual([]);
  });
});

describe('lista com rolagem', () => {
  it('mostra uma janela que acompanha a seleção', () => {
    expect(scrollWindow(5, 2, 10)).toEqual({ start: 0, end: 5 });
    expect(scrollWindow(46, 0, 10)).toEqual({ start: 0, end: 10 });
    expect(scrollWindow(46, 4, 10)).toEqual({ start: 0, end: 10 });
    expect(scrollWindow(46, 20, 10)).toEqual({ start: 15, end: 25 });
    expect(scrollWindow(46, 45, 10)).toEqual({ start: 36, end: 46 });
    expect(scrollWindow(0, 0, 10)).toEqual({ start: 0, end: 0 });
  });
});
