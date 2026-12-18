import type { ChapterDef, StageDef } from '../types';
import { C6_STAGE_1 } from './stage1';
import { C6_STAGE_2 } from './stage2';
import { C6_STAGE_3 } from './stage3';
import { C6_STAGE_4 } from './stage4';
import { C6_STAGE_5 } from './stage5';

export const CHAPTER_6: ChapterDef = {
  id: 'c6',
  order: 6,
  name: 'O Vale Cinzento',
  stageIds: [C6_STAGE_1.id, C6_STAGE_2.id, C6_STAGE_3.id, C6_STAGE_4.id, C6_STAGE_5.id],
  ending: 'O Farol da Névoa acendeu: seis dos Sete Faróis brilham. O Corvin fugiu, ferido, para o fim do mapa, onde o último espera.',
  nextChapterId: 'c7',
  // Time para começar o Capítulo 6 direto do título: os doze do Cap. 5, com o Corvin já fora do time.
  premade: [
    { characterId: 'aren', classId: 'solar_king', level: 6 },
    { characterId: 'mira', classId: 'blade_dancer', level: 5 },
    { characterId: 'hadric', classId: 'living_wall', level: 6 },
    { characterId: 'kaira', classId: 'warlady', level: 5 },
    { characterId: 'ilian', classId: 'sun_prophet', level: 5 },
    { characterId: 'wren', classId: 'hawkeye', level: 5 },
    { characterId: 'lys', classId: 'dawn_saint', level: 5 },
    { characterId: 'corvin', classId: 'flame_lord', level: 5, away: true },
    { characterId: 'brielle', classId: 'sky_knight', level: 5 },
    { characterId: 'sorrel', classId: 'assassin', level: 5 },
    { characterId: 'iara', classId: 'grand_paladin', level: 4 },
    { characterId: 'runa', classId: 'ranger', level: 3 },
  ],
};

export const CHAPTER_6_STAGES: StageDef[] = [C6_STAGE_1, C6_STAGE_2, C6_STAGE_3, C6_STAGE_4, C6_STAGE_5];
