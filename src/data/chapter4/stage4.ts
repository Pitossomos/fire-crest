import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const corsair = (x: number, y: number, level = 13, ai: UnitPlacement['ai'] = 'aggressive'): UnitPlacement => ({
  classId: 'corsair', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai,
});
const thrower = (x: number, y: number, level = 13): UnitPlacement => ({
  classId: 'corsair', weaponId: 'hand_axe', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const archer = (x: number, y: number, level = 12): UnitPlacement => ({
  classId: 'archer', weaponId: 'steel_bow', faction: 'enemy', x, y, level, ai: 'guard',
});
const knight = (x: number, y: number, level = 12): UnitPlacement => ({
  classId: 'dusk_knight', weaponId: 'steel_lance', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const fisher = (x: number, y: number): UnitPlacement => ({
  classId: 'lancer', weaponId: 'harpoon', name: 'Pescador do Dique', faction: 'ally', x, y, level: 8, ai: 'guard',
});

/** Cap. 4, Fase 4 — A Maré Cheia: segurar a ilha até a maré subir e cortar os desembarques. */
export const C4_STAGE_4: StageDef = {
  id: 'c4s4',
  chapterId: 'c4',
  order: 4,
  name: 'A Maré Cheia',
  timeOfDay: 'dusk',
  objective: { kind: 'survive', description: 'Resista na ilha por 8 turnos, até a maré cheia cortar os desembarques', turns: 8 },
  map: {
    rows: [
      '~~~~~~~~~~~~~~~~~~~~',
      '~__~~~:::::::::~~~__',
      '~__::::.......::::__',
      '~~~::..##F##...::~~~',
      '~~::...#,,,#....::~~',
      '~~::...#,P,#....::~~',
      '~::....##G##.....::~',
      '~::..H........H..::~',
      '~::....F.....F...::~',
      '~~::.............::~',
      '~~~::...R...R...::~~',
      '~__:::.........:::__',
      '~__~~:::::::::::~~__',
      '~~~~~~~~~~~~~~~~~~~~',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 9, y: 7 },
    { characterId: 'mira', faction: 'player', x: 8, y: 7 },
    { characterId: 'hadric', faction: 'player', x: 10, y: 7 },
    { characterId: 'kaira', faction: 'player', x: 11, y: 7 },
    { characterId: 'ilian', faction: 'player', x: 8, y: 8 },
    { characterId: 'wren', faction: 'player', x: 9, y: 8 },
    { characterId: 'lys', faction: 'player', x: 10, y: 8 },
    { characterId: 'corvin', faction: 'player', x: 11, y: 8 },
    { characterId: 'brielle', faction: 'player', x: 9, y: 9 },
    { characterId: 'sorrel', faction: 'player', x: 10, y: 9 },
    { characterId: 'iara', faction: 'player', x: 12, y: 8 },
    fisher(8, 4), fisher(10, 4),
    corsair(4, 2), corsair(15, 2), corsair(5, 11), corsair(14, 11),
    archer(3, 4), archer(16, 4),
    knight(2, 8), knight(17, 8),
  ],
  caches: [
    { x: 9, y: 3, itemId: 'elixir', text: 'No forte da ilha, o estoque do carcereiro: um Elixir que ele guardava só para si.' },
    { x: 5, y: 7, itemId: 'potion' },
    { x: 14, y: 7, weaponId: 'silver_sword', text: 'Na casa do faroleiro, uma Espada de Prata pendurada sobre a lareira.' },
    { x: 8, y: 10, armorId: 'runic_mantle' },
    { x: 12, y: 10, itemId: 'potion' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Ao entardecer, as velas negras da Almirante cercam a ilha. Os botes vêm de todos os lados, antes que a maré suba.' },
    { speakerId: 'iara', side: 'left', text: 'Quando a maré encher, o dique afunda e os botes não encostam mais. Até lá, a ilha é nossa ou deles.', mood: 'angry' },
    { speakerId: 'lys', side: 'left', text: 'Os presos estão fracos. Os que puderam pegaram arpões. Vão lutar com a gente.' },
    { speakerId: 'hadric', side: 'left', text: 'Ninguém sai do pátio. Quem vier pela praia, encontra aço. Oito viradas de ampulheta, só isso.' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'A maré cheia engole o dique e afasta os botes. Do convés da nau capitânia, ancorada no píer do Farol, uma luneta brilha.' },
    { speakerId: 'iara', side: 'left', text: 'Tobi está vivo! Ele disse que a Almirante quer afogar a brasa do Farol no fundo do mar, onde nenhum portador alcança.', mood: 'surprised' },
    { speakerId: 'corvin', side: 'left', text: 'Afogar uma brasa... Se ela conseguir, o Farol das Marés nunca mais acende.', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'Então a gente sobe naquele navio antes do amanhecer.', mood: 'angry' },
  ],
  events: [
    {
      id: 'c4s4-boats',
      on: 'turnStart',
      turn: 2,
      spawns: [corsair(1, 1), corsair(19, 12)],
      dialogue: [{ speakerId: 'brielle', side: 'left', text: 'Botes nos cais do norte e do sul! Eles querem nos espremer!', mood: 'angry' }],
    },
    {
      id: 'c4s4-seraphine',
      on: 'turnStart',
      turn: 3,
      spawns: [
        { characterId: 'seraphine', faction: 'enemy', x: 2, y: 12, ai: 'aggressive', boss: true, weaponId: 'eclipse_tome' },
        thrower(1, 11),
      ],
      dialogue: [
        { speakerId: 'seraphine', side: 'right', text: 'Pequena brasa. Eu segui vocês desde a Capital. Pelos telhados, pelos canais, pelo cais.', mood: 'happy' },
        { speakerId: 'wren', side: 'left', text: 'Os passos! Era ela o tempo todo!', mood: 'angry' },
        { speakerId: 'seraphine', side: 'right', text: 'O Hierofante caiu. A Ordem não precisa mais de mim. Então vim terminar o que comecei em Brasalva.', mood: 'angry' },
      ],
    },
    {
      id: 'c4s4-boats2',
      on: 'turnStart',
      turn: 5,
      spawns: [corsair(18, 1), thrower(2, 2), knight(19, 11), thrower(19, 2)],
      dialogue: [],
    },
    {
      id: 'c4s4-boats3',
      on: 'turnStart',
      turn: 6,
      spawns: [corsair(1, 2), corsair(18, 2), corsair(1, 12), corsair(18, 12)],
      dialogue: [{ speakerId: 'iara', side: 'left', text: 'A água já passa do dique! Últimos botes! Aguentem!', mood: 'surprised' }],
    },
    {
      id: 'c4s4-seraphine-down',
      on: 'unitDefeated',
      unitId: 'seraphine',
      spawns: [],
      dialogue: [
        { speakerId: 'seraphine', side: 'right', text: 'Eu disse que uma inquisidora não morre num portão de vila...', mood: 'sad' },
        { speakerId: 'seraphine', side: 'right', text: 'Numa praia, ao pôr do sol... até que não é ruim. Que luz teimosa, a sua.', mood: 'sad' },
        { speakerId: 'aren', side: 'left', text: 'Descanse, Seraphine. Sem Sono. Só descanso.', mood: 'sad' },
      ],
    },
  ],
};
