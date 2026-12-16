import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const monk = (x: number, y: number, level = 9, ai: UnitPlacement['ai'] = 'stationary'): UnitPlacement => ({
  classId: 'dusk_monk', weaponId: 'sleep_psalm', faction: 'enemy', x, y, level, ai,
});
const hollow = (x: number, y: number, level = 9): UnitPlacement => ({
  classId: 'hollow', weaponId: 'claws', faction: 'enemy', x, y, level, ai: 'aggressive',
});

/** Cap. 3, Fase 5 — A Catedral Solar: impedir a fusão das brasas e derrotar o Grão-Hierofante. */
export const C3_STAGE_5: StageDef = {
  id: 'c3s5',
  chapterId: 'c3',
  order: 5,
  name: 'A Catedral Solar',
  timeOfDay: 'night',
  bossTheme: 'final',
  objective: { kind: 'boss', description: 'Derrote o Grão-Hierofante Ozren antes que ele funda as brasas', targetId: 'hierophant' },
  map: {
    rows: [
      '######################',
      '#,,,,,,,,FFFF,,,,,,,,#',
      '#,,,,,,,,FFFF,,,,,,,,#',
      '#,,#,,,,,,,,,,,,,,#,,#',
      '#,,#,P,,,P,,P,,,P,#,,#',
      '#,,,,,,,,,,,,,,,,,,,,#',
      '#R,#,,,,,,,,,,,,,,#,R#',
      '#,,#,P,,,P,,P,,,P,#,,#',
      '#,,#,,,,,,,,,,,,,,#,,#',
      '#,,,,,,,,,,,,,,,,,,,,#',
      '#,,#,P,,,P,,P,,,P,#,,#',
      '#,,#,,,,,,,,,,,,,,#,,#',
      '#H,#,,,,,,,,,,,,,,#,H#',
      '#,,,#,,,,,,,,,,,,#,,,#',
      '#,,,,,,,,,GGGG,,,,,,,#',
      '######################',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 10, y: 14 },
    { characterId: 'mira', faction: 'player', x: 9, y: 14 },
    { characterId: 'hadric', faction: 'player', x: 11, y: 14 },
    { characterId: 'kaira', faction: 'player', x: 12, y: 14 },
    { characterId: 'ilian', faction: 'player', x: 10, y: 13 },
    { characterId: 'wren', faction: 'player', x: 9, y: 13 },
    { characterId: 'lys', faction: 'player', x: 11, y: 13 },
    { characterId: 'corvin', faction: 'player', x: 12, y: 13 },
    { characterId: 'brielle', faction: 'player', x: 8, y: 14 },
    { characterId: 'sorrel', faction: 'player', x: 13, y: 14 },
    { characterId: 'hierophant', faction: 'enemy', x: 10, y: 1, ai: 'stationary', boss: true },
    monk(9, 2), monk(12, 2),
    { classId: 'ash_sentinel', weaponId: 'steel_axe', faction: 'enemy', x: 10, y: 4, level: 9, ai: 'guard' },
    { classId: 'ash_sentinel', weaponId: 'steel_axe', faction: 'enemy', x: 11, y: 4, level: 9, ai: 'guard' },
    { classId: 'dusk_knight', weaponId: 'steel_lance', faction: 'enemy', x: 5, y: 8, level: 9, ai: 'aggressive' },
    { classId: 'dusk_knight', weaponId: 'steel_lance', faction: 'enemy', x: 16, y: 8, level: 9, ai: 'aggressive' },
    { classId: 'archer', weaponId: 'steel_bow', faction: 'enemy', x: 4, y: 5, level: 9, ai: 'guard' },
    { classId: 'archer', weaponId: 'steel_bow', faction: 'enemy', x: 17, y: 5, level: 9, ai: 'guard' },
    hollow(1, 2, 9), hollow(20, 2, 9),
  ],
  caches: [
    { x: 1, y: 6, weaponId: 'silver_sword', text: 'Na capela dos reis, a espada de cerimônia de Aldric Valdris. Ainda corta.' },
    { x: 20, y: 6, armorId: 'dawn_aegis', text: 'Num nicho da capela norte, uma Égide da Aurora guardada pelos antigos sacerdotes do sol.' },
    { x: 1, y: 12, itemId: 'elixir' },
    { x: 20, y: 12, itemId: 'elixir' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'A Catedral Solar já foi o coração de Solmarch. No altar, onde os reis eram coroados, uma esfera de brasas roubadas gira e geme.' },
    { speakerId: 'hierophant', side: 'right', text: 'O último Valdris. Chegou a tempo de ver o sol dormir pela última vez.', mood: 'happy' },
    { speakerId: 'aren', side: 'left', text: 'Essas brasas eram pessoas. Portadores. Você arrancou a luz deles.', mood: 'angry' },
    { speakerId: 'hierophant', side: 'right', text: 'Eu os libertei do peso. O sol está morrendo há trezentos anos, criança. Eu só vou fechar os olhos dele com carinho.' },
    { speakerId: 'ilian', side: 'left', text: 'A fusão chama os Esvaídos. Quanto mais ela demorar, mais deles vão sair das sombras.', mood: 'surprised' },
    { speakerId: 'hadric', side: 'right', text: 'Então não deixem demorar. Pela nave, juntos. Ninguém sozinho nas capelas.', mood: 'angry' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'A esfera se parte. As brasas sobem pela nave como vaga-lumes, atravessam os vitrais e se espalham pelo céu da Capital.' },
    { speakerId: 'lys', side: 'left', text: 'Elas estão voltando. Cada uma para o seu lugar...', mood: 'surprised' },
    { speakerId: 'corvin', side: 'left', text: 'Para os Faróis! As brasas reconhecem o fogo de onde vieram!', mood: 'happy' },
    { speakerId: 'narrator', side: 'left', text: 'No alto da Catedral, o Farol da Capital, apagado havia vinte anos, acende sozinho. Três dos Sete Faróis brilham outra vez.' },
    { speakerId: 'hadric', side: 'right', text: 'O trono está vazio, Aren. O povo está lá fora, esperando.', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'O povo não precisa de um rei agora. Precisa de água, pão e luz. A gente começa por aí.', mood: 'neutral' },
    { speakerId: 'mira', side: 'left', text: 'Falou bonito. Mas ainda faltam quatro Faróis, Majestade.', mood: 'happy' },
    { speakerId: 'aren', side: 'left', text: 'Então a estrada continua. Juntos.', mood: 'happy' },
    { speakerId: 'narrator', side: 'left', text: 'Fim do Capítulo 3 — A Capital de Solmarch. A jornada continua...' },
  ],
  events: [
    {
      id: 'c3s5-fusion',
      on: 'turnStart',
      turn: 3,
      spawns: [hollow(3, 9), hollow(18, 9)],
      dialogue: [
        { speakerId: 'hierophant', side: 'right', text: 'Ouçam! As brasas cantam juntas! Venham, adormecidos, e protejam o Eclipse!', mood: 'happy' },
        { speakerId: 'narrator', side: 'left', text: 'A esfera pulsa mais forte. Das capelas, Esvaídos se levantam.' },
      ],
    },
    {
      id: 'c3s5-fusion2',
      on: 'turnStart',
      turn: 6,
      spawns: [hollow(2, 13), hollow(19, 13)],
      dialogue: [{ speakerId: 'hierophant', side: 'right', text: 'Mais! Mais! O sol já treme!', mood: 'angry' }],
    },
    {
      id: 'c3s5-hierophant',
      on: 'unitDefeated',
      unitId: 'hierophant',
      spawns: [],
      dialogue: [
        { speakerId: 'hierophant', side: 'right', text: 'Não... o Eclipse... era misericórdia... Vocês vão sofrer... sob esse sol fraco...', mood: 'surprised' },
        { speakerId: 'aren', side: 'left', text: 'Fraco, mas nosso.', mood: 'angry' },
      ],
    },
  ],
};
