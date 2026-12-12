import { describe, expect, it } from 'vitest';
import { timeScaleFor } from '../src/render/motion';
import { DEFAULT_VIEW_PREFS, VIEW_PREFS_KEY, loadViewPrefs, writeViewPrefs } from '../src/save/view-prefs';

const memory = () => {
  const store = new Map<string, string>();
  return { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
};

describe('velocidade das animações', () => {
  it('padrão é normal; a preferência é salva e validada', () => {
    const kv = memory();
    expect(DEFAULT_VIEW_PREFS.speed).toBe('normal');
    writeViewPrefs({ ...DEFAULT_VIEW_PREFS, speed: 'fast' }, kv);
    expect(loadViewPrefs(kv).speed).toBe('fast');
    kv.setItem(VIEW_PREFS_KEY, JSON.stringify({ ...DEFAULT_VIEW_PREFS, speed: 'relâmpago' }));
    expect(loadViewPrefs(kv).speed).toBe('normal');
  });

  it('preferências antigas, sem o campo, continuam valendo', () => {
    const kv = memory();
    kv.setItem(VIEW_PREFS_KEY, JSON.stringify({ screen: 'portrait', zoom: 4, music: 3, sfx: 2, motion: 'reduced' }));
    expect(loadViewPrefs(kv)).toEqual({ screen: 'portrait', zoom: 4, music: 3, sfx: 2, motion: 'reduced', speed: 'normal' });
  });

  it('escala de tempo: normal 1×, rápida 2×, turbo da fase inimiga 4× em qualquer velocidade', () => {
    expect(timeScaleFor('normal', false)).toBe(1);
    expect(timeScaleFor('fast', false)).toBe(2);
    expect(timeScaleFor('normal', true)).toBe(4);
    expect(timeScaleFor('fast', true)).toBe(4);
  });
});
