import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const hollow = (x: number, y: number, level = 16): UnitPlacement => ({
  classId: 'hollow', weaponId: 'claws', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const herald = (x: number, y: number, level = 9, ai: UnitPlacement['ai'] = 'guard'): UnitPlacement => ({
  classId: 'grey_herald', weaponId: 'eclipse_tome', faction: 'enemy', x, y, level, ai,
});
const sentinel = (x: number, y: number, level = 14): UnitPlacement => ({
  classId: 'ash_sentinel', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai: 'guard',
});
const sniper = (x: number, y: number, level = 9): UnitPlacement => ({
  classId: 'sniper', weaponId: 'steel_bow', faction: 'enemy', x, y, level, ai: 'guard',
});

/**
 * Cap. 6, Fase 1 — A Entrada do Vale: dentro do Cinzento, a névoa é tudo. O
 * grande braseiro no fundo do vale é a única luz; tomá-lo abre o caminho.
 */
export const C6_STAGE_1: StageDef = {
  id: 'c6s1',
  chapterId: 'c6',
  order: 1,
  name: 'A Entrada do Vale',
  timeOfDay: 'dusk',
  fog: true,
  objective: { kind: 'seize', description: 'Acenda o grande braseiro no fundo do vale', x: 17, y: 6 },
  map: {
    rows: [
      'hhhhffhhh##hhhhhhhhh',
      'hh....f..##...R..hhh',
      'h..*.....h....ff..hh',
      '....ff...h..*.....#h',
      '.......ff....P....#h',
      '==...........,,,..#h',
      '.===....R...,,,,,*,G',
      '....===......,,,..#h',
      '.......===...P....#h',
      'f..*.....h..*.....#h',
      'ff.......h....ff..hh',
      'hf...ff..##...H..hhh',
      'hhf.....h##......hhh',
      'hhhhffhhh##hhhhhhhhh',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 1, y: 6 },
    { characterId: 'mira', faction: 'player', x: 0, y: 5 },
    { characterId: 'hadric', faction: 'player', x: 2, y: 6 },
    { characterId: 'kaira', faction: 'player', x: 1, y: 7 },
    { characterId: 'ilian', faction: 'player', x: 0, y: 7 },
    { characterId: 'wren', faction: 'player', x: 0, y: 4 },
    { characterId: 'lys', faction: 'player', x: 0, y: 6 },
    { characterId: 'brielle', faction: 'player', x: 2, y: 5 },
    { characterId: 'sorrel', faction: 'player', x: 1, y: 4 },
    { characterId: 'iara', faction: 'player', x: 1, y: 8 },
    { characterId: 'runa', faction: 'player', x: 0, y: 8 },
    { characterId: 'vela_guardian', faction: 'player', x: 2, y: 8 },
    hollow(6, 2), hollow(7, 10), hollow(10, 5), hollow(10, 8), hollow(14, 2), hollow(14, 10),
    herald(12, 3), herald(12, 9), herald(16, 6, 11),
    sentinel(15, 5), sentinel(15, 7),
    sniper(13, 4), sniper(13, 8),
  ],
  caches: [
    { x: 8, y: 6, itemId: 'elixir', text: 'Entre as pedras de um marco antigo, um Elixir que a névoa não achou.' },
    { x: 14, y: 1, weaponId: 'dawn_tome', text: 'Na ruína de uma capela, um Tomo da Alvorada ainda morno.' },
    { x: 14, y: 11, armorId: 'chainmail', text: 'Na casa abandonada, uma Cota de Malha pendurada atrás da porta.' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Além do Farol da Geada, a montanha desce para um vale onde o sol não entra. O Vale Cinzento: a névoa aqui não é tempo ruim. É o chão, o ar e o céu.' },
    { speakerId: 'runa', side: 'left', text: 'Nem os lobos entram aqui. A trilha some depois daquelas pedras.', mood: 'sad' },
    { speakerId: 'ilian', side: 'left', text: 'Lá no fundo, uma luz. Um braseiro enorme, ainda aceso. Alguém o mantém assim.', mood: 'surprised' },
    { speakerId: 'aren', side: 'left', text: 'Se é luz, é nossa. Juntos, e devagar: o que a gente não vê pode estar a dois passos.', mood: 'neutral' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Aren toca o braseiro com a Crista, e o fogo sobe, alto e dourado. Por um instante, a névoa recua e mostra o vale inteiro: uma aldeia, um santuário e, longe, uma torre apagada.' },
    { speakerId: 'wren', side: 'left', text: 'Aquele santuário... eu conheço aquele telhado. É da Vela. Da minha mestra.', mood: 'surprised' },
    { speakerId: 'lys', side: 'left', text: 'E a torre é o Farol da Névoa. O Corvin foi pra lá. Eu sinto a brasa dele daqui.', mood: 'sad' },
  ],
  events: [
    {
      id: 'c6s1-whisper',
      on: 'turnStart',
      turn: 2,
      spawns: [hollow(9, 0), hollow(9, 13)],
      dialogue: [{ speakerId: 'lys', side: 'left', text: 'Ouviram? Sussurros. A névoa conta onde a gente está pra eles.', mood: 'surprised' }],
    },
    {
      id: 'c6s1-heralds',
      on: 'turnStart',
      turn: 4,
      spawns: [herald(19, 1, 10, 'aggressive'), herald(19, 12, 10, 'aggressive')],
      dialogue: [{ speakerId: 'ilian', side: 'left', text: 'Magos de cinza, pelos dois lados! Rezam para a névoa, e ela responde.', mood: 'angry' }],
    },
  ],
};
