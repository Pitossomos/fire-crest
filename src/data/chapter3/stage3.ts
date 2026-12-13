import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const hollow = (x: number, y: number, level = 9, ai: UnitPlacement['ai'] = 'aggressive'): UnitPlacement => ({
  classId: 'hollow', weaponId: 'claws', faction: 'enemy', x, y, level, ai,
});
const sentinel = (x: number, y: number, level = 9): UnitPlacement => ({
  classId: 'ash_sentinel', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai: 'stationary',
});

/** Cap. 3, Fase 3 — Os Aquedutos: chegar à grande comporta e devolver a água à cidade. */
export const C3_STAGE_3: StageDef = {
  id: 'c3s3',
  chapterId: 'c3',
  order: 3,
  name: 'Os Aquedutos',
  timeOfDay: 'night',
  objective: { kind: 'seize', description: 'Aren deve chegar à grande comporta (nordeste)', x: 19, y: 2 },
  map: {
    rows: [
      '######################',
      '#,,,,P,,~~,,,P,,~~,,,#',
      '#,,,,,,,bb,,,,,,bb,F,#',
      '#,P,,,,,~~,,P,,,~~,,,#',
      '#~~~bb~~~~,,,,,,~~P,,#',
      '#,,,,,,,~~,,~~bb~~,,,#',
      ',,,P,,,,bb,,~~,,,,,,,#',
      ',,,,,,,,~~,,~~,,P,,,,#',
      ',,,P,,,,bb,,bb,,,,~~~#',
      '#,,,,,,,~~,,~~,,,,bb,#',
      '#~~bb~~~~~,,~~~~bb~~,#',
      '#,,,,,P,,,,,,,P,,,,,,#',
      '#,R,,,,,,,,P,,,,,,,R,#',
      '######################',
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
    { characterId: 'oswin', faction: 'enemy', x: 18, y: 2, ai: 'guard', boss: true },
    sentinel(15, 5), sentinel(17, 9),
    hollow(10, 2), hollow(11, 6), hollow(10, 11), hollow(15, 11),
    hollow(14, 1, 10, 'guard'), hollow(20, 6, 10, 'guard'),
    { classId: 'dusk_monk', weaponId: 'sleep_psalm', faction: 'enemy', x: 13, y: 3, level: 9, ai: 'guard' },
    { classId: 'archer', weaponId: 'steel_bow', faction: 'enemy', x: 16, y: 7, level: 9, ai: 'stationary' },
  ],
  caches: [
    { x: 19, y: 2, armorId: 'plate', text: 'Na casa de máquinas da comporta, a armadura de serviço de Mestre Oswin, ainda inteira.' },
    { x: 2, y: 12, weaponId: 'silver_sword', text: 'Entre os destroços de um posto da guarda real, uma Espada de Prata enferrujada só por fora.' },
    { x: 19, y: 12, itemId: 'elixir' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Sob a Capital, os aquedutos correm em canais de pedra. A água que devia encher as fontes do povo desce, escura, para as cisternas da cidadela.' },
    { speakerId: 'corvin', side: 'left', text: 'A grande comporta fica no nordeste. Se a abrirmos, a água volta para as fontes de cima.', mood: 'happy' },
    { speakerId: 'wren', side: 'left', text: 'Tem alguém lá. Não respira. Mas se mexe.', mood: 'surprised' },
    { speakerId: 'oswin', side: 'right', text: 'A... comporta... fechada. Ordem... do... Hierofante. Fechada. Fechada.', mood: 'sad' },
    { speakerId: 'ilian', side: 'left', text: 'Um Esvaído que ainda repete a última ordem que recebeu. Minha luz pode libertá-lo. Mas não vai ser gentil.', mood: 'sad' },
    { speakerId: 'hadric', side: 'right', text: 'As pontes são estreitas. Não deixem ninguém ilhado do outro lado dos canais.' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Aren gira a roda da comporta. As águas rugem e sobem pelos canais, e lá em cima as fontes da Capital voltam a correr.' },
    { speakerId: 'lys', side: 'left', text: 'Ouço sinos. Os sinos da Torre estão tocando...', mood: 'surprised' },
    { speakerId: 'brielle', side: 'right', text: 'Não é festa. É alarme. A Ordem sabe que estamos aqui.', mood: 'angry' },
    { speakerId: 'aren', side: 'left', text: 'Então vamos até os sinos. Se eles sabem que estamos aqui, que saibam também que não vamos embora.', mood: 'angry' },
  ],
  events: [
    {
      id: 'c3s3-hollows',
      on: 'turnStart',
      turn: 3,
      spawns: [hollow(9, 12, 9), hollow(9, 1, 9)],
      dialogue: [{ speakerId: 'wren', side: 'left', text: 'Mais deles subindo pelos canais! Fiquem juntos!', mood: 'angry' }],
    },
    {
      id: 'c3s3-oswin',
      on: 'unitDefeated',
      unitId: 'oswin',
      spawns: [],
      dialogue: [
        { speakerId: 'oswin', side: 'right', text: 'A água... corre de novo...? Que bom. Que... bom.', mood: 'happy' },
        { speakerId: 'narrator', side: 'left', text: 'O caminho até a comporta está livre.' },
      ],
    },
  ],
};
