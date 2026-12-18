import { describe, expect, it } from 'vitest';
import { newCampaign, newCampaignAt } from '../src/core/campaign';
import { saveSummary } from '../src/core/save-summary';
import { DB } from '../src/data';
import type { SaveData, SuspendData } from '../src/data/types';
import {
  LAST_SLOT_KEY, SAVE_KEY, SLOT_COUNT, type KeyValueStore, clearSave, lastSlot, loadSave, parseSave, rememberSlot, saveKeyFor, writeSave,
} from '../src/save/save';
import { SUSPEND_KEY, loadSuspend, suspendKeyFor, writeSuspend } from '../src/save/suspend';
import { deleteSlot, exportSave, readSlots, slotFileName } from '../src/save/slots';

function memory(): KeyValueStore & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  };
}

const casual = (): SaveData => newCampaign('casual');
const snap = (stageId: string): SuspendData => ({ version: 1, stageId, turn: 2 } as unknown as SuspendData);

describe('slots de save', () => {
  it('são 3, e o slot 1 usa as chaves de antes (save e suspensão)', () => {
    expect(SLOT_COUNT).toBe(3);
    expect(saveKeyFor(1)).toBe(SAVE_KEY);
    expect(suspendKeyFor(1)).toBe(SUSPEND_KEY);
    expect(new Set([saveKeyFor(1), saveKeyFor(2), saveKeyFor(3)]).size).toBe(3);
    expect(new Set([suspendKeyFor(1), suspendKeyFor(2), suspendKeyFor(3)]).size).toBe(3);
  });

  it('cada slot guarda o seu save', () => {
    const kv = memory();
    const a = casual();
    const b: SaveData = { ...newCampaign('classic'), difficulty: 'hard' };
    writeSave(a, kv, 1);
    writeSave(b, kv, 2);
    expect(loadSave(kv, 1)).toEqual(a);
    expect(loadSave(kv, 2)).toEqual(b);
    expect(loadSave(kv, 3)).toBeUndefined();
    clearSave(kv, 2);
    expect(loadSave(kv, 2)).toBeUndefined();
    expect(loadSave(kv, 1)).toEqual(a);
  });

  it('cada slot tem a sua batalha suspensa', () => {
    const kv = memory();
    const raw = (n: 1 | 2) => ({ ...snap(`c1s${n}`), units: [] }) as unknown as SuspendData;
    writeSuspend(raw(1), kv, 1);
    writeSuspend(raw(2), kv, 2);
    expect(loadSuspend(kv, 1)?.stageId).toBe('c1s1');
    expect(loadSuspend(kv, 2)?.stageId).toBe('c1s2');
    expect(loadSuspend(kv, 3)).toBeUndefined();
  });

  it('o save antigo (chave de antes) aparece no slot 1', () => {
    const kv = memory();
    const old = casual();
    kv.setItem(SAVE_KEY, JSON.stringify(old));
    expect(loadSave(kv, 1)).toEqual(old);
    expect(readSlots(kv).map((s) => s.save !== undefined)).toEqual([true, false, false]);
  });

  it('lembra o último slot jogado (1 se nada foi gravado ou se o valor é inválido)', () => {
    const kv = memory();
    expect(lastSlot(kv)).toBe(1);
    rememberSlot(3, kv);
    expect(lastSlot(kv)).toBe(3);
    kv.setItem(LAST_SLOT_KEY, '7');
    expect(lastSlot(kv)).toBe(1);
    kv.setItem(LAST_SLOT_KEY, 'lixo');
    expect(lastSlot(kv)).toBe(1);
    expect(lastSlot(undefined)).toBe(1);
  });

  it('sem slot explícito, lê e grava no último slot jogado', () => {
    const kv = memory();
    rememberSlot(2, kv);
    const a = casual();
    writeSave(a, kv);
    expect(kv.data.has(saveKeyFor(2))).toBe(true);
    expect(kv.data.has(SAVE_KEY)).toBe(false);
    expect(loadSave(kv)).toEqual(a);
  });

  it('apagar um slot leva o save e a suspensão dele, e só dele', () => {
    const kv = memory();
    writeSave(casual(), kv, 1);
    writeSave(casual(), kv, 2);
    writeSuspend({ ...snap('c1s1'), units: [] } as unknown as SuspendData, kv, 2);
    deleteSlot(2, kv);
    expect(loadSave(kv, 2)).toBeUndefined();
    expect(loadSuspend(kv, 2)).toBeUndefined();
    expect(loadSave(kv, 1)).toBeDefined();
  });
});

describe('exportar e importar', () => {
  it('o export volta igual pelo parseSave, com nome de arquivo por slot', () => {
    const save: SaveData = { ...newCampaignAt('classic', 'c2', DB), difficulty: 'hard', cycle: 1 };
    expect(parseSave(exportSave(save))).toEqual(save);
    expect(slotFileName(2)).toBe('fire-crest-slot-2.json');
  });

  it('aceita saves antigos (v1 a v3) com a mesma migração do loadSave', () => {
    for (const version of [1, 2, 3]) {
      const { convoy: _c, ...rest } = casual();
      const old = { ...rest, version, seals: 2, convoy: { items: [], weapons: ['iron_sword'] } };
      const parsed = parseSave(JSON.stringify(old));
      expect(parsed?.version).toBe(casual().version);
      expect(parsed?.convoy).toEqual({ items: [], weapons: ['iron_sword'], armors: [] });
      expect(parsed && 'seals' in parsed).toBe(false);
      const kv = memory();
      kv.setItem(SAVE_KEY, JSON.stringify(old));
      expect(loadSave(kv, 1)).toEqual(parsed);
    }
  });

  it('recusa JSON quebrado, versão futura e campos faltando', () => {
    const good = casual();
    const without = (k: keyof SaveData) => {
      const copy: Record<string, unknown> = { ...good };
      delete copy[k];
      return JSON.stringify(copy);
    };
    expect(parseSave('{quebrado')).toBeUndefined();
    expect(parseSave('')).toBeUndefined();
    expect(parseSave('null')).toBeUndefined();
    expect(parseSave('[]')).toBeUndefined();
    expect(parseSave('"texto"')).toBeUndefined();
    expect(parseSave(JSON.stringify({ ...good, version: good.version + 1 }))).toBeUndefined();
    expect(parseSave(JSON.stringify({ ...good, version: 0 }))).toBeUndefined();
    for (const k of ['version', 'mode', 'chapterId', 'nextStageIndex', 'roster', 'convoy'] as const) {
      expect(parseSave(without(k)), k).toBeUndefined();
    }
    expect(parseSave(JSON.stringify({ ...good, mode: 'facil' }))).toBeUndefined();
    expect(parseSave(JSON.stringify({ ...good, roster: 'x' }))).toBeUndefined();
  });
});

describe('resumo do slot', () => {
  it('capítulo, fase, modo, dificuldade e volta do NG+', () => {
    expect(saveSummary(casual(), DB)).toBe('Cap. 1, Fase 1 · Casual');
    const c2: SaveData = { ...newCampaignAt('classic', 'c2', DB), nextStageIndex: 2, difficulty: 'hard', cycle: 1 };
    expect(saveSummary(c2, DB)).toBe('Cap. 2, Fase 3 · Clássico · Difícil · NG+1');
  });

  it('capítulo vencido mostra o início do próximo; o jogo vencido diz que acabou', () => {
    const doneC1: SaveData = { ...casual(), nextStageIndex: DB.chapters.c1.stageIds.length };
    expect(saveSummary(doneC1, DB)).toBe('Cap. 2, Fase 1 · Casual');
    const last = DB.chapterOrder[DB.chapterOrder.length - 1];
    const doneGame: SaveData = { ...casual(), chapterId: last, nextStageIndex: DB.chapters[last].stageIds.length };
    expect(saveSummary(doneGame, DB)).toBe('Jogo concluído · Casual');
  });
});
