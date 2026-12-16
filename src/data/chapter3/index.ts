import type { ChapterDef, StageDef } from '../types';
import { C3_STAGE_1 } from './stage1';
import { C3_STAGE_2 } from './stage2';
import { C3_STAGE_3 } from './stage3';
import { C3_STAGE_4 } from './stage4';
import { C3_STAGE_5 } from './stage5';

export const CHAPTER_3: ChapterDef = {
  id: 'c3',
  order: 3,
  name: 'A Capital de Solmarch',
  stageIds: [C3_STAGE_1.id, C3_STAGE_2.id, C3_STAGE_3.id, C3_STAGE_4.id, C3_STAGE_5.id],
  nextChapterId: 'c4',
  ending: 'O Hierofante caiu, e três dos Sete Faróis voltaram a brilhar.',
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

export const CHAPTER_3_STAGES: StageDef[] = [C3_STAGE_1, C3_STAGE_2, C3_STAGE_3, C3_STAGE_4, C3_STAGE_5];
