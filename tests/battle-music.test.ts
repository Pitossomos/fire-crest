import { describe, expect, it } from 'vitest';
import { battleTrack } from '../src/core/battle-music';
import { DB } from '../src/data';
import { TRACKS } from '../src/data/music';

describe('trilha da batalha', () => {
  it('marcha na vez do jogador, tensa ou de chefe na vez inimiga', () => {
    expect(battleTrack('player', undefined, true)).toBe('player');
    expect(battleTrack('enemy', undefined, false)).toBe('enemy');
    expect(battleTrack('enemy', undefined, true)).toBe('boss');
  });

  it('chefe com trilha própria: ela toca nas duas vezes, enquanto ele vive', () => {
    expect(battleTrack('player', 'final', true)).toBe('final');
    expect(battleTrack('enemy', 'final', true)).toBe('final');
    expect(battleTrack('player', 'final', false)).toBe('player');
    expect(battleTrack('enemy', 'tide', true)).toBe('tide');
    expect(battleTrack('enemy', 'tide', false)).toBe('enemy');
    expect(TRACKS.final.loop).toBe(true);
    expect(TRACKS.tide.loop).toBe(true);
  });

  it('a Catedral Solar e os Faróis das Marés e da Névoa têm a trilha do chefe', () => {
    const themed = Object.fromEntries(Object.values(DB.stages).filter((s) => s.bossTheme).map((s) => [s.id, s.bossTheme]));
    expect(themed).toEqual({ c3s5: 'final', c4s5: 'tide', c6s5: 'herald', c7s5: 'avatar' });
    expect(DB.stages.c3s5.objective).toMatchObject({ kind: 'boss', targetId: 'hierophant' });
    expect(DB.stages.c4s5.objective).toMatchObject({ kind: 'boss', targetId: 'teodora' });
  });
});

describe('fim de capítulo', () => {
  it('todo capítulo tem um texto de encerramento, e o Cap. 7 fecha o jogo', () => {
    for (const id of DB.chapterOrder) expect(DB.chapters[id].ending, id).toBeTruthy();
    expect(DB.chapters.c3.nextChapterId).toBe('c4');
    expect(DB.chapters.c4.nextChapterId).toBe('c5');
    expect(DB.chapters.c5.nextChapterId).toBe('c6');
    expect(DB.chapters.c6.nextChapterId).toBe('c7');
    expect(DB.chapters.c7.nextChapterId).toBeUndefined();
    for (const [stage, n] of [['c3s5', 3], ['c4s5', 4], ['c5s5', 5], ['c6s5', 6], ['c7s5', 7]] as const) {
      const last = DB.stages[stage].postDialogue;
      expect(last[last.length - 1].text, stage).toContain(`Fim do Capítulo ${n}`);
    }
  });
});
