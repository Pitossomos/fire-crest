import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const hollow = (x: number, y: number, level = 16): UnitPlacement => ({
  classId: 'hollow', weaponId: 'claws', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const herald = (x: number, y: number, level = 10): UnitPlacement => ({
  classId: 'grey_herald', weaponId: 'eclipse_tome', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const wolf = (x: number, y: number, level = 15): UnitPlacement => ({
  classId: 'frost_wolf', weaponId: 'frost_fangs', faction: 'enemy', x, y, level, ai: 'aggressive',
});

/**
 * Cap. 6, Fase 2 — A Aldeia dos Esvaídos: os moradores viraram Esvaídos, e o
 * Corvin, Arauto do Cinzento, comanda o cerco. O time resiste até a luz do
 * braseiro chegar pela estrada.
 */
export const C6_STAGE_2: StageDef = {
  id: 'c6s2',
  chapterId: 'c6',
  order: 2,
  name: 'A Aldeia dos Esvaídos',
  timeOfDay: 'night',
  fog: true,
  objective: { kind: 'survive', description: 'Resista na aldeia por 7 turnos, até a luz do braseiro chegar', turns: 7 },
  map: {
    rows: [
      'hhh..ff....ff...hhhh',
      'hh....f..........hhh',
      'h...H.....*...H...hh',
      '.......,,,,,,.......',
      '..H...,,,,,,,,...H..',
      '......,,,F,,,,......',
      '..*...,,,,,,,,...*..',
      '......,,,,,,,,......',
      '..H....,,,,,,....H..',
      '....................',
      'h...H.....*...H....h',
      'hh.......==.......hh',
      'hhh......==......hhh',
      'hhhhff...==...ffhhhh',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 9, y: 5 },
    { characterId: 'mira', faction: 'player', x: 8, y: 4 },
    { characterId: 'hadric', faction: 'player', x: 10, y: 4 },
    { characterId: 'kaira', faction: 'player', x: 8, y: 6 },
    { characterId: 'ilian', faction: 'player', x: 10, y: 5 },
    { characterId: 'wren', faction: 'player', x: 11, y: 6 },
    { characterId: 'lys', faction: 'player', x: 9, y: 6 },
    { characterId: 'brielle', faction: 'player', x: 11, y: 4 },
    { characterId: 'sorrel', faction: 'player', x: 7, y: 4 },
    { characterId: 'iara', faction: 'player', x: 10, y: 6 },
    { characterId: 'runa', faction: 'player', x: 9, y: 4 },
    { characterId: 'corvin', faction: 'enemy', weaponId: 'cold_flame', x: 10, y: 0, ai: 'aggressive' },
    hollow(1, 4), hollow(18, 4), hollow(1, 8), hollow(18, 8), hollow(4, 1), hollow(15, 1), hollow(4, 11), hollow(15, 11),
    herald(2, 6), herald(17, 6),
    wolf(0, 3), wolf(19, 9),
  ],
  caches: [
    { x: 4, y: 2, itemId: 'potion', text: 'Na casa, uma Poção ao lado de uma cama ainda feita.' },
    { x: 14, y: 2, itemId: 'elixir', text: 'Debaixo do assoalho, um Elixir escondido por alguém que pretendia voltar.' },
    { x: 2, y: 8, armorId: 'plate', text: 'Na casa do ferreiro, uma Armadura de Placas que nunca foi entregue.' },
    { x: 17, y: 8, weaponId: 'silver_lance', text: 'Atrás da lareira, uma Lança de Prata enrolada num pano.' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'A aldeia no meio do vale parece dormir. As portas estão abertas, as mesas postas. Mas ninguém respira.' },
    { speakerId: 'kaira', side: 'left', text: 'Eles estão aqui. Os moradores. De pé, no escuro, olhando pra nada.', mood: 'sad' },
    { speakerId: 'corvin', side: 'right', text: 'Vocês vieram. Eu pedi para não virem.', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'Corvin! Desce daí. A gente acendeu o braseiro: a luz vem pela estrada, é só esperar!', mood: 'surprised' },
    { speakerId: 'corvin', side: 'right', text: 'Então esperem. Só que a aldeia inteira vai esperar com vocês.', mood: 'neutral' },
  ],
  // No Clássico, com o Corvin caído no Farol da Geada, é o corpo dele que comanda o cerco.
  preDialogueFallen: [
    { speakerId: 'narrator', side: 'left', text: 'A aldeia no meio do vale parece dormir. As portas estão abertas, as mesas postas. Mas ninguém respira.' },
    { speakerId: 'kaira', side: 'left', text: 'Eles estão aqui. Os moradores. De pé, no escuro, olhando pra nada.', mood: 'sad' },
    { speakerId: 'narrator', side: 'left', text: 'No alto da estrada, uma figura de capa conhecida ergue um tomo que brilha frio. Não diz nada. O Cinzento fala pela boca de ninguém.' },
    { speakerId: 'wren', side: 'left', text: 'É... o Corvin. O corpo dele. O Cinzento levantou ele, como fez com a Vela.', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'Não é mais ele. Segurem a praça: a luz do braseiro vem pela estrada.', mood: 'angry' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'A luz do grande braseiro chega pela estrada, uma onda dourada sobre a névoa. Os Esvaídos recuam, e alguns moradores caem de joelhos, piscando, como quem acorda.' },
    { speakerId: 'lys', side: 'left', text: 'A luz devolve as pessoas. Devagar, mas devolve.', mood: 'happy' },
    { speakerId: 'wren', side: 'left', text: 'O Corvin sumiu de novo. Mas ele não atirou em mim quando podia. Eu vi.', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'Próximo passo: o santuário. Se a Vela ainda está lá, a gente vai buscar.', mood: 'neutral' },
  ],
  events: [
    {
      id: 'c6s2-siege',
      on: 'turnStart',
      turn: 3,
      spawns: [hollow(0, 0), hollow(19, 0), hollow(0, 12), herald(19, 12)],
      dialogue: [{ speakerId: 'corvin', side: 'right', text: 'Mais deles. A névoa não acaba nunca, Aren. É por isso que o frio tem que acabar.', mood: 'sad' }],
    },
    {
      id: 'c6s2-wave',
      on: 'turnStart',
      turn: 5,
      spawns: [hollow(9, 13), hollow(10, 13), wolf(0, 9), wolf(19, 3)],
      dialogue: [{ speakerId: 'runa', side: 'left', text: 'Mais lobos de olho cinza! Segurem a praça, a luz está quase aqui!', mood: 'angry' }],
    },
    {
      id: 'c6s2-corvin-falls',
      on: 'unitDefeated',
      unitId: 'corvin',
      spawns: [],
      dialogue: [
        { speakerId: 'corvin', side: 'right', text: 'Ainda... não. A brasa não deixa eu cair.', mood: 'sad' },
        { speakerId: 'narrator', side: 'left', text: 'A névoa engole o Corvin antes que ele toque o chão. Quando ela se abre de novo, ele não está mais ali.' },
      ],
    },
  ],
};
