import type { DialogueLine, EventTrigger, StageDef } from '../types';
import { DEFAULT_LEGEND } from '../terrain';
import { berserker, blademaster, herald, hollow, mage, sentinel, sniper, wolf } from './units';

/** Conversa da volta: só aparece com laço B ou mais entre quem fala e o Corvin. */
function rejoin(heroId: string, lines: DialogueLine[]): EventTrigger {
  return {
    id: `c7s3-rejoin-${heroId}`, on: 'talk', unitId: heroId, otherUnitId: 'corvin',
    rejoinId: 'corvin', minBond: 2, spawns: [], dialogue: lines,
  };
}

/**
 * Cap. 7, Fase 3 — O Portão do Farol do Sol: o Corvin guarda a entrada. Quem
 * tem laço forte com ele (B ou mais) pode conversar e trazê-lo de volta; sem
 * isso, ele luta até cair e se perde no Cinzento (`lostOnDefeat`). O objetivo
 * é tomar o braseiro do portão.
 */
export const C7_STAGE_3: StageDef = {
  id: 'c7s3',
  chapterId: 'c7',
  order: 3,
  name: 'O Portão do Farol do Sol',
  timeOfDay: 'dawn',
  objective: { kind: 'seize', description: 'Acenda o braseiro do portão do Farol do Sol', x: 10, y: 2 },
  map: {
    rows: [
      'hhhhh###LLLL###hhhhh',
      'hhh..#,,,,,,,,#..hhh',
      'hh...##,,,*,,##...hh',
      'h.....#,,,,,,#.....h',
      '......##,,,,##......',
      '..*.....,,,,.....*..',
      '.::.....,,,,.....::.',
      '....R..........R....',
      '..ff....::..::....ff',
      '.......*.....*......',
      'ff..H...==......H.ff',
      'h.......==.........h',
      'hh......==........hh',
      'hhhff...==.....ffhhh',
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
    { characterId: 'lys', faction: 'player', x: 8, y: 13 },
    { characterId: 'brielle', faction: 'player', x: 12, y: 12 },
    { characterId: 'sorrel', faction: 'player', x: 7, y: 11 },
    { characterId: 'iara', faction: 'player', x: 10, y: 11 },
    { characterId: 'runa', faction: 'player', x: 11, y: 11 },
    { characterId: 'vela_guardian', faction: 'player', x: 10, y: 13 },
    { characterId: 'corvin', faction: 'enemy', weaponId: 'cold_flame', x: 9, y: 6, ai: 'stationary' },
    sentinel(8, 4), sentinel(11, 4),
    herald(7, 3), herald(12, 3),
    sniper(7, 1), sniper(12, 1), mage(9, 1),
    hollow(3, 7), hollow(16, 7), hollow(5, 9), hollow(14, 9), hollow(1, 5), hollow(18, 5),
    wolf(0, 8), wolf(19, 7),
    berserker(6, 9), blademaster(12, 9),
  ],
  lostOnDefeat: ['corvin'],
  caches: [
    { x: 4, y: 10, itemId: 'elixir', text: 'Na casa do último vigia, um Elixir com o selo do Farol.' },
    { x: 16, y: 10, weaponId: 'silver_sword', text: 'Pendurada na parede, uma Espada de Prata com o sol gravado no punho.' },
    { x: 4, y: 7, itemId: 'potion' },
    { x: 15, y: 7, armorId: 'chainmail', text: 'Num canto da ruína, uma Cota de Malha dobrada com cuidado.' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'O caminho de luz termina no portão do Farol do Sol. Diante dele, sozinho, com a Chama Fria acesa na mão, o Corvin.' },
    { speakerId: 'corvin', side: 'right', text: 'Eu sabia que vocês viriam. Vocês sempre vêm.', mood: 'sad' },
    { speakerId: 'corvin', side: 'right', text: 'O Cinzento quer a última brasa. Se eu abrir o portão, ele para de sussurrar. Se eu não abrir...', mood: 'neutral' },
    { speakerId: 'aren', side: 'left', text: 'Se você não abrir, a gente abre junto. Corvin, só escuta quem te conhece. Uma vez.', mood: 'neutral' },
    { speakerId: 'narrator', side: 'left', text: '(Quem tiver um laço forte com o Corvin, nível B ou mais, pode conversar com ele ao seu lado.)' },
  ],
  preDialogueFallen: [
    { speakerId: 'narrator', side: 'left', text: 'O caminho de luz termina no portão do Farol do Sol. Diante dele, imóvel, o corpo do Corvin, erguido pelo Cinzento, com a Chama Fria na mão.' },
    { speakerId: 'wren', side: 'left', text: 'Ele não vai responder. Não sobrou ninguém ali pra responder.', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'Então a gente passa por ele. E acende o portão por ele.', mood: 'angry' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'O braseiro do portão pega fogo, e as portas do Farol do Sol se abrem com um som de sino. Lá dentro, uma escada sobe em espiral até a luz.' },
    { speakerId: 'lys', side: 'left', text: 'A Crista está tremendo na mão do Aren. O sol está lá em cima, esperando.', mood: 'surprised' },
    { speakerId: 'aren', side: 'left', text: 'Então vamos subir. Todo mundo que está aqui.', mood: 'neutral' },
  ],
  events: [
    rejoin('aren', [
      { speakerId: 'aren', side: 'left', text: 'Corvin. Lembra da primeira noite, em Brasalva? Você queimou a sopa e disse que era "um experimento".', mood: 'neutral' },
      { speakerId: 'corvin', side: 'right', text: '...Era um experimento. Deu errado.', mood: 'sad' },
      { speakerId: 'aren', side: 'left', text: 'A gente comeu mesmo assim. Todo mundo. É isso que é um time: a gente come a sopa queimada junto.', mood: 'happy' },
      { speakerId: 'corvin', side: 'right', text: 'Eu li que a Crista pode consumir o sol. Fiquei com medo, Aren. E o Cinzento prometeu que o medo acabava.', mood: 'sad' },
      { speakerId: 'aren', side: 'left', text: 'O medo não acaba. Mas fica menor quando é dividido. Volta.', mood: 'neutral' },
      { speakerId: 'narrator', side: 'left', text: 'A Chama Fria estala e fica dourada na mão do Corvin. O cinza escorre da capa dele como chuva.' },
      { speakerId: 'corvin', side: 'right', text: 'Eu volto. E desta vez eu leio os registros em voz alta. Com vocês.', mood: 'happy' },
    ]),
    rejoin('wren', [
      { speakerId: 'wren', side: 'left', text: 'Corvin. Eu baixei o arco. Olha.', mood: 'neutral' },
      { speakerId: 'corvin', side: 'right', text: 'Wren... na aldeia, eu podia ter acertado você. Não consegui.', mood: 'sad' },
      { speakerId: 'wren', side: 'left', text: 'Eu sei. Eu vi. Você me prometeu procurar quem a névoa levou, lembra? A Vela voltou. Agora é a sua vez.', mood: 'sad' },
      { speakerId: 'narrator', side: 'left', text: 'A Chama Fria estala e fica dourada na mão do Corvin. O cinza escorre da capa dele como chuva.' },
      { speakerId: 'corvin', side: 'right', text: 'Com todo o cuidado. E sem nenhum bum. Eu prometi.', mood: 'happy' },
    ]),
    rejoin('kaira', [
      { speakerId: 'kaira', side: 'left', text: 'Você ainda erra a guarda do lado esquerdo. Eu vi daqui.', mood: 'angry' },
      { speakerId: 'corvin', side: 'right', text: 'Então por que não atacou?', mood: 'surprised' },
      { speakerId: 'kaira', side: 'left', text: 'Porque a gente treina junto. E parceiro de treino não se derruba pelas costas. Larga essa chama fria e pega o tomo de verdade.', mood: 'neutral' },
      { speakerId: 'narrator', side: 'left', text: 'A Chama Fria estala e fica dourada na mão do Corvin. O cinza escorre da capa dele como chuva.' },
      { speakerId: 'corvin', side: 'right', text: 'Amanhã cedo, então. Treino. Do lado esquerdo.', mood: 'happy' },
    ]),
    rejoin('lys', [
      { speakerId: 'lys', side: 'left', text: 'Suas mãos estão queimadas de frio, Corvin. Deixa eu ver.', mood: 'sad' },
      { speakerId: 'corvin', side: 'right', text: 'Não tem cura pra isso, Lys. É por dentro.', mood: 'sad' },
      { speakerId: 'lys', side: 'left', text: 'Por dentro também se cura. Devagar, perto do fogo, com gente em volta. Eu já vi acontecer.', mood: 'neutral' },
      { speakerId: 'narrator', side: 'left', text: 'A Chama Fria estala e fica dourada na mão do Corvin. O cinza escorre da capa dele como chuva.' },
      { speakerId: 'corvin', side: 'right', text: 'Então eu fico perto do fogo. Perto de vocês.', mood: 'happy' },
    ]),
    {
      id: 'c7s3-corvin-lost',
      on: 'unitDefeated',
      unitId: 'corvin',
      faction: 'enemy',
      spawns: [],
      dialogue: [
        { speakerId: 'narrator', side: 'left', text: 'O Corvin cai na cinza do portão. A névoa o recolhe devagar, e desta vez não o devolve. O lugar dele no chão fica frio.' },
        { speakerId: 'wren', side: 'left', text: 'Corvin...! Não. Não assim.', mood: 'sad' },
      ],
    },
    {
      id: 'c7s3-guard',
      on: 'turnStart',
      turn: 3,
      spawns: [herald(0, 6, 13, 'aggressive'), herald(19, 6, 13, 'aggressive'), hollow(2, 3), hollow(17, 3)],
      dialogue: [{ speakerId: 'vela_guardian', side: 'left', text: 'O Cinzento sabe que estamos no portão. Ele manda tudo o que tem!', mood: 'surprised' }],
    },
  ],
};
