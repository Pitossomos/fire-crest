import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const wolf = (x: number, y: number, level = 13): UnitPlacement => ({
  classId: 'frost_wolf', weaponId: 'frost_fangs', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const hollow = (x: number, y: number, level = 14): UnitPlacement => ({
  classId: 'hollow', weaponId: 'claws', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const sniper = (x: number, y: number, level = 8): UnitPlacement => ({
  classId: 'sniper', weaponId: 'steel_bow', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const mage = (x: number, y: number, level = 8): UnitPlacement => ({
  classId: 'archmage', weaponId: 'flare_tome', faction: 'enemy', x, y, level, ai: 'aggressive',
});

/** Cap. 5, Fase 2 — A Aldeia Sitiada: resistir na aldeia dos caçadores até o amanhecer. */
export const C5_STAGE_2: StageDef = {
  id: 'c5s2',
  chapterId: 'c5',
  order: 2,
  name: 'A Aldeia Sitiada',
  timeOfDay: 'dusk',
  objective: { kind: 'survive', description: 'Resista na aldeia dos caçadores por 8 turnos, até o amanhecer', turns: 8 },
  map: {
    rows: [
      'ssfffsssshhssssfffss',
      'sffsssss.ss.ssssffss',
      'ssss..s......s..ssss',
      'sss..#########...sss',
      'ss...#,,H,,H,#....ss',
      's....#,,,,,,,#.....s',
      '.....G,,,F,,,G......',
      's....#,,,,,,,#.....s',
      'ss...#,H,,,,H#....ss',
      'sss..####G####...sss',
      'ssss.....=.....s.sss',
      'sffss....=....ssffss',
      'ssffs...===...sffsss',
      'sssss..==.==..sssss.',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 9, y: 6 },
    { characterId: 'mira', faction: 'player', x: 6, y: 6 },
    { characterId: 'hadric', faction: 'player', x: 5, y: 6 },
    { characterId: 'kaira', faction: 'player', x: 13, y: 6 },
    { characterId: 'ilian', faction: 'player', x: 10, y: 5 },
    { characterId: 'wren', faction: 'player', x: 8, y: 5 },
    { characterId: 'lys', faction: 'player', x: 9, y: 7 },
    { characterId: 'corvin', faction: 'player', x: 10, y: 7 },
    { characterId: 'brielle', faction: 'player', x: 9, y: 8 },
    { characterId: 'sorrel', faction: 'player', x: 12, y: 6 },
    { characterId: 'iara', faction: 'player', x: 7, y: 6 },
    { characterId: 'runa', faction: 'player', x: 11, y: 5 },
    wolf(1, 6), wolf(18, 6), wolf(9, 13),
    hollow(2, 2), hollow(17, 2), hollow(3, 11),
    sniper(16, 11), mage(9, 1),
    { classId: 'paladin', weaponId: 'steel_lance', faction: 'enemy', x: 19, y: 10, level: 8, ai: 'aggressive' },
  ],
  caches: [
    { x: 8, y: 4, itemId: 'elixir', text: 'A curandeira da aldeia deixou um Elixir junto do altar de pedra.' },
    { x: 11, y: 4, armorId: 'runic_mantle', text: 'Na casa do chefe dos caçadores, um Manto Rúnico de pele de urso.' },
    { x: 7, y: 8, itemId: 'potion' },
    { x: 12, y: 8, weaponId: 'silver_bow' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'A aldeia dos caçadores fica numa clareira, cercada por uma paliçada de troncos. Quando o sol se põe, a névoa desce da montanha.' },
    { speakerId: 'runa', side: 'left', text: 'Eles atacam de noite, quando a névoa cobre a clareira. Lobos, Esvaídos e os soldados do Vargo.', mood: 'sad' },
    { speakerId: 'hadric', side: 'left', text: 'Três portões. Ninguém sai da paliçada. A gente segura até o sol voltar.' },
    { speakerId: 'corvin', side: 'left', text: 'Até o sol voltar... aqui em cima isso demora. Como alguém vive assim?', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'Juntos. É assim que se vive. Todos aos portões!' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'O primeiro raio de sol toca a paliçada. A névoa recua para a montanha, e os lobos somem com ela.' },
    { speakerId: 'runa', side: 'left', text: 'A ponte de gelo fica a meio dia daqui. Do outro lado, o Farol da Geada. O Vargo guarda a ponte com a matilha.' },
    { speakerId: 'corvin', side: 'left', text: '...', mood: 'sad' },
    { speakerId: 'lys', side: 'left', text: 'Corvin? Você ficou a noite inteira olhando a névoa. Está tudo bem?', mood: 'neutral' },
    { speakerId: 'corvin', side: 'left', text: 'Tudo ótimo! Só... contando. Os lobos. Os passos. Essas coisas.', mood: 'happy' },
  ],
  events: [
    {
      id: 'c5s2-wave1',
      on: 'turnStart',
      turn: 3,
      spawns: [wolf(0, 2), wolf(19, 2), hollow(9, 0)],
      dialogue: [{ speakerId: 'runa', side: 'left', text: 'A névoa está descendo! Eles vêm com ela!', mood: 'surprised' }],
    },
    {
      id: 'c5s2-wave2',
      on: 'turnStart',
      turn: 5,
      spawns: [sniper(0, 13), hollow(19, 13), wolf(4, 0), mage(15, 0)],
      dialogue: [{ speakerId: 'hadric', side: 'left', text: 'Pelos dois lados de novo! Segurem os portões!', mood: 'angry' }],
    },
  ],
};
