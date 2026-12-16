import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const corsair = (x: number, y: number, level = 11, ai: UnitPlacement['ai'] = 'aggressive'): UnitPlacement => ({
  classId: 'corsair', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai,
});
const archer = (x: number, y: number, level = 11): UnitPlacement => ({
  classId: 'archer', weaponId: 'steel_bow', faction: 'enemy', x, y, level, ai: 'stationary',
});
const sentinel = (x: number, y: number, level = 11): UnitPlacement => ({
  classId: 'ash_sentinel', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai: 'guard',
});
const knight = (x: number, y: number, level = 11): UnitPlacement => ({
  classId: 'dusk_knight', weaponId: 'steel_lance', faction: 'enemy', x, y, level, ai: 'aggressive',
});

/** Cap. 4, Fase 3 — O Dique da Maré Baixa: atravessar o dique e tomar o portão da ilha. */
export const C4_STAGE_3: StageDef = {
  id: 'c4s3',
  chapterId: 'c4',
  order: 3,
  name: 'O Dique da Maré Baixa',
  timeOfDay: 'dawn',
  objective: { kind: 'seize', description: 'Aren deve tomar o Portão da Ilha (no alto do dique)', x: 10, y: 1 },
  map: {
    rows: [
      '~~~~~~##R###R##~~~~~',
      '~~~~~~#,,,G,,,#~~~~~',
      '~~~~~~#,,,,,,,#~~~~~',
      '~~__::~~:.=.:~~::__~',
      '~~~~:::::.=.:::::~~~',
      '~~~~~~:::.=.:::~~~~~',
      '~~~~~:::..=..:::~~~~',
      '~~~~~::...=...::~~~~',
      '~~__::.F..=...::::__',
      '~~__~::...=F::~~~__~',
      '~~~~~::...=...::~~~~',
      '~~~:::....=.....:::~',
      ':::::...H.=.H....:::',
      '..........=.........',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 10, y: 13 },
    { characterId: 'mira', faction: 'player', x: 9, y: 13 },
    { characterId: 'hadric', faction: 'player', x: 11, y: 12 },
    { characterId: 'kaira', faction: 'player', x: 9, y: 12 },
    { characterId: 'ilian', faction: 'player', x: 8, y: 13 },
    { characterId: 'wren', faction: 'player', x: 12, y: 13 },
    { characterId: 'lys', faction: 'player', x: 11, y: 13 },
    { characterId: 'corvin', faction: 'player', x: 7, y: 13 },
    { characterId: 'brielle', faction: 'player', x: 13, y: 13 },
    { characterId: 'sorrel', faction: 'player', x: 6, y: 13 },
    { characterId: 'iara', faction: 'player', x: 10, y: 12 },
    { classId: 'corsair', weaponId: 'silver_axe', name: 'Carcereiro do Dique', faction: 'enemy', x: 10, y: 2, level: 13, ai: 'stationary' },
    sentinel(9, 4), sentinel(11, 7),
    archer(8, 2), archer(12, 2),
    corsair(8, 6), corsair(12, 8), corsair(10, 10),
    { classId: 'dusk_monk', weaponId: 'eclipse_tome', faction: 'enemy', x: 7, y: 5, level: 11, ai: 'guard' },
    knight(12, 5),
  ],
  caches: [
    { x: 8, y: 12, itemId: 'elixir', text: 'Na casa do vigia da maré, a família de Iara deixou um Elixir escondido para ela.' },
    { x: 12, y: 12, itemId: 'potion' },
    { x: 7, y: 8, weaponId: 'silver_bow', text: 'No forte da maré, um Arco de Prata que os carcereiros tomaram de um caçador de focas.' },
    { x: 11, y: 9, armorId: 'runic_mantle' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Antes do amanhecer, a maré recua e mostra o dique: uma estrada de pedra entre bancos de areia, até a ilha murada do Farol das Marés.' },
    { speakerId: 'iara', side: 'left', text: 'Temos até a maré voltar. Fiquem na pedra quando puderem: a areia molhada engole bota.' },
    { speakerId: 'wren', side: 'left', text: 'Botes nos dois lados, amarrados no cais velho. Vão desembarcar gente quando a gente estiver no meio.', mood: 'angry' },
    { speakerId: 'hadric', side: 'left', text: 'Então não paramos no meio. Aren, o portão da ilha. Nós seguramos os flancos.' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'O portão da ilha cede. Lá dentro, nas celas do dique, dezenas de pescadores erguem os olhos para a luz da manhã.' },
    { speakerId: 'iara', side: 'left', text: 'Tobi! Tobi, sou eu! Alguém tem a chave dessas correntes?!', mood: 'surprised' },
    { speakerId: 'sorrel', side: 'left', text: 'Chave não. Mas tenho um grampo e muito talento.', mood: 'happy' },
    { speakerId: 'brielle', side: 'left', text: 'A frota da Almirante está saindo da enseada. Vem direto pra ilha.', mood: 'angry' },
    { speakerId: 'aren', side: 'left', text: 'Então o Farol das Marés é onde termina. Libertem os presos. A Almirante vem até nós.', mood: 'angry' },
  ],
  events: [
    {
      id: 'c4s3-boats',
      on: 'turnStart',
      turn: 2,
      spawns: [corsair(2, 8), corsair(18, 8)],
      dialogue: [{ speakerId: 'iara', side: 'left', text: 'Botes no cais velho! Eles vão tentar cortar o dique pelos lados!', mood: 'surprised' }],
    },
    {
      id: 'c4s3-boats2',
      on: 'turnStart',
      turn: 4,
      spawns: [corsair(3, 3), corsair(17, 3)],
      dialogue: [],
    },
  ],
};
