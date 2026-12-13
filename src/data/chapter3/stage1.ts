import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const knight = (x: number, y: number, level = 8): UnitPlacement => ({
  classId: 'dusk_knight', weaponId: 'steel_lance', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const archer = (x: number, y: number, level = 8): UnitPlacement => ({
  classId: 'archer', weaponId: 'steel_bow', faction: 'enemy', x, y, level, ai: 'stationary',
});

/** Cap. 3, Fase 1 — Os Portões da Capital: tomar o Portão do Leste de Ysolde. */
export const C3_STAGE_1: StageDef = {
  id: 'c3s1',
  chapterId: 'c3',
  order: 1,
  name: 'Os Portões da Capital',
  timeOfDay: 'dusk',
  objective: { kind: 'seize', description: 'Aren deve tomar o Portão do Leste (o portão da muralha)', x: 17, y: 7 },
  map: {
    rows: [
      'ff....hh.....f...#,H,,',
      'f..........F.....#,,,,',
      '....ff.........h.#,,H,',
      '..H.......ff.....#,,,,',
      '.....R....hh....f#,,,,',
      '...f.............#,,P,',
      '.................#,,,,',
      '=================G,,,,',
      '...f.......=.....#,,,,',
      '..hh.......=..f..#,P,,',
      '...........=.....#,,,,',
      '.H....ff...F....h#,H,,',
      'f..........ff....#,,,,',
      'ff..h..........ff#,,H,',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 1, y: 7 },
    { characterId: 'mira', faction: 'player', x: 1, y: 6 },
    { characterId: 'hadric', faction: 'player', x: 2, y: 7 },
    { characterId: 'kaira', faction: 'player', x: 2, y: 8 },
    { characterId: 'ilian', faction: 'player', x: 0, y: 7 },
    { characterId: 'wren', faction: 'player', x: 0, y: 6 },
    { characterId: 'lys', faction: 'player', x: 0, y: 8 },
    { characterId: 'corvin', faction: 'player', x: 1, y: 8 },
    { characterId: 'brielle', faction: 'player', x: 2, y: 6 },
    { characterId: 'sorrel', faction: 'player', x: 1, y: 9 },
    { characterId: 'ysolde', faction: 'enemy', x: 17, y: 7, ai: 'stationary', boss: true },
    archer(18, 6), archer(18, 8),
    archer(10, 4, 7),
    { classId: 'ash_sentinel', weaponId: 'iron_axe', faction: 'enemy', x: 16, y: 6, level: 8, ai: 'stationary' },
    { classId: 'ash_sentinel', weaponId: 'iron_axe', faction: 'enemy', x: 16, y: 8, level: 8, ai: 'stationary' },
    knight(12, 2), knight(12, 11),
    { classId: 'dusk_monk', weaponId: 'ash_rosary', faction: 'enemy', x: 15, y: 10, level: 8, ai: 'guard' },
    { classId: 'bandit', weaponId: 'steel_axe', faction: 'enemy', x: 7, y: 1, level: 8, ai: 'aggressive' },
    { classId: 'bandit', weaponId: 'steel_axe', faction: 'enemy', x: 7, y: 12, level: 8, ai: 'aggressive' },
  ],
  caches: [
    { x: 2, y: 3, itemId: 'elixir', text: 'Uma família de refugiados guardava um Elixir para "quem viesse abrir o portão".' },
    { x: 11, y: 1, weaponId: 'silver_lance', text: 'No posto avançado da guarda, uma Lança de Prata esquecida no armeiro!' },
    { x: 5, y: 4, armorId: 'chainmail' },
    { x: 11, y: 11, weaponId: 'steel_sword' },
    { x: 1, y: 11, itemId: 'potion' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'A Capital de Solmarch se ergue sobre sete colinas. Do alto da cidadela, nenhuma luz: só a fumaça cinzenta da Ordem.' },
    { speakerId: 'ysolde', side: 'right', text: 'O Portão do Leste está fechado por ordem do Grão-Hierofante. Deem meia-volta, ou fiquem aqui para sempre.', mood: 'angry' },
    { speakerId: 'hadric', side: 'left', text: 'Ysolde Grael. Você treinava os cadetes no pátio da cidadela. Eu vi você jurar a bandeira do sol.', mood: 'sad' },
    { speakerId: 'ysolde', side: 'right', text: 'E vi a bandeira queimar, velho. A cidade precisava de ordem. A Ordem trouxe.' },
    { speakerId: 'brielle', side: 'left', text: 'Arqueiros no alto da muralha e nas colinas. Eu vou pelos flancos com quem for rápido.', mood: 'angry' },
    { speakerId: 'aren', side: 'left', text: 'Então a gente abre o portão. Pelos Faróis, e por quem está preso lá dentro.', mood: 'angry' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'O Portão do Leste range e se abre. Do outro lado, ruas estreitas e janelas fechadas.' },
    { speakerId: 'mira', side: 'left', text: 'Que cheiro é esse? Fumaça... e não é de lareira.', mood: 'surprised' },
    { speakerId: 'sorrel', side: 'right', text: 'Vem do Mercado do Sol. Se o mercado está queimando, a cidade inteira está com fome.', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'Vamos. Rápido.', mood: 'angry' },
  ],
  events: [
    {
      id: 'c3s1-reinforcements',
      on: 'turnStart',
      turn: 4,
      spawns: [knight(14, 0), knight(14, 13)],
      dialogue: [{ speakerId: 'ysolde', side: 'right', text: 'Cavaleiros! Pelas colinas! Não deixem o bastardo chegar ao meu portão!', mood: 'angry' }],
    },
    {
      id: 'c3s1-ysolde',
      on: 'unitDefeated',
      unitId: 'ysolde',
      spawns: [],
      dialogue: [
        { speakerId: 'ysolde', side: 'right', text: 'Eu só... queria que a cidade parasse de sangrar... Talvez vocês consigam.', mood: 'sad' },
        { speakerId: 'narrator', side: 'left', text: 'O Portão do Leste está livre. Aren só precisa tomá-lo.' },
      ],
    },
  ],
};
