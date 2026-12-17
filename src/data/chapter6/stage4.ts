import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const hollow = (x: number, y: number, level = 16): UnitPlacement => ({
  classId: 'hollow', weaponId: 'claws', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const herald = (x: number, y: number, level = 11, ai: UnitPlacement['ai'] = 'guard'): UnitPlacement => ({
  classId: 'grey_herald', weaponId: 'eclipse_tome', faction: 'enemy', x, y, level, ai,
});
const wolf = (x: number, y: number, level = 15): UnitPlacement => ({
  classId: 'frost_wolf', weaponId: 'frost_fangs', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const sentinel = (x: number, y: number, level = 14): UnitPlacement => ({
  classId: 'ash_sentinel', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai: 'guard',
});
const sniper = (x: number, y: number, level = 10): UnitPlacement => ({
  classId: 'sniper', weaponId: 'steel_bow', faction: 'enemy', x, y, level, ai: 'guard',
});

/**
 * Cap. 6, Fase 4 — A Travessia da Névoa: do santuário até o Farol da Névoa,
 * pelo pântano no fundo do vale. A névoa é tão densa que só os braseiros
 * velhos da estrada mostram o caminho; o time precisa chegar ao braseiro do
 * portão do Farol.
 */
export const C6_STAGE_4: StageDef = {
  id: 'c6s4',
  chapterId: 'c6',
  order: 4,
  name: 'A Travessia da Névoa',
  timeOfDay: 'night',
  fog: true,
  objective: { kind: 'seize', description: 'Chegue ao braseiro do portão do Farol da Névoa', x: 9, y: 1 },
  map: {
    rows: [
      'hhhhh###LLLL###hhhhh',
      'hhh..#,,,*,,,,#..hhh',
      'hh.....#,,,,#.....hh',
      'h..p...ff,,ff...p..h',
      '..ppp..f....f..ppp..',
      '.pp*p......R....pp..',
      '..p....ff..ff....*..',
      'f....R..........R..f',
      'ff..pp....==....pp.f',
      'f...ppp...==...ppp..',
      '..*.......==.......H',
      'h.....ff..==..ff...h',
      'hh........==......hh',
      'hhhff.....==.....hhh',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 10, y: 12 },
    { characterId: 'mira', faction: 'player', x: 9, y: 12 },
    { characterId: 'hadric', faction: 'player', x: 11, y: 12 },
    { characterId: 'kaira', faction: 'player', x: 8, y: 12 },
    { characterId: 'ilian', faction: 'player', x: 10, y: 13 },
    { characterId: 'wren', faction: 'player', x: 12, y: 12 },
    { characterId: 'lys', faction: 'player', x: 9, y: 13 },
    { characterId: 'brielle', faction: 'player', x: 13, y: 12 },
    { characterId: 'sorrel', faction: 'player', x: 7, y: 12 },
    { characterId: 'iara', faction: 'player', x: 11, y: 13 },
    { characterId: 'runa', faction: 'player', x: 8, y: 13 },
    { characterId: 'vela_guardian', faction: 'player', x: 12, y: 13 },
    hollow(4, 9), hollow(15, 9), hollow(6, 6), hollow(13, 6), hollow(3, 3), hollow(16, 3),
    wolf(1, 7), wolf(18, 7),
    herald(8, 4), herald(11, 4), herald(10, 7, 11, 'aggressive'),
    sentinel(8, 2), sentinel(11, 2),
    sniper(7, 1), sniper(12, 1),
  ],
  caches: [
    { x: 11, y: 5, itemId: 'elixir', text: 'Num marco de pedra caído, um Elixir deixado por um peregrino.' },
    { x: 5, y: 7, weaponId: 'silver_sword', text: 'Entre as ruínas de uma ponte, uma Espada de Prata cravada no barro.' },
    { x: 16, y: 7, itemId: 'potion', text: 'Numa capela sem teto, uma Poção ao pé do altar.' },
    { x: 19, y: 10, armorId: 'plate', text: 'Na última casa antes do pântano, uma Armadura de Placas coberta de musgo.' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Entre o santuário e o Farol da Névoa há um pântano que nenhum mapa desenha. A névoa ali é tão grossa que engole a luz de uma tocha a três passos.' },
    { speakerId: 'vela_guardian', side: 'left', text: 'Os guardiões antigos acenderam braseiros ao longo da estrada. Se ainda queimam, são o caminho.', mood: 'neutral' },
    { speakerId: 'runa', side: 'left', text: 'E fora deles, o pântano. Quem pisa errado, afunda. Quem para, a névoa pega.', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'Então ninguém para. De braseiro em braseiro, até o portão do Farol.', mood: 'angry' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'O braseiro do portão pega fogo, e o pântano inteiro se acende atrás do time, braseiro por braseiro, como um caminho de volta.' },
    { speakerId: 'kaira', side: 'left', text: 'A porta está aberta. Ele está esperando lá em cima, não está?', mood: 'sad' },
    { speakerId: 'wren', side: 'left', text: 'Está. Eu vi a luz fria na janela. Ele quer que a gente suba.', mood: 'neutral' },
  ],
  events: [
    {
      id: 'c6s4-mire',
      on: 'turnStart',
      turn: 2,
      spawns: [hollow(0, 4), hollow(19, 4), hollow(0, 11)],
      dialogue: [{ speakerId: 'vela_guardian', side: 'left', text: 'Eles sobem do pântano! Fiquem perto da luz.', mood: 'surprised' }],
    },
    {
      id: 'c6s4-howl',
      on: 'turnStart',
      turn: 4,
      spawns: [wolf(0, 10), wolf(19, 6), herald(1, 1, 11, 'aggressive'), herald(18, 1, 11, 'aggressive')],
      dialogue: [{ speakerId: 'runa', side: 'left', text: 'Uivos dos dois lados. A névoa sabe que a gente está chegando.', mood: 'angry' }],
    },
  ],
};
