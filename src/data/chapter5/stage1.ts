import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const wolf = (x: number, y: number, level = 13, ai: UnitPlacement['ai'] = 'aggressive'): UnitPlacement => ({
  classId: 'frost_wolf', weaponId: 'frost_fangs', faction: 'enemy', x, y, level, ai,
});
const sniper = (x: number, y: number, level = 8): UnitPlacement => ({
  classId: 'sniper', weaponId: 'steel_bow', faction: 'enemy', x, y, level, ai: 'guard',
});

/** Cap. 5, Fase 1 — O Passo Nevado: lobos de olhos cinzentos caçam a guia Runa; ela entra no time. */
export const C5_STAGE_1: StageDef = {
  id: 'c5s1',
  chapterId: 'c5',
  order: 1,
  name: 'O Passo Nevado',
  timeOfDay: 'day',
  objective: { kind: 'rout', description: 'Derrote a matilha e os batedores da Ordem' },
  map: {
    rows: [
      'hh#ssssfffsssss#hhhF',
      'h#sssssfffss==sss#hh',
      'hssss.sssss==ssss.hh',
      'sss..ss.s==.ssff.s.h',
      'ss.f..ss==..sfff..ss',
      's..f...==..ssss..H.s',
      '......==iiii...s....',
      '.....==.iiii..ss.f..',
      '....==..ss....ssff..',
      '...==..ssss.h..s....',
      '..==..f.ss.......H..',
      '.==..ff......ss.....',
      '==..H.....ss........',
      '=......ss.......ff..',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 1, y: 12 },
    { characterId: 'mira', faction: 'player', x: 0, y: 12 },
    { characterId: 'hadric', faction: 'player', x: 2, y: 11 },
    { characterId: 'kaira', faction: 'player', x: 3, y: 11 },
    { characterId: 'ilian', faction: 'player', x: 0, y: 13 },
    { characterId: 'wren', faction: 'player', x: 1, y: 13 },
    { characterId: 'lys', faction: 'player', x: 2, y: 13 },
    { characterId: 'corvin', faction: 'player', x: 3, y: 13 },
    { characterId: 'brielle', faction: 'player', x: 2, y: 12 },
    { characterId: 'sorrel', faction: 'player', x: 0, y: 11 },
    { characterId: 'iara', faction: 'player', x: 1, y: 11 },
    { characterId: 'runa', faction: 'player', x: 6, y: 10, joins: true },
    wolf(14, 3, 13, 'guard'), wolf(12, 4, 13, 'guard'), wolf(10, 6), wolf(12, 9), wolf(7, 3),
    sniper(13, 5), sniper(5, 4),
    { classId: 'berserker', weaponId: 'steel_axe', faction: 'enemy', x: 15, y: 8, level: 8, ai: 'aggressive' },
    { classId: 'paladin', weaponId: 'steel_lance', faction: 'enemy', x: 18, y: 7, level: 7, ai: 'guard' },
    { classId: 'frost_wolf', weaponId: 'frost_fangs', name: 'Lobo Alfa', faction: 'enemy', x: 9, y: 1, level: 15, ai: 'guard' },
  ],
  caches: [
    { x: 17, y: 5, itemId: 'elixir', text: 'Na cabana do caçador, um Elixir embrulhado em pele de raposa.' },
    { x: 17, y: 10, weaponId: 'silver_sword', text: 'Debaixo do assoalho da cabana, uma Espada de Prata deixada por um soldado que não voltou.' },
    { x: 4, y: 12, itemId: 'potion' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Além das montanhas do norte, onde o mapa termina, a estrada vira trilha, e a trilha vira neve. O vento corta como faca.' },
    { speakerId: 'corvin', side: 'left', text: 'Segundo o tratado, o quinto Farol fica no alto do Passo da Geada. O primeiro a apagar. O mais perto do... Cinzento.' },
    { speakerId: 'wren', side: 'left', text: 'Uivos. Muitos. E tem alguém correndo lá em cima, sozinha.', mood: 'surprised' },
    { speakerId: 'runa', side: 'right', text: 'Não cheguem perto dos lobos! Eles não são mais lobos! Olhem os olhos: cinza, como a névoa!', mood: 'angry' },
    { speakerId: 'aren', side: 'left', text: 'Ela está cercada. Abram caminho pela trilha!', mood: 'angry' },
  ],
  postDialogue: [
    { speakerId: 'runa', side: 'right', text: 'Runa Geadal. Guia do Passo. Ou era, até a Ordem trazer o cinza para a montanha.' },
    { speakerId: 'runa', side: 'right', text: 'Um caçador chamado Vargo vendeu nossos lobos a eles. Agora a matilha obedece a ele. E ele obedece a uma voz que vem da névoa.', mood: 'sad' },
    { speakerId: 'corvin', side: 'left', text: 'Uma voz... na névoa? Que tipo de voz?', mood: 'surprised' },
    { speakerId: 'runa', side: 'right', text: 'Do tipo que promete que o frio vai acabar. Não escutem. Venham: minha aldeia fica no caminho do Farol, e precisa de ajuda.', mood: 'neutral' },
  ],
  events: [
    {
      id: 'c5s1-pack',
      on: 'turnStart',
      turn: 3,
      spawns: [wolf(19, 13), wolf(19, 12)],
      dialogue: [{ speakerId: 'runa', side: 'right', text: 'Mais deles subindo pelo vale! Lobos caçam em círculo: não deixem ninguém sozinho na beirada!', mood: 'surprised' }],
    },
  ],
};
