import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const hollow = (x: number, y: number, level = 15): UnitPlacement => ({
  classId: 'hollow', weaponId: 'claws', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const sentinel = (x: number, y: number, level = 13): UnitPlacement => ({
  classId: 'ash_sentinel', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai: 'guard',
});
const wolf = (x: number, y: number, level = 14): UnitPlacement => ({
  classId: 'frost_wolf', weaponId: 'frost_fangs', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const sniper = (x: number, y: number, level = 9): UnitPlacement => ({
  classId: 'sniper', weaponId: 'steel_bow', faction: 'enemy', x, y, level, ai: 'guard',
});
const mage = (x: number, y: number, level = 9): UnitPlacement => ({
  classId: 'archmage', weaponId: 'flare_tome', faction: 'enemy', x, y, level, ai: 'guard',
});

/**
 * Cap. 5, Fase 5 — O Farol da Geada: o guardião do Farol, tomado pela névoa,
 * defende a brasa. Ao fim da fase, o Corvin rouba a brasa e sai do time.
 */
export const C5_STAGE_5: StageDef = {
  id: 'c5s5',
  chapterId: 'c5',
  order: 5,
  name: 'O Farol da Geada',
  timeOfDay: 'dawn',
  objective: { kind: 'boss', description: 'Derrote Isarn, o Guardião da Geada', targetId: 'isarn' },
  map: {
    rows: [
      'hhhss###LLL###sshhhh',
      'hhss.#,,,,,,,,#.sshh',
      'hss..#,P,,,,P,#..ssh',
      'ss...#,,,F,,,,#...ss',
      's....##,,,,,,##....s',
      's..*...#,,,,#...*..s',
      'ss.....iiG,,ii.....s',
      's...f..iiiiiii..f..s',
      's..ff..iiiiiii..ff.s',
      'sR.....s.....s....ss',
      's..R...s..*..s..R..s',
      'ss.....ss...ss....ss',
      'sss.......==......ss',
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
    { characterId: 'isarn', faction: 'enemy', x: 9, y: 3, ai: 'stationary', boss: true },
    sentinel(9, 6), sentinel(7, 2), sentinel(12, 2), sentinel(8, 4), sentinel(11, 4),
    mage(10, 1), sniper(4, 4), sniper(15, 4),
    hollow(3, 6), hollow(16, 6), hollow(5, 8), hollow(14, 8),
    wolf(2, 9), wolf(17, 9),
  ],
  caches: [
    { x: 3, y: 10, itemId: 'elixir', text: 'Na casa do vigia, um Elixir guardado para o inverno.' },
    { x: 16, y: 10, weaponId: 'silver_bow', text: 'Pendurado na parede da cabana, um Arco de Prata sem dono.' },
    { x: 1, y: 9, itemId: 'potion' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'No alto da montanha, o Farol da Geada: uma torre de gelo e pedra, apagada há tanto tempo que a neve cresceu por dentro dela.' },
    { speakerId: 'isarn', side: 'right', text: 'Quem sobe... até a brasa? A brasa é da névoa agora. A névoa promete que não vai doer.', mood: 'neutral' },
    { speakerId: 'runa', side: 'right', text: 'É o Isarn! O guardião do Farol. Desceu à aldeia todo inverno com sal e lenha, até o ano em que não desceu mais.', mood: 'sad' },
    { speakerId: 'hadric', side: 'left', text: 'Um guardião como eu. Se a névoa pegou ele, a gente devolve a ele o descanso.', mood: 'sad' },
    { speakerId: 'corvin', side: 'left', text: 'A brasa está ali dentro. Eu sinto daqui. Ela está... quente.', mood: 'surprised' },
    { speakerId: 'aren', side: 'left', text: 'Último Farol do norte, gente. Vamos acender.', mood: 'angry' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'O guardião cai, e a névoa escorre dele como água. A brasa, presa no gelo do Farol, pulsa.' },
    { speakerId: 'aren', side: 'left', text: 'Corvin, você conhece o caminho do fogo melhor que ninguém. Ajuda a levar a brasa até o topo?', mood: 'happy' },
    { speakerId: 'corvin', side: 'left', text: 'Ajudo. Claro que ajudo.', mood: 'neutral' },
    { speakerId: 'narrator', side: 'left', text: 'O Farol da Geada se acende, branco e azul sobre a neve. Mas a brasa não fica no topo da torre. Fica na mão do Corvin.' },
    { speakerId: 'corvin', side: 'left', text: 'Desculpa, Aren. Cinco brasas não bastam. Sete também não, se cada uma ficar presa numa torre. Juntas, elas acabam com o frio.', mood: 'sad' },
    { speakerId: 'lys', side: 'left', text: 'Corvin, isso não é você falando! É a voz da névoa!', mood: 'angry' },
    { speakerId: 'corvin', side: 'left', text: 'É a primeira voz que me escutou de volta. Não me sigam.', mood: 'angry' },
    { speakerId: 'narrator', side: 'left', text: 'A névoa se fecha em volta dele, e o Corvin some com a brasa. O Farol continua aceso, mas mais fraco, como uma vela num quarto frio.' },
    { speakerId: 'aren', side: 'left', text: 'A gente vai atrás dele. Até o fim do mapa, se precisar.', mood: 'sad' },
    { speakerId: 'narrator', side: 'left', text: 'Fim do Capítulo 5 — As Montanhas do Norte. Cinco dos Sete Faróis brilham, e um deles sem a sua brasa.' },
  ],
  postDialogueFallen: [
    { speakerId: 'narrator', side: 'left', text: 'O guardião cai, e a névoa escorre dele como água. Mas ela não vai embora: desce a montanha, até o lugar onde o Corvin ficou para trás.' },
    { speakerId: 'lys', side: 'left', text: 'Aren... a névoa está levantando alguém. Aquele casaco. É o Corvin.', mood: 'surprised' },
    { speakerId: 'narrator', side: 'left', text: 'O corpo do alquimista se ergue, cinza como o Cinzento, e estende a mão para a brasa. Ela voa até ele. Os olhos dele não têm mais ninguém dentro.' },
    { speakerId: 'aren', side: 'left', text: 'Corvin! Solta isso! Ele não é mais... ele é um Esvaído.', mood: 'angry' },
    { speakerId: 'narrator', side: 'left', text: 'O Corvin Esvaído some na névoa, levando a brasa. O Farol da Geada se acende mesmo assim, fraco, como uma vela num quarto frio.' },
    { speakerId: 'aren', side: 'left', text: 'A gente vai atrás dele. Nem que seja para deixar ele descansar.', mood: 'sad' },
    { speakerId: 'narrator', side: 'left', text: 'Fim do Capítulo 5 — As Montanhas do Norte. Cinco dos Sete Faróis brilham, e um deles sem a sua brasa.' },
  ],
  leavesOnClear: ['corvin'],
  events: [
    {
      id: 'c5s5-thaw',
      on: 'turnStart',
      turn: 3,
      spawns: [hollow(0, 10), hollow(19, 10), wolf(1, 12)],
      dialogue: [{ speakerId: 'isarn', side: 'right', text: 'Venham, irmãos da névoa. Ninguém toca na brasa.', mood: 'angry' }],
    },
    {
      id: 'c5s5-voice',
      on: 'turnStart',
      turn: 5,
      spawns: [hollow(18, 12)],
      dialogue: [{ speakerId: 'corvin', side: 'left', text: '(A voz de novo. "Reúna as brasas e o frio acaba." ...Cala a boca. Cala a boca.)', mood: 'sad' }],
    },
  ],
};
