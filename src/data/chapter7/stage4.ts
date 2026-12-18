import type { DialogueLine, EventTrigger, StageDef } from '../types';
import { DEFAULT_LEGEND } from '../terrain';
import { berserker, blademaster, herald, hollow, mage, sentinel, sniper } from './units';

/** Segunda chance: com laço B ou mais, quem conversa traz o Corvin de volta. */
function rejoin(heroId: string, lines: DialogueLine[]): EventTrigger {
  return {
    id: `c7s4-rejoin-${heroId}`, on: 'talk', unitId: heroId, otherUnitId: 'corvin',
    rejoinId: 'corvin', minBond: 2, spawns: [], dialogue: lines,
  };
}

/** No Clássico, com o Corvin Esvaído: a conversa vira despedida e o deixa descansar. */
function farewell(heroId: string, lines: DialogueLine[]): EventTrigger {
  return {
    id: `c7s4-farewell-${heroId}`, on: 'talk', unitId: heroId, otherUnitId: 'corvin',
    farewellId: 'corvin', spawns: [], dialogue: lines,
  };
}

const RETURNS: DialogueLine = {
  speakerId: 'narrator', side: 'left',
  text: 'A Chama Fria estala e fica dourada na mão do Corvin. O cinza escorre da capa dele como chuva, e a escada inteira fica mais quente.',
};
const RESTS: DialogueLine = {
  speakerId: 'narrator', side: 'left',
  text: 'O Corvin Esvaído baixa a Chama Fria. Por um instante, os olhos dele têm cor. Depois a cinza se desfaz devagar, como neve no sol.',
};

/**
 * Cap. 7, Fase 4 — A Escada do Sol: a espiral que sobe até o coração do
 * Farol. O Corvin, se ainda está do outro lado, espera no meio da escada: é a
 * última chance de trazê-lo de volta (laço B ou mais). Sem isso, ele luta até
 * cair e se perde no Cinzento. No Clássico, com o Corvin Esvaído, a conversa é
 * uma despedida. O objetivo é chegar ao braseiro do topo.
 */
export const C7_STAGE_4: StageDef = {
  id: 'c7s4',
  chapterId: 'c7',
  order: 4,
  name: 'A Escada do Sol',
  timeOfDay: 'day',
  objective: { kind: 'seize', description: 'Chegue ao braseiro no alto da escada', x: 9, y: 0 },
  map: {
    rows: [
      'hhh#,,,,,*,,,,,#hhhh',
      'hh##,,P,,,,,P,,##hhh',
      'h#,,,,,,,,,,,,,,,,#h',
      '#,,,,##########,,,,#',
      '#R,P,,,,,,,,,,,,P,R#',
      '#,*,,,,,,,,,,,,,,*,#',
      '#,,,,,,,####,,,,,,,#',
      '######,,,,,,,,######',
      '#,,,,,,,,,,,,,,,,,,#',
      '#,P,,,,,,,,,,,,,,P,#',
      '#R,,,,,,,,,,,,,,,,R#',
      '#,,,,###,,,,###,,,,#',
      '#,,,,,,,,,,,,,,,,,,#',
      '####,,,,,,,,,,,,####',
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
    { characterId: 'sorrel', faction: 'player', x: 6, y: 12 },
    { characterId: 'iara', faction: 'player', x: 10, y: 13 },
    { characterId: 'runa', faction: 'player', x: 11, y: 13 },
    { characterId: 'vela_guardian', faction: 'player', x: 7, y: 13 },
    // De volta ao time (pela conversa no portão), o Corvin sobe com todo mundo;
    // ainda do outro lado, espera no meio da escada.
    { characterId: 'corvin', faction: 'player', x: 12, y: 13 },
    { characterId: 'corvin', faction: 'enemy', weaponId: 'cold_flame', x: 9, y: 5, ai: 'stationary' },
    sentinel(7, 7), sentinel(12, 7), sentinel(2, 3), sentinel(17, 3),
    herald(3, 4), herald(16, 4),
    sniper(7, 1), sniper(12, 1), mage(9, 2),
    hollow(2, 8), hollow(17, 8), hollow(4, 10), hollow(15, 10), hollow(9, 8),
    berserker(5, 5), blademaster(14, 5),
  ],
  lostOnDefeat: ['corvin'],
  caches: [
    { x: 1, y: 4, itemId: 'elixir', text: 'Num nicho da parede em ruínas, um Elixir com o selo do sol.' },
    { x: 18, y: 4, weaponId: 'silver_axe', text: 'Encostado no entulho, um Machado de Prata, quente ao toque.' },
    { x: 1, y: 10, itemId: 'potion' },
    { x: 18, y: 10, armorId: 'plate', text: 'Debaixo dos degraus caídos, uma Armadura de Placas com o sol gravado no peito.' },
  ],
  // O Corvin ainda do outro lado, vivo: a última chance.
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'A escada do Farol do Sol sobe em espiral, e a luz lá de cima desce degrau por degrau. No meio do caminho, de costas para a luz, o Corvin.' },
    { speakerId: 'corvin', side: 'right', text: 'Vocês passaram pelo portão. Eu não consegui fechar. Talvez eu não quisesse.', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'Então não fecha a escada também. Sobe com a gente.', mood: 'neutral' },
    { speakerId: 'corvin', side: 'right', text: 'O Cinzento está lá em cima, Aren. Ele me ouve. Se eu der um passo para o lado de vocês, ele sabe.', mood: 'sad' },
    { speakerId: 'narrator', side: 'left', text: '(Última chance: quem tiver um laço forte com o Corvin, nível B ou mais, pode conversar com ele ao seu lado.)' },
  ],
  // No Clássico, com o Corvin caído antes da traição: o corpo dele, erguido pelo Cinzento.
  preDialogueFallen: [
    { speakerId: 'narrator', side: 'left', text: 'A escada do Farol do Sol sobe em espiral. No meio do caminho, imóvel, o Corvin Esvaído, com a Chama Fria acesa na mão.' },
    { speakerId: 'wren', side: 'left', text: 'Ele ainda está aqui. O Cinzento não deixa ele ir embora.', mood: 'sad' },
    { speakerId: 'lys', side: 'left', text: 'Quem conhecia ele pode se despedir. Às vezes é só isso que eles esperam.', mood: 'sad' },
  ],
  dialogueVariants: [
    {
      characterId: 'corvin',
      fates: ['active'],
      preDialogue: [
        { speakerId: 'narrator', side: 'left', text: 'A escada do Farol do Sol sobe em espiral, e a luz lá de cima desce degrau por degrau, quente como um fogão de casa.' },
        { speakerId: 'corvin', side: 'left', text: 'Eu subi essa escada no sonho. Toda noite, desde o Farol da Geada. Sozinho.', mood: 'sad' },
        { speakerId: 'kaira', side: 'left', text: 'Pois hoje não. Fica do meu lado esquerdo.', mood: 'happy' },
        { speakerId: 'corvin', side: 'left', text: 'O Cinzento sabe que eu voltei. Ele vai mandar tudo o que tem escada abaixo.', mood: 'neutral' },
      ],
      postDialogue: [
        { speakerId: 'narrator', side: 'left', text: 'O braseiro do alto da escada pega fogo. Uma porta de luz se abre: o coração do Farol do Sol, onde o Cinzento espera.' },
        { speakerId: 'corvin', side: 'left', text: 'É ali. Ele está com a forma de gente que eu vi nos registros. Feita de cinza, com o rosto de todos que levou.', mood: 'neutral' },
        { speakerId: 'aren', side: 'left', text: 'Então vamos devolver os rostos. Todos juntos.', mood: 'neutral' },
      ],
    },
    {
      // Perdido no Cinzento, ou de volta no portão e caído depois (Clássico): ninguém na escada.
      characterId: 'corvin',
      fates: ['lost', 'fallen'],
      preDialogue: [
        { speakerId: 'narrator', side: 'left', text: 'A escada do Farol do Sol sobe em espiral, e a luz lá de cima desce degrau por degrau. Ninguém espera no meio do caminho.' },
        { speakerId: 'wren', side: 'left', text: 'Eu ainda procuro ele em cada sombra da escada.', mood: 'sad' },
        { speakerId: 'aren', side: 'left', text: 'Eu também. Vamos subir. Ele ia querer ver o sol.', mood: 'sad' },
      ],
      postDialogue: [
        { speakerId: 'narrator', side: 'left', text: 'O braseiro do alto da escada pega fogo. Uma porta de luz se abre: o coração do Farol do Sol, onde o Cinzento espera.' },
        { speakerId: 'aren', side: 'left', text: 'Lá dentro está quem levou o Corvin. Vamos terminar isso.', mood: 'angry' },
      ],
    },
  ],
  // O Corvin ainda ausente no fim: ninguém o trouxe, e ninguém o derrubou.
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'O braseiro do alto da escada pega fogo. Uma porta de luz se abre: o coração do Farol do Sol, onde o Cinzento espera.' },
    { speakerId: 'narrator', side: 'left', text: 'Lá embaixo, o Corvin fica parado na escada, sem subir e sem descer, com a Chama Fria apagando devagar na mão.' },
    { speakerId: 'wren', side: 'left', text: 'Ele não veio. Mas também não nos atacou pelas costas.', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'Então ainda tem alguma coisa dele ali. Depois do Cinzento, a gente volta para buscar.', mood: 'neutral' },
  ],
  postDialogueFallen: [
    { speakerId: 'narrator', side: 'left', text: 'O braseiro do alto da escada pega fogo. Uma porta de luz se abre: o coração do Farol do Sol, onde o Cinzento espera.' },
    { speakerId: 'wren', side: 'left', text: 'Ele descansou, Aren. Eu vi. No fim, os olhos dele tinham cor.', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'Então agora é com quem fez isso com ele. Vamos.', mood: 'angry' },
  ],
  events: [
    rejoin('aren', [
      { speakerId: 'aren', side: 'left', text: 'Corvin. No portão você não ouviu. Agora escuta: eu não vou subir sem você.', mood: 'neutral' },
      { speakerId: 'corvin', side: 'right', text: 'E se a Crista consumir o sol? Eu li, Aren. Está escrito.', mood: 'sad' },
      { speakerId: 'aren', side: 'left', text: 'Então a gente reescreve. Você é o único aqui que sabe ler aquilo direito.', mood: 'happy' },
      RETURNS,
      { speakerId: 'corvin', side: 'right', text: 'Eu vou ler em voz alta. Lá em cima. Com vocês.', mood: 'happy' },
    ]),
    rejoin('wren', [
      { speakerId: 'wren', side: 'left', text: 'Eu prometi à Vela que achava ela. Achei. Agora eu te prometo a mesma coisa.', mood: 'sad' },
      { speakerId: 'corvin', side: 'right', text: 'Wren... eu não mereço ser achado.', mood: 'sad' },
      { speakerId: 'wren', side: 'left', text: 'Ninguém merece. A gente acha mesmo assim. Vem.', mood: 'neutral' },
      RETURNS,
      { speakerId: 'corvin', side: 'right', text: 'Sem nenhum bum. Eu prometi.', mood: 'happy' },
    ]),
    rejoin('kaira', [
      { speakerId: 'kaira', side: 'left', text: 'Corvin! As luvas que eu fiz ainda estão nas suas mãos. Então ainda são minhas, e eu quero de volta. Com você dentro.', mood: 'angry' },
      { speakerId: 'corvin', side: 'right', text: '...Isso nem faz sentido, Kaira.', mood: 'surprised' },
      { speakerId: 'kaira', side: 'left', text: 'Faz pra mim. Larga essa chama fria. Treino amanhã. Lado esquerdo.', mood: 'happy' },
      RETURNS,
      { speakerId: 'corvin', side: 'right', text: 'Lado esquerdo. Eu vou errar de novo.', mood: 'happy' },
    ]),
    rejoin('lys', [
      { speakerId: 'lys', side: 'left', text: 'Eu também ouvi uma voz que prometia paz, Corvin. Saí da Ordem com as mãos tremendo. Ainda tremem às vezes.', mood: 'sad' },
      { speakerId: 'corvin', side: 'right', text: 'E como você aguenta?', mood: 'sad' },
      { speakerId: 'lys', side: 'left', text: 'Perto do fogo. Com gente em volta. É o único remédio que funciona.', mood: 'neutral' },
      RETURNS,
      { speakerId: 'corvin', side: 'right', text: 'Então eu fico perto do fogo.', mood: 'happy' },
    ]),
    farewell('aren', [
      { speakerId: 'aren', side: 'left', text: 'Corvin. Eu sei que você não está mais aí. Mas, se estiver um pouco: obrigado pela sopa queimada. E por tudo.', mood: 'sad' },
      RESTS,
    ]),
    farewell('wren', [
      { speakerId: 'wren', side: 'left', text: 'Pode ir, Corvin. Eu cuido do fogo agora. Com pedra molhada, do jeito que você ensinou.', mood: 'sad' },
      RESTS,
    ]),
    farewell('kaira', [
      { speakerId: 'kaira', side: 'left', text: 'Você nunca acertou a guarda do lado esquerdo. Tudo bem. Agora eu cuido desse lado pra sempre.', mood: 'sad' },
      RESTS,
    ]),
    farewell('lys', [
      { speakerId: 'lys', side: 'left', text: 'Descansa, Corvin. Perto do fogo. Ninguém mais vai te chamar no frio.', mood: 'sad' },
      RESTS,
    ]),
    {
      id: 'c7s4-corvin-lost',
      on: 'unitDefeated',
      unitId: 'corvin',
      faction: 'enemy',
      spawns: [],
      dialogue: [
        { speakerId: 'narrator', side: 'left', text: 'O Corvin cai nos degraus. A névoa sobe pela escada, o recolhe devagar e desce de volta, levando-o junto.' },
        { speakerId: 'wren', side: 'left', text: 'Não... Corvin!', mood: 'sad' },
      ],
    },
    {
      id: 'c7s4-descent',
      on: 'turnStart',
      turn: 3,
      spawns: [herald(4, 2, 13, 'aggressive'), herald(15, 2, 13, 'aggressive'), hollow(1, 4), hollow(18, 4)],
      dialogue: [{ speakerId: 'vela_guardian', side: 'left', text: 'Estão descendo a escada! O Cinzento sabe que estamos subindo.', mood: 'surprised' }],
    },
    {
      id: 'c7s4-below',
      on: 'turnStart',
      turn: 5,
      spawns: [hollow(4, 13), hollow(15, 13)],
      dialogue: [{ speakerId: 'runa', side: 'left', text: 'Tem mais subindo atrás da gente. Não dá pra parar!', mood: 'angry' }],
    },
  ],
};
