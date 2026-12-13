import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const monk = (x: number, y: number, level = 9, ai: UnitPlacement['ai'] = 'guard'): UnitPlacement => ({
  classId: 'dusk_monk', weaponId: 'sleep_psalm', faction: 'enemy', x, y, level, ai,
});
const sentinel = (x: number, y: number, level = 9): UnitPlacement => ({
  classId: 'ash_sentinel', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai: 'stationary',
});

/** Cap. 3, Fase 4 — A Torre dos Sinos: subir os três andares e calar Madre Cassia. */
export const C3_STAGE_4: StageDef = {
  id: 'c3s4',
  chapterId: 'c3',
  order: 4,
  name: 'A Torre dos Sinos',
  timeOfDay: 'dawn',
  objective: { kind: 'boss', description: 'Derrote Madre Cassia no alto da torre', targetId: 'cassia' },
  map: {
    rows: [
      '##################',
      '#,,,,,,,FF,,,,,,,#',
      '#,P,,,,,,,,,,,,P,#',
      '#,,,,,,,,,,,,,,,,#',
      '####,########,####',
      '#,,,,,,,,,,,,,,,,#',
      '#,,P,,,,RR,,,,P,,#',
      '#,,,,,,,,,,,,,,,,#',
      '#######,,,,#######',
      '#,,,,,,,,,,,,,,,,#',
      '#,P,,,,P,,P,,,,P,#',
      '#,,,H,,,,,,,,H,,,#',
      '#,,,,,,,,,,,,,,,,#',
      '###,,,######,,,###',
      '..,,,,,,,,,,,,,,..',
      '..==============..',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 8, y: 14 },
    { characterId: 'mira', faction: 'player', x: 7, y: 14 },
    { characterId: 'hadric', faction: 'player', x: 9, y: 14 },
    { characterId: 'kaira', faction: 'player', x: 10, y: 14 },
    { characterId: 'ilian', faction: 'player', x: 8, y: 15 },
    { characterId: 'wren', faction: 'player', x: 7, y: 15 },
    { characterId: 'lys', faction: 'player', x: 9, y: 15 },
    { characterId: 'corvin', faction: 'player', x: 10, y: 15 },
    { characterId: 'brielle', faction: 'player', x: 6, y: 14 },
    { characterId: 'sorrel', faction: 'player', x: 11, y: 14 },
    { characterId: 'cassia', faction: 'enemy', x: 8, y: 1, ai: 'stationary', boss: true },
    monk(7, 1, 9, 'stationary'), monk(10, 1, 9, 'stationary'),
    sentinel(4, 4), sentinel(13, 4),
    { classId: 'archer', weaponId: 'steel_bow', faction: 'enemy', x: 2, y: 2, level: 9, ai: 'stationary' },
    { classId: 'archer', weaponId: 'steel_bow', faction: 'enemy', x: 15, y: 2, level: 9, ai: 'stationary' },
    monk(8, 6), monk(9, 6),
    { classId: 'dusk_knight', weaponId: 'steel_lance', faction: 'enemy', x: 3, y: 9, level: 9, ai: 'aggressive' },
    { classId: 'dusk_knight', weaponId: 'steel_lance', faction: 'enemy', x: 14, y: 9, level: 9, ai: 'aggressive' },
    { classId: 'bandit', weaponId: 'steel_axe', faction: 'enemy', x: 8, y: 10, level: 9, ai: 'aggressive' },
  ],
  caches: [
    { x: 4, y: 11, weaponId: 'sun_staff', text: 'No quarto do velho sineiro, um Cajado do Sol escondido sob o colchão.' },
    { x: 13, y: 11, itemId: 'elixir' },
    { x: 8, y: 6, armorId: 'dusk_mantle' },
    { x: 9, y: 6, weaponId: 'silver_axe', text: 'Entre as cordas dos sinos, um Machado de Prata da antiga guarda da torre!' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'A Torre dos Sinos domina a Capital. A cada badalada, as janelas se fecham e a cidade inteira abaixa a cabeça.' },
    { speakerId: 'cassia', side: 'right', text: 'Ouçam os sinos, filhos da brasa. Eles cantam a sua canção de ninar.', mood: 'happy' },
    { speakerId: 'brielle', side: 'left', text: 'São três andares. As portas de cima são estreitas, e os arqueiros cobrem as escadas.' },
    { speakerId: 'lys', side: 'left', text: 'Madre Cassia. No convento, diziam que a voz dela fazia até os pássaros dormirem.', mood: 'sad' },
    { speakerId: 'kaira', side: 'left', text: 'Então vamos acordar a torre inteira.', mood: 'angry' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Os sinos se calam. Do alto da torre, Aren vê a Catedral Solar, e nela uma luz vermelha que pulsa como um coração.' },
    { speakerId: 'corvin', side: 'left', text: 'Aquela luz... são as brasas. Ele já começou a fundi-las.', mood: 'surprised' },
    { speakerId: 'hadric', side: 'right', text: 'Então não há mais tempo para acampar. Se o Hierofante terminar, não sobra sol para ninguém.', mood: 'angry' },
    { speakerId: 'aren', side: 'left', text: 'Para a Catedral. Agora.', mood: 'angry' },
  ],
  events: [
    {
      id: 'c3s4-bells',
      on: 'turnStart',
      turn: 3,
      spawns: [monk(4, 12, 9, 'aggressive'), monk(13, 12, 9, 'aggressive')],
      dialogue: [{ speakerId: 'cassia', side: 'right', text: 'Badalem! Que os fiéis subam as escadas e embalem esses intrusos!', mood: 'angry' }],
    },
    {
      id: 'c3s4-cassia',
      on: 'unitDefeated',
      unitId: 'cassia',
      spawns: [],
      dialogue: [
        { speakerId: 'cassia', side: 'right', text: 'O silêncio... é tão alto... Eu nunca tinha ouvido a cidade acordada.', mood: 'surprised' },
      ],
    },
  ],
};
