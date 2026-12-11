import { describe, expect, it } from 'vitest';
import { DB } from '../src/data';
import { MOODS, PORTRAIT_SIZE, drawPortrait, shade } from '../src/render/portrait-art';
import { TERRAIN_FRAMES, drawTerrain } from '../src/render/art';

const pixels = (c: { width: number; height: number; get(x: number, y: number): string | null }) => {
  const out: (string | null)[] = [];
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) out.push(c.get(x, y));
  return out;
};

describe('retratos', () => {
  it('todo personagem tem aparência de retrato', () => {
    for (const ch of Object.values(DB.characters)) {
      if (ch.id === 'narrator') continue;
      expect(ch.look, ch.id).toBeDefined();
    }
  });

  it('desenha 40×40 em todos os humores e quadros, e as expressões mudam o rosto', () => {
    for (const ch of Object.values(DB.characters)) {
      if (!ch.look) continue;
      const base = pixels(drawPortrait(ch.look, ch.hair, 'neutral'));
      expect(base.filter(Boolean).length, ch.id).toBeGreaterThan(500);
      for (const mood of MOODS) {
        const c = drawPortrait(ch.look, ch.hair, mood);
        expect(c.width).toBe(PORTRAIT_SIZE);
        expect(c.height).toBe(PORTRAIT_SIZE);
        if (mood !== 'neutral') expect(pixels(c), `${ch.id} ${mood}`).not.toEqual(base);
      }
      expect(pixels(drawPortrait(ch.look, ch.hair, 'neutral', 'talk')), ch.id).not.toEqual(base);
    }
  });

  it('o humor das falas é válido', () => {
    const lines = [
      ...Object.values(DB.stages).flatMap((s) => [...s.preDialogue, ...s.postDialogue, ...s.events.flatMap((e) => e.dialogue)]),
      ...DB.bossTalks.flatMap((t) => t.lines),
    ];
    const withMood = lines.filter((l) => l.mood);
    expect(withMood.length).toBeGreaterThan(100);
    for (const l of withMood) expect(MOODS).toContain(l.mood);
  });

  it('shade escurece e clareia', () => {
    expect(shade('#808080', 0.5)).toBe('#404040');
    expect(shade('#000000', 2)).toBe('#ffffff');
  });
});

describe('terreno animado', () => {
  it('cada quadro extra difere do primeiro', () => {
    for (const [id, frames] of Object.entries(TERRAIN_FRAMES)) {
      const first = pixels(drawTerrain(id, 1, 0));
      for (let f = 1; f < frames; f++) expect(pixels(drawTerrain(id, 1, f)), `${id} ${f}`).not.toEqual(first);
    }
  });
});
