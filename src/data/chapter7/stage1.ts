import type { StageDef } from '../types';
import { DEFAULT_LEGEND } from '../terrain';
import { berserker, blademaster, herald, hollow, sentinel, sniper, wolf } from './units';

/**
 * Cap. 7, Fase 1 — A Planície de Cinzas: além do Vale Cinzento, o chão é
 * cinza até o horizonte. É aqui que a Chuva de Brasas começou. A névoa ainda
 * cobre a planície, e só as brasas velhas no chão dão luz.
 */
export const C7_STAGE_1: StageDef = {
  id: 'c7s1',
  chapterId: 'c7',
  order: 1,
  name: 'A Planície de Cinzas',
  timeOfDay: 'dusk',
  fog: true,
  objective: { kind: 'rout', description: 'Derrote os servos do Cinzento na planície' },
  map: {
    rows: [
      'hhh::....hh....::hhh',
      'h::...R.......R..::h',
      ':....*.....::....*.:',
      '..::.....hh.....::..',
      '.....ff........ff...',
      '==......::..R.......',
      '.===.......*........',
      '....===.....::......',
      '.......===......ff..',
      '..ff.....::.........',
      '.....*.......hh..*..',
      'h::......R.......::h',
      'hh::.............:hh',
      'hhhh::........::hhhh',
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
    { characterId: 'vela_guardian', faction: 'player', x: 2, y: 7 },
    hollow(6, 2), hollow(7, 10), hollow(10, 4), hollow(10, 9), hollow(14, 2), hollow(14, 11),
    herald(12, 3), herald(12, 9), herald(16, 6, 13),
    sentinel(15, 5), sentinel(15, 7),
    wolf(17, 1), wolf(17, 12),
    berserker(13, 6), blademaster(8, 7),
    sniper(11, 1),
  ],
  caches: [
    { x: 6, y: 1, itemId: 'elixir', text: 'Sob as pedras de um marco, um Elixir que a cinza não alcançou.' },
    { x: 14, y: 1, weaponId: 'silver_axe', text: 'Entre as ruínas, um Machado de Prata ainda sem ferrugem.' },
    { x: 12, y: 5, itemId: 'potion', text: 'Num altar partido, uma Poção deixada por um peregrino.' },
    { x: 9, y: 11, armorId: 'chainmail', text: 'Numa casa sem teto, uma Cota de Malha coberta de cinza.' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Além do Vale Cinzento, o mundo acaba numa planície de cinzas. Nada cresce. No horizonte, uma torre tão alta que some no céu: o Farol do Sol.' },
    { speakerId: 'ilian', side: 'left', text: 'Foi daqui que a Chuva de Brasas caiu. Cada pedra preta no chão foi um pedaço do sol.', mood: 'sad' },
    { speakerId: 'runa', side: 'left', text: 'Pegadas. De muita gente, todas indo pra torre. E nenhuma voltando.', mood: 'surprised' },
    { speakerId: 'aren', side: 'left', text: 'Então a gente vai ser os primeiros a voltar. Juntos, de brasa em brasa.', mood: 'neutral' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Os últimos Esvaídos da planície se desfazem em cinza. Ao longe, a torre pisca, uma luz fraca e lenta, como um coração cansado.' },
    { speakerId: 'lys', side: 'left', text: 'O Farol do Sol ainda está vivo. Por pouco.', mood: 'sad' },
    { speakerId: 'wren', side: 'left', text: 'E tem alguém na janela mais alta. Uma luz fria, azul. Eu conheço aquela luz.', mood: 'surprised' },
  ],
  events: [
    {
      id: 'c7s1-ash',
      on: 'turnStart',
      turn: 3,
      spawns: [hollow(19, 3), hollow(19, 9), herald(19, 6, 12, 'aggressive')],
      dialogue: [{ speakerId: 'vela_guardian', side: 'left', text: 'A cinza se levanta! Eles nascem do chão aqui.', mood: 'surprised' }],
    },
  ],
};
