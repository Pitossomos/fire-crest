import type { ChapterDef, StageDef } from '../types';
import { C4_STAGE_1 } from './stage1';
import { C4_STAGE_2 } from './stage2';
import { C4_STAGE_3 } from './stage3';
import { C4_STAGE_4 } from './stage4';
import { C4_STAGE_5 } from './stage5';

export const CHAPTER_4: ChapterDef = {
  id: 'c4',
  order: 4,
  name: 'A Costa das Marés',
  stageIds: [C4_STAGE_1.id, C4_STAGE_2.id, C4_STAGE_3.id, C4_STAGE_4.id, C4_STAGE_5.id],
  nextChapterId: 'c5',
  ending: 'A Almirante caiu, e o Farol das Marés acendeu: quatro dos Sete Faróis voltaram a brilhar.',
  // Time para começar o Capítulo 4 direto do título: todos com a classe mestra.
  premade: [
    { characterId: 'aren', classId: 'solar_king', level: 3 },
    { characterId: 'mira', classId: 'blade_dancer', level: 2 },
    { characterId: 'hadric', classId: 'living_wall', level: 3 },
    { characterId: 'kaira', classId: 'warlady', level: 2 },
    { characterId: 'ilian', classId: 'sun_prophet', level: 2 },
    { characterId: 'wren', classId: 'hawkeye', level: 2 },
    { characterId: 'lys', classId: 'dawn_saint', level: 2 },
    { characterId: 'corvin', classId: 'flame_lord', level: 2 },
    { characterId: 'brielle', classId: 'sky_knight', level: 2 },
    { characterId: 'sorrel', classId: 'assassin', level: 2 },
  ],
};

export const CHAPTER_4_STAGES: StageDef[] = [C4_STAGE_1, C4_STAGE_2, C4_STAGE_3, C4_STAGE_4, C4_STAGE_5];
