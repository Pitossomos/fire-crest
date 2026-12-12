import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const thug = (x: number, y: number, level = 9): UnitPlacement => ({
  classId: 'bandit', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const monk = (x: number, y: number, level = 9, ai: UnitPlacement['ai'] = 'aggressive'): UnitPlacement => ({
  classId: 'dusk_monk', weaponId: 'sleep_psalm', faction: 'enemy', x, y, level, ai,
});
const knight = (x: number, y: number, level = 9): UnitPlacement => ({
  classId: 'dusk_knight', weaponId: 'iron_lance', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const militia = (x: number, y: number, classId: string, weaponId: string): UnitPlacement => ({
  classId, weaponId, name: 'Miliciano do Mercado', faction: 'ally', x, y, level: 6, ai: 'guard',
});

/** Cap. 3, Fase 2 — O Mercado em Cinzas: resistir na praça com a milícia até o fogo baixar. */
export const C3_STAGE_2: StageDef = {
  id: 'c3s2',
  chapterId: 'c3',
  order: 2,
  name: 'O Mercado em Cinzas',
  timeOfDay: 'night',
  objective: { kind: 'survive', description: 'Resista na praça do mercado por 7 turnos (proteja a milícia)', turns: 7 },
  map: {
    rows: [
      ',,,=,,,#H#,,,=,,,,,,',
      ',H,=,P,###,,,=,,H#,,',
      '====================',
      ',,#=,,,,,,,,,,=,,#,,',
      ',H#=,,P,,,,,P,=,,#H,',
      ',,,=,,,,F,,,,,=,,,,,',
      '====,,,,,,,,,,======',
      ',,,=,,P,,,,P,,=,,,,,',
      ',H#=,,,,,,,,,,=,,#H,',
      ',,#=,,,,RR,,,,=,,#,,',
      '====================',
      ',,H#,,=,,#H#,,=,P,,,',
      ',,,#,,=,,###,,=,,,H,',
      ',,,,,,=,,,,,,,=,,,,,',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 8, y: 6 },
    { characterId: 'mira', faction: 'player', x: 7, y: 6 },
    { characterId: 'hadric', faction: 'player', x: 9, y: 6 },
    { characterId: 'kaira', faction: 'player', x: 10, y: 6 },
    { characterId: 'ilian', faction: 'player', x: 8, y: 7 },
    { characterId: 'wren', faction: 'player', x: 9, y: 7 },
    { characterId: 'lys', faction: 'player', x: 8, y: 5 },
    { characterId: 'corvin', faction: 'player', x: 9, y: 5 },
    { characterId: 'brielle', faction: 'player', x: 7, y: 7 },
    { characterId: 'sorrel', faction: 'player', x: 10, y: 7 },
    militia(6, 4, 'lancer', 'iron_lance'),
    militia(12, 8, 'lancer', 'iron_lance'),
    militia(6, 8, 'archer', 'iron_bow'),
    { characterId: 'ancel', faction: 'enemy', x: 11, y: 0, ai: 'guard', boss: true },
    monk(4, 0, 9, 'guard'),
    thug(0, 2), thug(19, 2), thug(0, 10), thug(19, 13),
    knight(19, 6),
  ],
  caches: [
    { x: 8, y: 0, weaponId: 'radiant_tome', text: 'Sob o balcão queimado de um livreiro, um Tomo Radiante escapou do fogo!' },
    { x: 1, y: 4, itemId: 'potion' },
    { x: 18, y: 8, armorId: 'runic_mantle' },
    { x: 10, y: 11, weaponId: 'silver_bow', text: 'O velho armeiro do mercado deixou seu melhor arco para "os que vieram apagar o fogo".' },
    { x: 8, y: 5, itemId: 'elixir' },
    { x: 18, y: 12, itemId: 'potion' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'O Mercado do Sol arde. As barracas viram brasa, e o povo se espreme na praça entre a fumaça e as lâminas da Ordem.' },
    { speakerId: 'ancel', side: 'right', text: 'Ouçam, filhos da cinza! O fogo é a última dor. Depois dele, o Sono Sagrado.', mood: 'happy' },
    { speakerId: 'lys', side: 'left', text: 'Prior Ancel... ele pregava no meu convento. Ele queima tudo para o povo implorar pelo Sono.', mood: 'angry' },
    { speakerId: 'hadric', side: 'left', text: 'A milícia do mercado ainda resiste. Se ficarmos com eles na praça até o fogo baixar, a Ordem perde a cidade baixa.' },
    { speakerId: 'kaira', side: 'left', text: 'Fortaleza no meio da praça. Quem estiver ferido, pra lá. O resto: comigo.', mood: 'angry' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'A chuva da madrugada apaga o resto do fogo. A milícia ergue as lanças, e o povo canta uma canção antiga do sol.' },
    { speakerId: 'ilian', side: 'left', text: 'Ouviram? É o hino dos Faróis. Ninguém cantava isso desde que eu era criança.', mood: 'happy' },
    { speakerId: 'sorrel', side: 'right', text: 'Um miliciano contou que a Ordem desvia a água da cidade pelos aquedutos. As cisternas da cidadela estão cheias, e as fontes do povo, secas.', mood: 'angry' },
    { speakerId: 'corvin', side: 'left', text: 'Se fecharam as comportas lá embaixo, dá para abrir de novo. E aposto que o caminho para a cidadela passa por lá.' },
  ],
  events: [
    {
      id: 'c3s2-wave1',
      on: 'turnStart',
      turn: 2,
      spawns: [thug(0, 6), thug(19, 10)],
      dialogue: [{ speakerId: 'ancel', side: 'right', text: 'Mais lenha! Que a praça inteira aprenda o silêncio!', mood: 'angry' }],
    },
    {
      id: 'c3s2-wave2',
      on: 'turnStart',
      turn: 3,
      spawns: [knight(0, 13), knight(19, 0)],
      dialogue: [],
    },
    {
      id: 'c3s2-wave3',
      on: 'turnStart',
      turn: 5,
      spawns: [monk(3, 13), thug(13, 0), thug(14, 13)],
      dialogue: [{ speakerId: 'mira', side: 'left', text: 'Eles não acabam nunca?! Segura a linha, só mais um pouco!', mood: 'angry' }],
    },
    {
      id: 'c3s2-ancel',
      on: 'unitDefeated',
      unitId: 'ancel',
      spawns: [],
      dialogue: [
        { speakerId: 'ancel', side: 'right', text: 'A cinza... é tão quente... Eu não sabia que doía assim...', mood: 'sad' },
      ],
    },
  ],
};
