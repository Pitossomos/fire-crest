import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const corsair = (x: number, y: number, level = 11, ai: UnitPlacement['ai'] = 'aggressive'): UnitPlacement => ({
  classId: 'corsair', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai,
});
const archer = (x: number, y: number, level = 11): UnitPlacement => ({
  classId: 'archer', weaponId: 'steel_bow', faction: 'enemy', x, y, level, ai: 'guard',
});

/** Cap. 4, Fase 1 — A Estrada do Sal: emboscada corsária nas salinas; Iara entra no time. */
export const C4_STAGE_1: StageDef = {
  id: 'c4s1',
  chapterId: 'c4',
  order: 1,
  name: 'A Estrada do Sal',
  timeOfDay: 'day',
  objective: { kind: 'rout', description: 'Derrote todos os corsários' },
  map: {
    rows: [
      '~~~~~~~~~~~~~~~~~~~~',
      '~~~::~~~~~~~~:::~~~~',
      ':::::..:::::.:::::::',
      '...h..::..H..::.f.::',
      '..===========...::..',
      '.H=...:::...=..::...',
      '..=..::h::..=====...',
      '..=...:::...:...=...',
      '==....h.....::..=.H.',
      '..=..::....:::..====',
      '..=.f..::.H..:......',
      '..=..f..:::...h..:..',
      '..=.....::....::..H.',
      '..=......:..........',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 1, y: 9 },
    { characterId: 'mira', faction: 'player', x: 0, y: 9 },
    { characterId: 'hadric', faction: 'player', x: 3, y: 9 },
    { characterId: 'kaira', faction: 'player', x: 3, y: 10 },
    { characterId: 'ilian', faction: 'player', x: 1, y: 11 },
    { characterId: 'wren', faction: 'player', x: 0, y: 10 },
    { characterId: 'lys', faction: 'player', x: 0, y: 11 },
    { characterId: 'corvin', faction: 'player', x: 1, y: 10 },
    { characterId: 'brielle', faction: 'player', x: 3, y: 11 },
    { characterId: 'sorrel', faction: 'player', x: 1, y: 12 },
    { characterId: 'iara', faction: 'player', x: 14, y: 11, joins: true },
    corsair(9, 7), corsair(11, 12), corsair(17, 11), corsair(16, 7), corsair(6, 10),
    corsair(8, 2, 10, 'guard'), corsair(14, 3, 11, 'guard'),
    archer(7, 6), archer(13, 7),
    { classId: 'dusk_knight', weaponId: 'steel_lance', faction: 'enemy', x: 18, y: 5, level: 10, ai: 'aggressive' },
    { classId: 'corsair', weaponId: 'silver_axe', name: 'Contramestre Corsário', faction: 'enemy', x: 17, y: 3, level: 12, ai: 'guard' },
  ],
  caches: [
    { x: 10, y: 3, weaponId: 'silver_lance', text: 'Na casa do guarda das salinas, uma Lança de Prata enrolada em rede de pesca.' },
    { x: 1, y: 5, itemId: 'potion' },
    { x: 10, y: 10, itemId: 'elixir', text: 'Um salineiro escondeu um Elixir no meio dos sacos de sal grosso.' },
    { x: 18, y: 12, armorId: 'runic_mantle' },
    { x: 18, y: 8, itemId: 'potion' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'A oeste da Capital, a estrada desce até o mar. As salinas de Salgema brilham ao sol, brancas como neve, e o vento traz cheiro de alga e piche.' },
    { speakerId: 'corvin', side: 'left', text: 'Segundo o tratado da Chuva de Brasas, o quarto Farol fica aqui: o Farol das Marés, numa ilha diante do porto.' },
    { speakerId: 'wren', side: 'left', text: 'Gente nas dunas. Muita gente. E não são pescadores.', mood: 'angry' },
    { speakerId: 'iara', side: 'right', text: 'Ei, vocês da estrada! Se vieram pela Ordem, voltem. Se vieram contra ela... abaixem a cabeça!', mood: 'angry' },
    { speakerId: 'aren', side: 'left', text: 'Ela está cercada. Vamos!', mood: 'angry' },
  ],
  postDialogue: [
    { speakerId: 'iara', side: 'right', text: 'Iara Salmar, arpoadora. Afundo barco de corsário desde que a frota da Ordem tomou Salgema.' },
    { speakerId: 'iara', side: 'right', text: 'A Almirante Teodora Vass fechou o porto e prendeu os pescadores no dique. Quem não rema pra ela, fica preso.', mood: 'angry' },
    { speakerId: 'hadric', side: 'left', text: 'Salmar... Conheci um Salmar. Segurou uma escada comigo, há muito tempo.', mood: 'surprised' },
    { speakerId: 'iara', side: 'right', text: 'Então vocês são os do Farol de Brasalva. O vovô ia gostar disso. Venham. O porto fica logo depois das dunas.', mood: 'happy' },
  ],
  events: [
    {
      id: 'c4s1-tide',
      on: 'turnStart',
      turn: 3,
      spawns: [corsair(4, 2), corsair(15, 2)],
      dialogue: [{ speakerId: 'iara', side: 'right', text: 'Botes na praia! Eles desembarcam com a maré. Cuidado com as dunas, a areia prende o pé.', mood: 'surprised' }],
    },
  ],
};
