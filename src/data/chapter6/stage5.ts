import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const hollow = (x: number, y: number, level = 16): UnitPlacement => ({
  classId: 'hollow', weaponId: 'claws', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const herald = (x: number, y: number, level = 12, ai: UnitPlacement['ai'] = 'guard'): UnitPlacement => ({
  classId: 'grey_herald', weaponId: 'eclipse_tome', faction: 'enemy', x, y, level, ai,
});
const wolf = (x: number, y: number, level = 15): UnitPlacement => ({
  classId: 'frost_wolf', weaponId: 'frost_fangs', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const sentinel = (x: number, y: number, level = 15): UnitPlacement => ({
  classId: 'ash_sentinel', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai: 'guard',
});
const sniper = (x: number, y: number, level = 10): UnitPlacement => ({
  classId: 'sniper', weaponId: 'steel_bow', faction: 'enemy', x, y, level, ai: 'guard',
});

/**
 * Cap. 6, Fase 5 — O Farol da Névoa: o Corvin, Arauto do Cinzento, guarda a
 * brasa no alto da torre. Derrotado, ele não morre: a névoa o leva, ferido.
 * Os atributos dele vêm do roster (o Corvin que o jogador treinou).
 */
export const C6_STAGE_5: StageDef = {
  id: 'c6s5',
  chapterId: 'c6',
  order: 5,
  name: 'O Farol da Névoa',
  timeOfDay: 'night',
  fog: true,
  bossTheme: 'herald',
  objective: { kind: 'boss', description: 'Derrote o Corvin, Arauto do Cinzento', targetId: 'corvin' },
  map: {
    rows: [
      'hhhhh###LLLL###hhhhh',
      'hhh..#,,,,,,,,#..hhh',
      'hh...#,P,,,,P,#...hh',
      'h....#,,,F,,,,#....h',
      'h....##,,,,,,##....h',
      '..*....#,,,,#....*..',
      '..p.....,,,,.....p..',
      '.pp..R........R..pp.',
      '..pp....ff..ff..pp..',
      'f.......*..........f',
      'ff..H....==....H..ff',
      'h........==........h',
      'hh.......==.......hh',
      'hhhff....==....ffhhh',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 9, y: 12 },
    { characterId: 'mira', faction: 'player', x: 8, y: 12 },
    { characterId: 'hadric', faction: 'player', x: 10, y: 12 },
    { characterId: 'kaira', faction: 'player', x: 11, y: 12 },
    { characterId: 'ilian', faction: 'player', x: 9, y: 13 },
    { characterId: 'wren', faction: 'player', x: 7, y: 12 },
    { characterId: 'lys', faction: 'player', x: 10, y: 13 },
    { characterId: 'brielle', faction: 'player', x: 12, y: 12 },
    { characterId: 'sorrel', faction: 'player', x: 8, y: 11 },
    { characterId: 'iara', faction: 'player', x: 11, y: 11 },
    { characterId: 'runa', faction: 'player', x: 12, y: 11 },
    { characterId: 'vela_guardian', faction: 'player', x: 8, y: 13 },
    { characterId: 'corvin', faction: 'enemy', weaponId: 'cold_flame', x: 9, y: 3, ai: 'stationary', boss: true },
    sentinel(8, 5), sentinel(11, 5), sentinel(10, 4),
    herald(7, 3), herald(12, 3), herald(7, 1), herald(12, 1),
    sniper(6, 2), sniper(13, 2),
    hollow(3, 7), hollow(16, 7), hollow(5, 9), hollow(14, 9), hollow(1, 5), hollow(18, 5),
    wolf(0, 8), wolf(19, 8),
  ],
  caches: [
    { x: 4, y: 10, itemId: 'elixir', text: 'Na casa do faroleiro, um Elixir numa prateleira coberta de cinza.' },
    { x: 15, y: 10, weaponId: 'silver_lance', text: 'Atrás da porta, uma Lança de Prata que alguém deixou para trás.' },
    { x: 5, y: 7, itemId: 'potion' },
    { x: 14, y: 7, armorId: 'chainmail', text: 'Num canto da ruína, uma Cota de Malha ainda inteira.' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'O Farol da Névoa não tem chama: tem um fogo frio, azul, que não faz sombra. No alto da torre, ao lado dele, o Corvin espera.' },
    { speakerId: 'corvin', side: 'right', text: 'Eu li tudo, Aren. Os registros dos portadores. A Crista é o sol se partindo pra não morrer. Se juntar as brasas, ele volta... ou se consome.', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'Então a gente descobre junto. Não sozinho, numa torre, ouvindo a névoa.', mood: 'angry' },
    { speakerId: 'corvin', side: 'right', text: 'A névoa promete que o frio acaba. Vocês só prometem tentar.', mood: 'neutral' },
    { speakerId: 'wren', side: 'left', text: 'Tentar foi o que você fez a viagem inteira com a gente, Corvin. Desce daí.', mood: 'sad' },
    { speakerId: 'corvin', side: 'right', text: 'Então venham. Mostrem que tentar basta.', mood: 'angry' },
  ],
  // No Clássico, com o Corvin caído no Farol da Geada: o corpo dele, erguido pelo Cinzento.
  preDialogueFallen: [
    { speakerId: 'narrator', side: 'left', text: 'O Farol da Névoa não tem chama: tem um fogo frio, azul, que não faz sombra. No alto da torre, ao lado dele, uma figura de capa conhecida, imóvel.' },
    { speakerId: 'lys', side: 'left', text: 'É o Corvin Esvaído. O Cinzento usa o corpo dele como uma lanterna.', mood: 'sad' },
    { speakerId: 'hadric', side: 'left', text: 'Então a gente apaga a lanterna e devolve o rapaz ao descanso.', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'Por ele. Subam.', mood: 'angry' },
  ],
  postDialogue: [
    { speakerId: 'corvin', side: 'right', text: 'Vocês... ainda vieram juntos. Até aqui.', mood: 'sad' },
    { speakerId: 'narrator', side: 'left', text: 'O Corvin cai de joelhos, e a Chama Fria se apaga na mão dele. A névoa sobe pelas escadas, o envolve e se fecha. Quando se abre, ele fugiu, ferido, e deixou a brasa para trás.' },
    { speakerId: 'kaira', side: 'left', text: 'Ele largou a brasa. De propósito, eu acho.', mood: 'surprised' },
    { speakerId: 'narrator', side: 'left', text: 'Aren toca a brasa com a Crista. O fogo frio vira dourado, e o Farol da Névoa acende sobre o vale. Seis dos Sete Faróis brilham.' },
    { speakerId: 'aren', side: 'left', text: 'Falta um. O Farol do Sol, no fim do mapa. E o Corvin vai estar lá também.', mood: 'neutral' },
    { speakerId: 'narrator', side: 'left', text: 'Fim do Capítulo 6 — O Vale Cinzento.' },
  ],
  postDialogueFallen: [
    { speakerId: 'narrator', side: 'left', text: 'O Corvin Esvaído cai sem um som. A névoa o recolhe como recolheu tudo no vale, e o corpo some escada abaixo.' },
    { speakerId: 'wren', side: 'left', text: 'A névoa levou ele de novo. Nem pra gente enterrar.', mood: 'sad' },
    { speakerId: 'narrator', side: 'left', text: 'Aren toca a brasa com a Crista. O fogo frio vira dourado, e o Farol da Névoa acende sobre o vale. Seis dos Sete Faróis brilham.' },
    { speakerId: 'aren', side: 'left', text: 'Falta um. O Farol do Sol. Vamos fechar isso, por ele também.', mood: 'neutral' },
    { speakerId: 'narrator', side: 'left', text: 'Fim do Capítulo 6 — O Vale Cinzento.' },
  ],
  events: [
    {
      id: 'c6s5-bells',
      on: 'turnStart',
      turn: 3,
      spawns: [herald(0, 6, 12, 'aggressive'), herald(19, 6, 12, 'aggressive'), hollow(2, 3), hollow(17, 3)],
      dialogue: [{ speakerId: 'vela_guardian', side: 'left', text: 'O fogo frio está chamando a névoa de volta. Mais deles nos flancos!', mood: 'surprised' }],
    },
    {
      id: 'c6s5-tide',
      on: 'turnStart',
      turn: 5,
      spawns: [hollow(0, 11), hollow(19, 11), wolf(0, 9)],
      dialogue: [{ speakerId: 'runa', side: 'left', text: 'Estão subindo pela estrada atrás da gente. Não dá pra parar agora!', mood: 'angry' }],
    },
  ],
};
