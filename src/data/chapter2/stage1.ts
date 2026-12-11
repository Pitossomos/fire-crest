import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const knight = (x: number, y: number, level = 5): UnitPlacement => ({
  classId: 'dusk_knight', weaponId: 'iron_lance', faction: 'enemy', x, y, level, ai: 'aggressive',
});

/** Cap. 2, Fase 1 — A Estrada do Rei: emboscada dos Cavaleiros do Ocaso; Brielle se junta. */
export const C2_STAGE_1: StageDef = {
  id: 'c2s1',
  chapterId: 'c2',
  order: 1,
  name: 'A Estrada do Rei',
  timeOfDay: 'day',
  objective: { kind: 'rout', description: 'Derrote todos os inimigos' },
  map: {
    rows: [
      'hhh......ff....~..hhhh',
      'hhh.ff....ffH..~..hhhh',
      '..R..ff........~..hhhh',
      '........hh..f..~......',
      '...ff.....f....~.ff...',
      '....f.H...f....~..f...',
      '...............b....f.',
      '===============b======',
      '...............~....f.',
      '.......H..H..h.~......',
      '.......ff.....h~.ff...',
      '........ff...f.~...hhh',
      'hhhh........ff.~.R.hhh',
      'hhhh...........~...hhh',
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
    { characterId: 'brielle', faction: 'player', x: 3, y: 7, joins: true },
    knight(14, 3), knight(14, 11), knight(18, 7, 6),
    { classId: 'bandit', weaponId: 'iron_axe', faction: 'enemy', x: 8, y: 2, level: 6, ai: 'aggressive' },
    { classId: 'bandit', weaponId: 'iron_axe', faction: 'enemy', x: 9, y: 12, level: 6, ai: 'aggressive' },
    { classId: 'archer', weaponId: 'iron_bow', faction: 'enemy', x: 8, y: 3, level: 5, ai: 'stationary' },
    { classId: 'archer', weaponId: 'iron_bow', faction: 'enemy', x: 13, y: 9, level: 5, ai: 'stationary' },
    { classId: 'dusk_monk', weaponId: 'sleep_psalm', faction: 'enemy', x: 19, y: 3, level: 5, ai: 'guard' },
    { classId: 'dusk_monk', weaponId: 'sleep_psalm', faction: 'enemy', x: 19, y: 9, level: 5, ai: 'guard' },
  ],
  caches: [
    { x: 6, y: 5, weaponId: 'silver_sword', text: 'Numa casa abandonada à beira da estrada, um relicário de Solmarch guardava uma Espada de Prata!' },
    { x: 7, y: 9, weaponId: 'steel_axe' },
    { x: 2, y: 2, armorId: 'chainmail' },
    { x: 12, y: 1, itemId: 'elixir' },
    { x: 10, y: 9, armorId: 'runic_mantle' },
    { x: 17, y: 12, itemId: 'potion' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Capítulo 2 — O Caminho dos Faróis. O Farol de Brasalva arde de novo, mas três dos Sete Faróis continuam apagados.' },
    { speakerId: 'corvin', side: 'left', text: 'O mais próximo é o Farol de Vessa, ao sul. E a pira de Brasalva deixou a brasa de vocês mais forte. Quem lutar bem vai... evoluir. Literalmente.', mood: 'happy' },
    { speakerId: 'hadric', side: 'right', text: 'A Estrada do Rei leva a Vessaria em três dias. Se ainda for do rei, claro.', mood: 'happy' },
    { speakerId: 'narrator', side: 'left', text: 'Ao meio-dia, ouvem cascos. Uma cavaleira de Solmarch galopa até eles, perseguida por cavaleiros de armadura negra.' },
    { speakerId: 'brielle', side: 'right', text: 'Viajantes, saiam da estrada! Os Cavaleiros do Ocaso não deixam testemunhas!', mood: 'angry' },
    { speakerId: 'hadric', side: 'left', text: 'Brielle Ventor? A última vez que te vi, você mal alcançava o estribo do seu pai.', mood: 'happy' },
    { speakerId: 'brielle', side: 'right', text: 'Sir Hadric?! Meu pai dizia que o senhor tinha morrido guardando um farol de pescadores.', mood: 'surprised' },
    { speakerId: 'hadric', side: 'left', text: 'Quase. Esse garoto da espada brilhante é o motivo. Lute conosco e eu te conto o resto.', mood: 'happy' },
    { speakerId: 'brielle', side: 'right', text: 'Por Gerold Ventor e por Solmarch: minha lança é sua.', mood: 'angry' },
    { speakerId: 'narrator', side: 'left', text: 'Brielle, a Cavaleira, entra no time. Dica: montados andam longe na estrada, mas sofrem na floresta e nas colinas.' },
  ],
  postDialogue: [
    { speakerId: 'brielle', side: 'right', text: 'Os Cavaleiros do Ocaso são comandados por Draven. Ele já foi um de nós. Agora guarda as muralhas de Vessaria.', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'Então é para lá que vamos. O Farol de Vessa precisa voltar a arder.', mood: 'angry' },
    { speakerId: 'mira', side: 'left', text: 'O caminho mais curto é pelo Pântano de Vessa. O mais seguro também é pelo pântano, o que diz muito sobre a estrada.', mood: 'happy' },
  ],
  events: [
    {
      id: 'c2s1-reinforcements',
      on: 'turnStart',
      turn: 3,
      spawns: [knight(21, 3, 6), knight(21, 10, 6)],
      dialogue: [{ speakerId: 'brielle', side: 'right', text: 'Mais cavaleiros pelo leste! Fiquem perto das árvores — os cavalos odeiam o mato!', mood: 'surprised' }],
    },
  ],
};
