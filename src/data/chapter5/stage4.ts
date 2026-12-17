import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const hollow = (x: number, y: number, level = 16): UnitPlacement => ({
  classId: 'hollow', weaponId: 'claws', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const sentinel = (x: number, y: number, level = 14): UnitPlacement => ({
  classId: 'ash_sentinel', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai: 'guard',
});
const wolf = (x: number, y: number, level = 14): UnitPlacement => ({
  classId: 'frost_wolf', weaponId: 'frost_fangs', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const sniper = (x: number, y: number, level = 9): UnitPlacement => ({
  classId: 'sniper', weaponId: 'steel_bow', faction: 'enemy', x, y, level, ai: 'guard',
});

/**
 * Cap. 5, Fase 4 — As Ruínas dos Portadores: a cidade dos primeiros portadores
 * da Crista, enterrada na neve e na névoa. O Corvin lê os registros nas pedras.
 */
export const C5_STAGE_4: StageDef = {
  id: 'c5s4',
  chapterId: 'c5',
  order: 4,
  name: 'As Ruínas dos Portadores',
  timeOfDay: 'night',
  fog: true,
  objective: { kind: 'rout', description: 'Limpe as ruínas dos Esvaídos e das sentinelas' },
  map: {
    rows: [
      'sssshhsss#R#ssshhsss',
      'ssR.....s#,#s.....Rs',
      's..P,,P..*,*..P,,P.s',
      's..,,,,..,,,..,,,,.s',
      'ss.P,,P..,,,..P,,P.s',
      'sss.....,,,,,,....ss',
      'sR..*..,,P,,P,,..*.s',
      's......,,,,,,,,....s',
      'ss.###.,,P,,P,,.##.s',
      's..#R#..,,,,,,..#R.s',
      's.......,,,,,,.....s',
      'ss.*......==......ss',
      'sss.......==.....sss',
      'sssss....====..sssss',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 10, y: 13 },
    { characterId: 'mira', faction: 'player', x: 9, y: 12 },
    { characterId: 'hadric', faction: 'player', x: 10, y: 12 },
    { characterId: 'kaira', faction: 'player', x: 11, y: 12 },
    { characterId: 'ilian', faction: 'player', x: 9, y: 13 },
    { characterId: 'wren', faction: 'player', x: 8, y: 12 },
    { characterId: 'lys', faction: 'player', x: 11, y: 13 },
    { characterId: 'corvin', faction: 'player', x: 12, y: 12 },
    { characterId: 'brielle', faction: 'player', x: 7, y: 12 },
    { characterId: 'sorrel', faction: 'player', x: 12, y: 13 },
    { characterId: 'iara', faction: 'player', x: 8, y: 13 },
    { characterId: 'runa', faction: 'player', x: 13, y: 12 },
    hollow(4, 7), hollow(15, 7), hollow(10, 5), hollow(6, 3), hollow(14, 3), hollow(3, 2), hollow(16, 2),
    sentinel(10, 1), sentinel(9, 6), sentinel(11, 6), sentinel(4, 4), sentinel(15, 4),
    wolf(2, 9), wolf(18, 10),
    sniper(5, 2), sniper(14, 2),
    { classId: 'archmage', weaponId: 'flare_tome', faction: 'enemy', x: 10, y: 3, level: 9, ai: 'guard' },
  ],
  caches: [
    { x: 4, y: 9, itemId: 'elixir', text: 'Numa casa de pedra dos portadores, um Elixir selado em cera.' },
    { x: 17, y: 9, armorId: 'plate', text: 'Sob as pedras caídas, uma Armadura de Placas que ainda brilha.' },
    { x: 1, y: 6, weaponId: 'silver_axe', text: 'Num altar partido, um Machado de Prata deixado como oferenda.' },
    { x: 18, y: 1, itemId: 'potion' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Além da ponte, a neve esconde uma cidade. Torres partidas, praças vazias, colunas com letras que ninguém lê há mil anos.' },
    { speakerId: 'runa', side: 'right', text: 'As Ruínas dos Portadores. Meu avô dizia que ninguém sobe até aqui. Que a névoa morde.', mood: 'sad' },
    { speakerId: 'corvin', side: 'left', text: 'Portadores... como o Aren? Então é aqui que a história da Crista começa. Preciso ler essas pedras.', mood: 'surprised' },
    { speakerId: 'aren', side: 'left', text: 'Leia, mas fique perto. Tem coisa se mexendo no escuro.', mood: 'neutral' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'As últimas sombras se desfazem entre as colunas. No silêncio, só o vento e o raspar de uma pena: o Corvin copia as inscrições, uma por uma.' },
    { speakerId: 'lys', side: 'left', text: 'Corvin? Você não dorme há duas noites. O que essas pedras dizem?', mood: 'sad' },
    { speakerId: 'corvin', side: 'left', text: 'Que a Crista não é um presente do sol. É o sol se partindo para não morrer. Cada Farol aceso... é um pedaço dele voltando.', mood: 'neutral' },
    { speakerId: 'corvin', side: 'left', text: 'E que, se alguém juntasse todas as brasas num lugar só, o frio acabaria. Para sempre.', mood: 'surprised' },
    { speakerId: 'aren', side: 'left', text: 'Ou o sol se apagaria de vez. Foi isso que os portadores escreveram também, não foi?', mood: 'angry' },
    { speakerId: 'corvin', side: 'left', text: '...A pedra dessa parte está quebrada. Vamos. O Farol da Geada fica logo acima.', mood: 'sad' },
  ],
  events: [
    {
      id: 'c5s4-records',
      on: 'turnStart',
      turn: 2,
      spawns: [hollow(1, 10), hollow(18, 10)],
      dialogue: [
        { speakerId: 'corvin', side: 'left', text: 'Esses registros... "Os primeiros portadores dividiram a Crista em sete." Sete brasas, sete Faróis.', mood: 'surprised' },
        { speakerId: 'corvin', side: 'left', text: 'Tem uma voz lendo junto comigo. Baixinho. Ela termina as frases antes de mim.', mood: 'sad' },
      ],
    },
    {
      id: 'c5s4-wake',
      on: 'turnStart',
      turn: 3,
      spawns: [hollow(10, 0), hollow(1, 2), hollow(18, 2), sentinel(9, 1)],
      dialogue: [{ speakerId: 'runa', side: 'right', text: 'Mais Esvaídos descendo das torres! A névoa traz eles!', mood: 'angry' }],
    },
  ],
};
