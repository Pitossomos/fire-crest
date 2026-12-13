import { describe, expect, it } from 'vitest';
import { battleTrack } from '../src/core/battle-music';
import { DB } from '../src/data';
import { TRACKS } from '../src/data/music';

describe('trilha da batalha', () => {
  it('marcha na vez do jogador, tensa ou de chefe na vez inimiga', () => {
    expect(battleTrack('player', false, true)).toBe('player');
    expect(battleTrack('enemy', false, false)).toBe('enemy');
    expect(battleTrack('enemy', false, true)).toBe('boss');
  });

  it('chefe final: a trilha dele nas duas vezes, enquanto ele vive', () => {
    expect(battleTrack('player', true, true)).toBe('final');
    expect(battleTrack('enemy', true, true)).toBe('final');
    expect(battleTrack('player', true, false)).toBe('player');
    expect(TRACKS.final.loop).toBe(true);
  });

  it('só a Catedral Solar é fase de chefe final', () => {
    expect(Object.values(DB.stages).filter((s) => s.finalBoss).map((s) => s.id)).toEqual(['c3s5']);
    expect(DB.stages.c3s5.objective).toMatchObject({ kind: 'boss', targetId: 'hierophant' });
  });
});

describe('fim de capítulo', () => {
  it('todo capítulo tem um texto de encerramento, e o Cap. 3 fecha a campanha por enquanto', () => {
    for (const id of DB.chapterOrder) expect(DB.chapters[id].ending, id).toBeTruthy();
    expect(DB.chapters.c3.nextChapterId).toBeUndefined();
    const last = DB.stages.c3s5.postDialogue;
    expect(last[last.length - 1].text).toContain('Fim do Capítulo 3');
  });
});
