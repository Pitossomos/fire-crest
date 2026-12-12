import type { ChapterDef, StageDef } from '../types';
import { C3_STAGE_1 } from './stage1';
import { C3_STAGE_2 } from './stage2';
import { C3_STAGE_3 } from './stage3';

export const CHAPTER_3: ChapterDef = {
  id: 'c3',
  order: 3,
  name: 'A Capital de Solmarch',
  stageIds: [C3_STAGE_1.id, C3_STAGE_2.id, C3_STAGE_3.id],
  // Time para começar o Capítulo 3 direto do título: todos já promovidos.
  premade: [
    { characterId: 'aren', classId: 'sunlord', level: 4 },
    { characterId: 'mira', classId: 'blademaster', level: 3 },
    { characterId: 'hadric', classId: 'bastion', level: 5 },
    { characterId: 'kaira', classId: 'berserker', level: 3 },
    { characterId: 'ilian', classId: 'dawnherald', level: 3 },
    { characterId: 'wren', classId: 'sniper', level: 3 },
    { characterId: 'lys', classId: 'bishop', level: 2 },
    { characterId: 'corvin', classId: 'archmage', level: 3 },
    { characterId: 'brielle', classId: 'paladin', level: 3 },
    { characterId: 'sorrel', classId: 'shadowblade', level: 2 },
  ],
};

export const CHAPTER_3_STAGES: StageDef[] = [C3_STAGE_1, C3_STAGE_2, C3_STAGE_3];
