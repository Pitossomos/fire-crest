import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const corsair = (x: number, y: number, level = 13, ai: UnitPlacement['ai'] = 'aggressive'): UnitPlacement => ({
  classId: 'corsair', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai,
});
const archer = (x: number, y: number, level = 13): UnitPlacement => ({
  classId: 'archer', weaponId: 'steel_bow', faction: 'enemy', x, y, level, ai: 'stationary',
});

/** Cap. 4, Fase 5 — O Farol das Marés: abordar a nau capitânia e derrotar a Almirante. */
export const C4_STAGE_5: StageDef = {
  id: 'c4s5',
  chapterId: 'c4',
  order: 5,
  name: 'O Farol das Marés',
  timeOfDay: 'dawn',
  bossTheme: 'tide',
  objective: { kind: 'boss', description: 'Derrote a Almirante Teodora Vass, no convés da nau capitânia', targetId: 'teodora' },
  map: {
    rows: [
      '~~~~~~~~~~~~~~~~~~~~',
      '~~~~#,,,,,,,,,,#~~~~',
      '~~~~#,,P,,,,P,,#~~~~',
      '~~~~#,,,,,,,,,,#~~~~',
      '~~~~##,,,,,,,,##~~~~',
      '~~~~~~##,__,##~~~~~~',
      '~~__~~~~~__~~~~~__~~',
      '~~__~~~~~__~~~~~__~~',
      '~~__:::::__:::::__~~',
      '~::::...:==:...::::~',
      '~:..H....==....H..:~',
      '~:.....#F==F#.....:~',
      ':::......==......:::',
      '.........==.........',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 10, y: 13 },
    { characterId: 'mira', faction: 'player', x: 9, y: 13 },
    { characterId: 'hadric', faction: 'player', x: 10, y: 12 },
    { characterId: 'kaira', faction: 'player', x: 9, y: 12 },
    { characterId: 'ilian', faction: 'player', x: 8, y: 13 },
    { characterId: 'wren', faction: 'player', x: 11, y: 13 },
    { characterId: 'lys', faction: 'player', x: 8, y: 12 },
    { characterId: 'corvin', faction: 'player', x: 11, y: 12 },
    { characterId: 'brielle', faction: 'player', x: 12, y: 13 },
    { characterId: 'sorrel', faction: 'player', x: 7, y: 13 },
    { characterId: 'iara', faction: 'player', x: 12, y: 12 },
    { characterId: 'teodora', faction: 'enemy', x: 10, y: 1, ai: 'guard', boss: true },
    archer(6, 2), archer(13, 2),
    corsair(8, 3, 13, 'guard'), corsair(11, 3, 13, 'guard'),
    { classId: 'dusk_monk', weaponId: 'eclipse_tome', faction: 'enemy', x: 12, y: 4, level: 13, ai: 'guard' },
    { classId: 'ash_sentinel', weaponId: 'silver_axe', faction: 'enemy', x: 10, y: 6, level: 12, ai: 'guard' },
    corsair(2, 6), corsair(17, 7),
    { classId: 'dusk_knight', weaponId: 'steel_lance', faction: 'enemy', x: 4, y: 9, level: 13, ai: 'aggressive' },
    { classId: 'dusk_knight', weaponId: 'steel_lance', faction: 'enemy', x: 16, y: 9, level: 13, ai: 'aggressive' },
  ],
  caches: [
    { x: 4, y: 10, itemId: 'elixir' },
    { x: 15, y: 10, weaponId: 'silver_lance', text: 'Na casa dos pescadores, a lança de prata do velho Tobias Salmar, guardada para a neta.' },
    { x: 8, y: 11, itemId: 'potion' },
    { x: 11, y: 11, armorId: 'dawn_aegis', text: 'No forte do Farol, uma Égide da Aurora que os faroleiros esconderam da Ordem.' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Ao amanhecer, a maré baixa de novo. A nau capitânia da Ordem está amarrada ao píer do Farol, e no porão uma brasa geme dentro de uma gaiola de ferro.' },
    { speakerId: 'teodora', side: 'right', text: 'O último Valdris, na minha ilha. Eu servi ao seu avô, menino. Vi a frota real apodrecer enquanto os reis rezavam pro sol.', mood: 'neutral' },
    { speakerId: 'teodora', side: 'right', text: 'O mar não reza. O mar cobra. Quando a gaiola descer, essa brasa dorme no fundo, e nenhum Farol acende sem a minha licença.', mood: 'angry' },
    { speakerId: 'iara', side: 'left', text: 'O mar não é seu, Almirante. É de quem pesca nele.', mood: 'angry' },
    { speakerId: 'aren', side: 'left', text: 'Pelo píer, até o convés. Hoje o quarto Farol acende.', mood: 'angry' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'A gaiola se abre. A brasa sobe pela escada do Farol das Marés como uma onda de luz, e o topo da torre se acende, azul e dourado, sobre o mar.' },
    { speakerId: 'iara', side: 'left', text: 'Vovô... olha só. Está aceso.', mood: 'sad' },
    { speakerId: 'hadric', side: 'left', text: 'Ele está vendo, menina. Dali de onde ele estiver, está vendo.', mood: 'happy' },
    { speakerId: 'iara', side: 'left', text: 'Salgema tem barcos de novo. E eu tenho um time. Se ainda faltam três Faróis, eu vou junto.', mood: 'happy' },
    { speakerId: 'corvin', side: 'left', text: 'Segundo o tratado, os três últimos ficam além das montanhas do norte. Onde o mapa termina.', mood: 'neutral' },
    { speakerId: 'aren', side: 'left', text: 'Então a gente desenha o resto do mapa. Juntos.', mood: 'happy' },
    { speakerId: 'narrator', side: 'left', text: 'Fim do Capítulo 4 — A Costa das Marés. Quatro dos Sete Faróis voltaram a brilhar.' },
  ],
  events: [
    {
      id: 'c4s5-boats',
      on: 'turnStart',
      turn: 3,
      spawns: [corsair(2, 7), corsair(17, 6)],
      dialogue: [{ speakerId: 'teodora', side: 'right', text: 'Botes, aos flancos! Ninguém pisa no meu convés!', mood: 'angry' }],
    },
    {
      id: 'c4s5-boats2',
      on: 'turnStart',
      turn: 5,
      spawns: [corsair(3, 6), corsair(16, 7)],
      dialogue: [],
    },
    {
      id: 'c4s5-teodora',
      on: 'unitDefeated',
      unitId: 'teodora',
      spawns: [],
      dialogue: [
        { speakerId: 'teodora', side: 'right', text: 'Hah... a maré virou. Ela sempre vira...', mood: 'sad' },
        { speakerId: 'teodora', side: 'right', text: 'Cuide do mar, Valdris. Ele não perdoa reis distraídos.', mood: 'neutral' },
      ],
    },
  ],
};
