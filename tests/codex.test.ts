import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { BOND_BONUS, BOND_THRESHOLDS } from '../src/core/bonds';
import { applyVictory, buildStageUnits, newCampaign, PROMOTION_LEVEL } from '../src/core/campaign';
import {
  CODEX_TABS, bestiaryEntries, classEntries, codexEntries, playableClassIds, recordSeen, termEntries,
} from '../src/core/codex';
import { CRIT_MULTIPLIER, DOUBLE_ATTACK_SPEED, TRIANGLE_DAMAGE, TRIANGLE_HIT } from '../src/core/combat';
import { EXP_PER_LEVEL } from '../src/core/leveling';
import { DB } from '../src/data';
import { STAGE_1 } from '../src/data/chapter1/stage1';
import { STAGE_2 } from '../src/data/chapter1/stage2';
import { SAVE_KEY, loadSave, type KeyValueStore } from '../src/save/save';

const term = (id: string) => DB.glossary.find((t) => t.id === id)!.text;

function memoryStore(raw: string): KeyValueStore {
  const data = new Map([[SAVE_KEY, raw]]);
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
}

describe('glossário', () => {
  it('tem um termo para cada terreno, gerado dos dados', () => {
    const entries = termEntries(DB);
    for (const t of Object.values(DB.terrain)) {
      const e = entries.find((x) => x.id === `terrain-${t.id}`);
      expect(e, t.id).toBeDefined();
      expect(e!.title).toBe(t.name);
    }
    expect(term('terrain-fort')).toMatch(/\+2 de defesa.*\+20 de esquiva.*cura 10%/);
    expect(term('terrain-forest')).toMatch(/3 para montados/);
    expect(term('terrain-wall')).toBe('Intransponível.');
  });

  it('cobre triângulo, atributos, crítico, ataque duplo, laços, promoção e modos', () => {
    for (const id of ['triangle', 'crit', 'double', 'bonds', 'bond-bonus', 'promotion', 'mode-classic', 'mode-casual']) {
      expect(DB.glossary.some((t) => t.id === id), id).toBe(true);
    }
    for (const k of ['hp', 'str', 'mag', 'skl', 'spd', 'lck', 'def', 'res']) {
      expect(DB.glossary.some((t) => t.id === `stat-${k}`), k).toBe(true);
    }
  });

  it('os números do texto batem com as regras do jogo', () => {
    expect(term('triangle')).toContain(`+${TRIANGLE_HIT} de acerto e +${TRIANGLE_DAMAGE} de dano`);
    expect(term('double')).toContain(`pelo menos ${DOUBLE_ATTACK_SPEED} pontos`);
    expect(CRIT_MULTIPLIER).toBe(3);
    expect(term('crit')).toContain('triplo');
    expect(term('bonds')).toContain(BOND_THRESHOLDS.join(', ').replace(/, (\d+)$/, ' e $1'));
    expect(term('bond-bonus')).toContain(`C dá +${BOND_BONUS[1].hit}`);
    expect(term('bond-bonus')).toContain(`B dá +${BOND_BONUS[2].hit}`);
    expect(term('bond-bonus')).toContain(`+${BOND_BONUS[3].crit} de crítico`);
    expect(term('promotion')).toContain(`nível ${PROMOTION_LEVEL}`);
    expect(term('exp')).toContain(`${EXP_PER_LEVEL} pontos`);
  });

  it('ids únicos', () => {
    const ids = DB.glossary.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('classes', () => {
  it('toda classe aparece', () => {
    const ids = classEntries(DB).map((e) => e.id);
    expect(ids.sort()).toEqual(Object.keys(DB.classes).sort());
  });

  it('diz o tier e os caminhos de promoção', () => {
    const byId = Object.fromEntries(classEntries(DB).map((e) => [e.id, e]));
    expect(byId.bearer.subtitle).toBe('Classe básica');
    expect(byId.sunlord.subtitle).toBe('Classe promovida');
    expect(byId.solar_king.subtitle).toBe('Classe mestra');
    expect(byId.bandit.subtitle).toBe('Classe inimiga');
    expect(byId.sunlord.lines.join(' ')).toContain('Caminhos: Rei Solar ou Avatar da Crista');
    expect(byId.hollow.lines.join(' ')).toContain('Tomo da Aurora');
  });

  it('classes jogáveis incluem as promoções', () => {
    const playable = playableClassIds(DB);
    expect(playable.has('crest_avatar')).toBe(true);
    expect(playable.has('inquisitor')).toBe(false);
  });
});

describe('bestiário', () => {
  it('vazio sem nada visto (e em saves sem `seen`)', () => {
    expect(bestiaryEntries(undefined, DB)).toEqual([]);
    expect(codexEntries('bestiary', undefined, DB)).toEqual([]);
  });

  it('só mostra o que já foi visto', () => {
    const entries = bestiaryEntries({ classes: ['bandit'], characters: ['grull'] }, DB);
    expect(entries.map((e) => e.id)).toEqual(['char-grull', 'class-bandit']);
    expect(entries[0].subtitle).toBe(DB.characters.grull.title);
  });

  it('inimigos nomeados com aparência trazem o retrato; classes não', () => {
    const entries = bestiaryEntries({ classes: ['bandit'], characters: ['grull', 'malachar'] }, DB);
    const byId = Object.fromEntries(entries.map((e) => [e.id, e]));
    expect(DB.characters.grull.look).toBeDefined();
    expect(byId['char-grull'].portraitId).toBe('grull');
    expect(byId['char-malachar'].portraitId).toBe('malachar');
    expect(byId['class-bandit'].portraitId).toBeUndefined();
    for (const e of [...termEntries(DB), ...classEntries(DB)]) expect(e.portraitId).toBeUndefined();
  });

  it('a vitória grava as classes inimigas e os inimigos nomeados, sem repetir', () => {
    let save = newCampaign('classic');
    const s1 = new BattleState(STAGE_1, DB, { units: buildStageUnits(STAGE_1, save, DB) });
    save = applyVictory(save, s1);
    expect(save.seen?.classes).toContain('bandit');
    expect(save.seen?.classes).not.toContain('bearer');
    const s2 = new BattleState(STAGE_2, DB, { units: buildStageUnits(STAGE_2, save, DB) });
    save = applyVictory(save, s2);
    expect(save.seen?.characters).toContain('grull');
    expect(save.seen!.classes.filter((c) => c === 'bandit')).toHaveLength(1);
  });

  it('recordSeen ignora heróis e aliados', () => {
    const state = new BattleState(STAGE_1, DB, { units: buildStageUnits(STAGE_1, newCampaign('casual'), DB) });
    const seen = recordSeen(undefined, state.units);
    const enemyClasses = new Set(state.units.filter((u) => u.faction === 'enemy').map((u) => u.classDef.id));
    expect(new Set(seen.classes)).toEqual(enemyClasses);
  });

  it('saves sem `seen` continuam carregando', () => {
    const old = { version: 4, mode: 'classic', chapterId: 'c1', nextStageIndex: 1, roster: [], convoy: { items: [], weapons: [], armors: [] } };
    const loaded = loadSave(memoryStore(JSON.stringify(old)));
    expect(loaded).toBeDefined();
    expect(loaded!.seen).toBeUndefined();
    expect(bestiaryEntries(loaded!.seen, DB)).toEqual([]);
  });

  it('as três abas existem', () => {
    expect([...CODEX_TABS]).toEqual(['terms', 'classes', 'bestiary', 'heroes', 'supports']);
  });
});
