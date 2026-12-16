import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const corsair = (x: number, y: number, level = 12, ai: UnitPlacement['ai'] = 'aggressive'): UnitPlacement => ({
  classId: 'corsair', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai,
});
const thrower = (x: number, y: number, level = 12): UnitPlacement => ({
  classId: 'corsair', weaponId: 'hand_axe', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const archer = (x: number, y: number, level = 12): UnitPlacement => ({
  classId: 'archer', weaponId: 'steel_bow', faction: 'enemy', x, y, level, ai: 'guard',
});
const monk = (x: number, y: number, level = 12): UnitPlacement => ({
  classId: 'dusk_monk', weaponId: 'eclipse_tome', faction: 'enemy', x, y, level, ai: 'guard',
});

/** Cap. 4, Fase 2 — O Porto de Salgema: derrubar o capitão que guarda o cais. */
export const C4_STAGE_2: StageDef = {
  id: 'c4s2',
  chapterId: 'c4',
  order: 2,
  name: 'O Porto de Salgema',
  timeOfDay: 'dusk',
  objective: { kind: 'boss', description: 'Derrote o Capitão Brann Mordaz', targetId: 'brann' },
  map: {
    rows: [
      '~~~~~~~~~~~~~~~~~~~~',
      '~~~__~~~~~___~~~~__~',
      '~~~__~~~~~___~~~~__~',
      '___________________~',
      ',,,,H,,,,,,,,,H,,,,,',
      ',H,,,,=====,,,,,,,H,',
      ',,,,,,=,,,=,,#H#,,,,',
      ',,#,,,=,F,=,,,,,,,,,',
      ',,H,,,=,,,=======,,,',
      ',,,,,,=,,,,,,,,,=,,,',
      '..,,H,=,,H,,,,,,=,H,',
      '.....,=,,,,,,P,,=,,,',
      '..f..,=,,,,,,,,,=,,,',
      '..........:::::::::.',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 2, y: 12 },
    { characterId: 'mira', faction: 'player', x: 1, y: 12 },
    { characterId: 'hadric', faction: 'player', x: 3, y: 12 },
    { characterId: 'kaira', faction: 'player', x: 3, y: 11 },
    { characterId: 'ilian', faction: 'player', x: 0, y: 13 },
    { characterId: 'wren', faction: 'player', x: 1, y: 13 },
    { characterId: 'lys', faction: 'player', x: 2, y: 13 },
    { characterId: 'corvin', faction: 'player', x: 0, y: 12 },
    { characterId: 'brielle', faction: 'player', x: 4, y: 12 },
    { characterId: 'sorrel', faction: 'player', x: 0, y: 11 },
    { characterId: 'iara', faction: 'player', x: 1, y: 11 },
    { characterId: 'brann', faction: 'enemy', x: 11, y: 2, ai: 'guard', boss: true },
    corsair(10, 1, 11, 'guard'), corsair(12, 1, 11, 'guard'),
    archer(8, 3), archer(15, 3),
    corsair(7, 9), corsair(12, 9), corsair(5, 7), corsair(15, 9), thrower(9, 6), thrower(17, 11),
    monk(14, 5),
    { classId: 'ash_sentinel', weaponId: 'steel_axe', faction: 'enemy', x: 11, y: 8, level: 10, ai: 'guard' },
  ],
  caches: [
    { x: 4, y: 4, weaponId: 'silver_axe', text: 'No armazém do cais, um Machado de Prata que os corsários tomaram de um navio mercante.' },
    { x: 2, y: 8, itemId: 'potion' },
    { x: 9, y: 10, itemId: 'elixir' },
    { x: 18, y: 5, armorId: 'dawn_aegis', text: 'Na capela dos pescadores, uma Égide da Aurora oferecida à lua das marés.' },
    { x: 4, y: 10, itemId: 'potion' },
    { x: 18, y: 10, weaponId: 'dawn_tome' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Salgema é uma cidade de redes e telhados baixos. No porto, os barcos dos pescadores apodrecem acorrentados, e as galés da Ordem ocupam o cais.' },
    { speakerId: 'brann', side: 'right', text: 'Ora, ora. A arpoadora trouxe amigos. A Almirante paga dobrado pela cabeça de um Valdris.', mood: 'happy' },
    { speakerId: 'iara', side: 'left', text: 'Brann Mordaz. Era pescador como nós. Vendeu o porto inteiro por um chapéu de capitão.', mood: 'angry' },
    { speakerId: 'brielle', side: 'left', text: 'Ele fica no píer central, onde as galés podem cobri-lo. Precisamos atravessar o cais sem dar as costas pro mar.' },
    { speakerId: 'aren', side: 'left', text: 'Derrubamos o capitão e o porto é do povo de novo. Vamos!' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Sem o capitão, os corsários largam os remos. Os pescadores soltam as correntes dos barcos, e alguém toca o sino do porto.' },
    { speakerId: 'iara', side: 'left', text: 'A frota da Almirante fugiu para a enseada. Mas o dique ainda está nas mãos dela, com os presos.', mood: 'sad' },
    { speakerId: 'corvin', side: 'left', text: 'O dique liga o porto à ilha do Farol. Na maré baixa, dá para atravessar a pé.' },
    { speakerId: 'iara', side: 'left', text: 'Amanhã, antes do sol. Eu conheço o caminho. E meu irmão está lá dentro.', mood: 'angry' },
  ],
  events: [
    {
      id: 'c4s2-boats',
      on: 'turnStart',
      turn: 3,
      spawns: [corsair(3, 2), corsair(18, 2)],
      dialogue: [{ speakerId: 'brann', side: 'right', text: 'Botes, ao cais! Cerquem os ratos de terra!', mood: 'angry' }],
    },
    {
      id: 'c4s2-boats2',
      on: 'turnStart',
      turn: 5,
      spawns: [thrower(4, 1), thrower(17, 1)],
      dialogue: [],
    },
    {
      id: 'c4s2-brann',
      on: 'unitDefeated',
      unitId: 'brann',
      spawns: [],
      dialogue: [{ speakerId: 'brann', side: 'right', text: 'O mar... sempre cobra... a conta...', mood: 'sad' }],
    },
  ],
};
