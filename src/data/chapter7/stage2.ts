import type { StageDef } from '../types';
import { DEFAULT_LEGEND } from '../terrain';
import { berserker, blademaster, herald, hollow, wolf } from './units';

/**
 * Cap. 7, Fase 2 — O Campo das Brasas Caídas: as brasas da Chuva ainda
 * queimam no chão. Lys e Ilian leem as brasas para achar a entrada do Farol;
 * o time segura o círculo de pedras até elas terminarem.
 */
export const C7_STAGE_2: StageDef = {
  id: 'c7s2',
  chapterId: 'c7',
  order: 2,
  name: 'O Campo das Brasas Caídas',
  timeOfDay: 'dawn',
  objective: { kind: 'survive', description: 'Segure o círculo de pedras por 6 turnos, enquanto as brasas são lidas', turns: 6 },
  map: {
    rows: [
      'hhh..*....hh..*..hhh',
      'h......::....::....h',
      '..*..R...........*..',
      '.......,,,,,,.......',
      '..::..,,,,,,,,..::..',
      '......,,,F,,,,......',
      '.*....,,,,,,,,....*.',
      '......,,,,,,,,......',
      '..::...,,,,,,...::..',
      '.................R..',
      '..*....::....::..*..',
      'h.....R...........hh',
      'hh......*.........hh',
      'hhhh....hhhh....hhhh',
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
    { characterId: 'vela_guardian', faction: 'player', x: 8, y: 5 },
    hollow(1, 4), hollow(18, 4), hollow(1, 8), hollow(18, 8), hollow(4, 1), hollow(15, 1), hollow(4, 12), hollow(15, 12),
    herald(3, 6, 12, 'aggressive'), herald(16, 6, 12, 'aggressive'),
    wolf(0, 3), wolf(19, 9),
    berserker(5, 10), berserker(14, 10),
  ],
  caches: [
    { x: 5, y: 2, itemId: 'elixir', text: 'Entre as pedras, um Elixir que alguém escondeu antes da Chuva.' },
    { x: 17, y: 9, weaponId: 'silver_lance', text: 'Fincada numa ruína, uma Lança de Prata apontando para a torre.' },
    { x: 6, y: 11, armorId: 'plate', text: 'Numa capela caída, uma Armadura de Placas ainda morna.' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'No meio da planície, um campo inteiro de brasas caídas: pedras negras que ainda brilham por dentro, em volta de um círculo de pedras antigo.' },
    { speakerId: 'lys', side: 'left', text: 'As brasas falam. Baixinho. Se eu e o Ilian lermos todas, elas mostram a porta do Farol.', mood: 'surprised' },
    { speakerId: 'ilian', side: 'left', text: 'Mas leva tempo. E a cinza não vai deixar a gente ler em paz.', mood: 'neutral' },
    { speakerId: 'aren', side: 'left', text: 'Então ninguém sai do círculo. A gente segura, vocês leem.', mood: 'angry' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'A última brasa se apaga devagar, e um fio de luz corre pelo chão até a torre: um caminho, direto ao portão.' },
    { speakerId: 'ilian', side: 'left', text: 'O portão do Farol do Sol. Ele está guardado.', mood: 'neutral' },
    { speakerId: 'lys', side: 'left', text: 'Por quem eu tinha medo que fosse. As brasas disseram o nome dele.', mood: 'sad' },
    { speakerId: 'kaira', side: 'left', text: 'Corvin.', mood: 'sad' },
  ],
  events: [
    {
      id: 'c7s2-rise',
      on: 'turnStart',
      turn: 2,
      spawns: [hollow(3, 0), hollow(16, 0), herald(0, 9, 12, 'aggressive')],
      dialogue: [{ speakerId: 'ilian', side: 'left', text: 'Eles sentem a leitura. Segurem as bordas do círculo!', mood: 'surprised' }],
    },
    {
      id: 'c7s2-wave',
      on: 'turnStart',
      turn: 4,
      spawns: [wolf(0, 2), wolf(19, 2), hollow(5, 13), hollow(14, 13), blademaster(19, 6)],
      dialogue: [{ speakerId: 'runa', side: 'left', text: 'Lobos dos dois lados, e um espadachim! Mais dois turnos, gente!', mood: 'angry' }],
    },
  ],
};
