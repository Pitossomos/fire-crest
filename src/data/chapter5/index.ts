import type { ChapterDef, StageDef } from '../types';
import { C5_STAGE_1 } from './stage1';
import { C5_STAGE_2 } from './stage2';
import { C5_STAGE_3 } from './stage3';

export const CHAPTER_5: ChapterDef = {
  id: 'c5',
  order: 5,
  name: 'As Montanhas do Norte',
  stageIds: [C5_STAGE_1.id, C5_STAGE_2.id, C5_STAGE_3.id],
  ending: 'O Mestre da Matilha caiu, e os lobos do Passo voltaram a ser lobos. Mas a névoa ainda espera no alto da montanha.',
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

export const CHAPTER_5_STAGES: StageDef[] = [C5_STAGE_1, C5_STAGE_2, C5_STAGE_3];
