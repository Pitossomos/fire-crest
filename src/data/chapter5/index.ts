import type { ChapterDef, StageDef } from '../types';
import { C5_STAGE_1 } from './stage1';
import { C5_STAGE_2 } from './stage2';
import { C5_STAGE_3 } from './stage3';
import { C5_STAGE_4 } from './stage4';
import { C5_STAGE_5 } from './stage5';

export const CHAPTER_5: ChapterDef = {
  id: 'c5',
  order: 5,
  name: 'As Montanhas do Norte',
  stageIds: [C5_STAGE_1.id, C5_STAGE_2.id, C5_STAGE_3.id, C5_STAGE_4.id, C5_STAGE_5.id],
  ending: 'O Farol da Geada acendeu: cinco dos Sete Faróis brilham. Mas a brasa sumiu na névoa, e o Corvin com ela.',
  nextChapterId: 'c6',
  // Time para começar o Capítulo 5 direto do título: os onze do Cap. 4, todos em classes mestras.
  premade: [
    { characterId: 'aren', classId: 'solar_king', level: 5 },
    { characterId: 'mira', classId: 'blade_dancer', level: 4 },
    { characterId: 'hadric', classId: 'living_wall', level: 5 },
    { characterId: 'kaira', classId: 'warlady', level: 4 },
    { characterId: 'ilian', classId: 'sun_prophet', level: 4 },
    { characterId: 'wren', classId: 'hawkeye', level: 4 },
    { characterId: 'lys', classId: 'dawn_saint', level: 4 },
    { characterId: 'corvin', classId: 'flame_lord', level: 4 },
    { characterId: 'brielle', classId: 'sky_knight', level: 4 },
    { characterId: 'sorrel', classId: 'assassin', level: 4 },
    { characterId: 'iara', classId: 'grand_paladin', level: 3 },
  ],
};

export const CHAPTER_5_STAGES: StageDef[] = [C5_STAGE_1, C5_STAGE_2, C5_STAGE_3, C5_STAGE_4, C5_STAGE_5];
