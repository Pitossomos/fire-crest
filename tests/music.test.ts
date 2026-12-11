import { describe, expect, it } from 'vitest';
import { TRACKS, type TrackId } from '../src/data/music';
import { expandRepeats, noteFrequency, parseChannel, parseTrack, trackSeconds } from '../src/render/music-score';

describe('partitura', () => {
  it('converte notas em frequências', () => {
    expect(noteFrequency('A4')).toBeCloseTo(440, 5);
    expect(noteFrequency('A3')).toBeCloseTo(220, 5);
    expect(noteFrequency('C4')).toBeCloseTo(261.63, 1);
    expect(noteFrequency('C#4')).toBeCloseTo(noteFrequency('Db4'), 5);
    expect(() => noteFrequency('H2')).toThrow();
  });

  it('expande repetições aninhadas e ignora barras', () => {
    expect(expandRepeats('a [b c]*2 | d')).toEqual(['a', 'b', 'c', 'b', 'c', 'd']);
    expect(expandRepeats('[x [y]*2]*2')).toEqual(['x', 'y', 'y', 'x', 'y', 'y']);
    expect(() => expandRepeats('[a b')).toThrow();
    expect(() => expandRepeats('a ]*2')).toThrow();
  });

  it('lê durações, pausas e bateria', () => {
    const ch = parseChannel('C4:2 . E4 .:3 G4', 'lead');
    expect(ch.length).toBe(8);
    expect(ch.events.map((e) => [e.step, e.len])).toEqual([[0, 2], [3, 1], [7, 1]]);
    const drums = parseChannel('k h s:2', 'drums');
    expect(drums.events.map((e) => e.drum)).toEqual(['k', 'h', 's']);
    expect(() => parseChannel('x', 'drums')).toThrow();
    expect(() => parseChannel('C4:0', 'lead')).toThrow();
  });

  it('exige canais do mesmo tamanho', () => {
    expect(() => parseTrack({ bpm: 120, loop: true, channels: { lead: 'C4:4', bass: 'C2:3' } })).toThrow(/bass/);
    const t = parseTrack({ bpm: 120, loop: true, channels: { lead: 'C4:4', bass: 'C2:4' } });
    expect(t.stepSeconds).toBeCloseTo(0.25);
    expect(trackSeconds(t)).toBeCloseTo(1);
  });
});

describe('trilha do jogo', () => {
  for (const id of Object.keys(TRACKS) as TrackId[]) {
    it(`${id}: válida, em compassos inteiros e audível`, () => {
      const t = parseTrack(TRACKS[id]);
      if (t.loop) expect(t.length % 8).toBe(0);
      expect(t.events.length).toBeGreaterThan(8);
      for (const e of t.events) {
        if (e.freq !== undefined) {
          expect(e.freq).toBeGreaterThan(40);
          expect(e.freq).toBeLessThan(2000);
        }
      }
      // Faixas em loop duram ao menos ~10 s; vinhetas, no máximo ~8 s.
      if (t.loop) expect(trackSeconds(t)).toBeGreaterThan(10);
      else expect(trackSeconds(t)).toBeLessThan(8);
    });
  }
});
