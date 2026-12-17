import type { ChapterDef, StageDef } from '../types';
import { C7_STAGE_1 } from './stage1';
import { C7_STAGE_2 } from './stage2';
import { C7_STAGE_3 } from './stage3';

export const CHAPTER_7: ChapterDef = {
  id: 'c7',
  order: 7,
  name: 'O Último Farol',
  stageIds: [C7_STAGE_1.id, C7_STAGE_2.id, C7_STAGE_3.id],
  ending: 'O portão do Farol do Sol se abriu. Lá em cima, o último Farol espera.',
  // Time para começar o Capítulo 7 direto do título: os treze do Cap. 6, com o Corvin ainda do outro lado.
  premade: [
    { characterId: 'aren', classId: 'solar_king', level: 8 },
    { characterId: 'mira', classId: 'blade_dancer', level: 7 },
    { characterId: 'hadric', classId: 'living_wall', level: 8 },
    { characterId: 'kaira', classId: 'warlady', level: 7 },
    { characterId: 'ilian', classId: 'sun_prophet', level: 7 },
    { characterId: 'wren', classId: 'hawkeye', level: 7 },
    { characterId: 'lys', classId: 'dawn_saint', level: 7 },
    { characterId: 'corvin', classId: 'flame_lord', level: 7, away: true },
    { characterId: 'brielle', classId: 'sky_knight', level: 7 },
    { characterId: 'sorrel', classId: 'assassin', level: 7 },
    { characterId: 'iara', classId: 'grand_paladin', level: 6 },
    { characterId: 'runa', classId: 'ranger', level: 5 },
    { characterId: 'vela_guardian', classId: 'dawn_blade', level: 5 },
  ],
  // Quem começa pelo título também pode trazer o Corvin de volta: um laço B com o Aren.
  premadeBonds: [{ a: 'aren', b: 'corvin', points: 22, rank: 2 }],
};

export const CHAPTER_7_STAGES: StageDef[] = [C7_STAGE_1, C7_STAGE_2, C7_STAGE_3];
