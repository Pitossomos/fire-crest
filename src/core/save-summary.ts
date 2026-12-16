import type { GameDatabase } from '../data';
import type { SaveData } from '../data/types';
import { canNewGamePlus, currentChapter, isChapterDone, startNextChapter } from './campaign';
import { difficultyLabel, difficultyOf } from './difficulty';
import { cycleOf } from './ngplus';

/** Modo, dificuldade (só o Difícil) e volta do NG+: "Clássico · Difícil · NG+1". */
export function saveTags(save: SaveData, cycle = cycleOf(save)): string {
  return [
    save.mode === 'classic' ? 'Clássico' : 'Casual',
    ...(difficultyOf(save) === 'hard' ? [difficultyLabel('hard')] : []),
    ...(cycle > 0 ? [`NG+${cycle}`] : []),
  ].join(' · ');
}

/**
 * Resumo de um save para a lista de slots e o "Continuar":
 * "Cap. 2, Fase 3 · Clássico · Difícil · NG+1". Capítulo vencido mostra o
 * início do próximo (é onde o jogo continua); o arco vencido, "Arco concluído".
 */
export function saveSummary(save: SaveData, db: GameDatabase): string {
  if (canNewGamePlus(save, db)) return `Arco concluído · ${saveTags(save)}`;
  const at = isChapterDone(save, db) ? startNextChapter(save, db) ?? save : save;
  return `Cap. ${currentChapter(at, db).order}, Fase ${at.nextStageIndex + 1} · ${saveTags(save)}`;
}
