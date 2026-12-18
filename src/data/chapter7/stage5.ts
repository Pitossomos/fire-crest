import type { DialogueLine, StageDef } from '../types';
import { DEFAULT_LEGEND } from '../terrain';
import { blademaster, berserker, herald, hollow, mage, sentinel, sniper } from './units';

/** A vitória: o sol volta, com ou sem o Corvin. */
const SUNRISE: DialogueLine[] = [
  { speakerId: 'narrator', side: 'left', text: 'A Crista na mão do Aren se abre como uma flor de fogo. As sete brasas sobem juntas, giram uma vez em volta da torre e se fundem no alto do Farol do Sol.' },
  { speakerId: 'narrator', side: 'left', text: 'Pela primeira vez desde a Chuva de Brasas, o sol nasce inteiro sobre Aldrenn. Lá embaixo, um por um, os Esvaídos piscam, olham para as próprias mãos e lembram o próprio nome.' },
];
const THE_END: DialogueLine = { speakerId: 'narrator', side: 'left', text: 'Fim do Capítulo 7 — O Último Farol.' };

/**
 * Cap. 7, Fase 5 — O Coração do Sol: o avatar do Cinzento, chefe final, no
 * alto do último Farol, numa forma de gente feita de cinza. A névoa enche a
 * sala; os braseiros e a luz da Crista abrem caminho. Vencer acende os Sete
 * Faróis e leva ao final do jogo.
 */
export const C7_STAGE_5: StageDef = {
  id: 'c7s5',
  chapterId: 'c7',
  order: 5,
  name: 'O Coração do Sol',
  timeOfDay: 'dusk',
  fog: true,
  bossTheme: 'avatar',
  objective: { kind: 'boss', description: 'Derrote o avatar do Cinzento', targetId: 'cinzento' },
  map: {
    rows: [
      'hhhh###,,,,,,###hhhh',
      'hhh##,,P,,,,P,,##hhh',
      'hh##,,,,,,,,,,,,##hh',
      'h#*,,,,,,,,,,,,,,*#h',
      '#R,,,P,,,,,,,,P,,,R#',
      '#,,,,,,,,,,,,,,,,,,#',
      '#,,,###,,,,,,###,,,#',
      '#,,,,,,,,*,,,,,,,,,#',
      '#,P,,,,,,,,,,,,,,P,#',
      '#,,,,,,,,,,,,,,,,,,#',
      '#,*,,,,##,,##,,,,*,#',
      '#R,,,,,,,,,,,,,,,,,#',
      '#,,,,,,,,,,,,,,,,,,#',
      '#####,,,,,,,,,,#####',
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
    // Só sobe quem voltou: ausente ou perdido, o Corvin não está aqui.
    { characterId: 'corvin', faction: 'player', x: 12, y: 13 },
    { characterId: 'cinzento', faction: 'enemy', x: 9, y: 1, ai: 'stationary', boss: true },
    sentinel(8, 3), sentinel(11, 3),
    herald(6, 2), herald(13, 2), mage(3, 4), mage(16, 4),
    sniper(7, 0), sniper(12, 0),
    hollow(2, 7), hollow(17, 7), hollow(4, 9), hollow(15, 9), hollow(9, 6), hollow(10, 6),
    berserker(6, 5), blademaster(13, 5),
  ],
  caches: [
    { x: 1, y: 4, itemId: 'elixir', text: 'Entre as pedras caídas, um Elixir que ainda brilha.' },
    { x: 18, y: 4, weaponId: 'silver_bow', text: 'Na ruína do altar, um Arco de Prata deixado por um dos primeiros portadores.' },
    { x: 1, y: 11, itemId: 'potion' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'O coração do Farol do Sol é uma sala redonda, sem teto, aberta para um céu cinzento. No centro, onde a última brasa devia queimar, uma figura de cinza se levanta.' },
    { speakerId: 'cinzento', side: 'right', text: 'Seis Faróis. Seis vezes vocês me empurraram de volta. Cansei de empurrar de volta.', mood: 'neutral' },
    { speakerId: 'cinzento', side: 'right', text: 'Olhem o meu rosto. Tem um pedaço de cada um que eu levei. Não querem ficar com eles? Aqui dentro não dói.', mood: 'happy' },
    { speakerId: 'aren', side: 'left', text: 'Dói lembrar deles. É por isso que a gente lembra. Devolve.', mood: 'angry' },
    { speakerId: 'hadric', side: 'left', text: 'Formação! Todos juntos, como em Brasalva!', mood: 'angry' },
  ],
  dialogueVariants: [
    {
      characterId: 'corvin',
      fates: ['active'],
      preDialogue: [
        { speakerId: 'narrator', side: 'left', text: 'O coração do Farol do Sol é uma sala redonda, sem teto, aberta para um céu cinzento. No centro, onde a última brasa devia queimar, uma figura de cinza se levanta.' },
        { speakerId: 'cinzento', side: 'right', text: 'Meu arauto. Você me trouxe o portador, como prometeu. Só que de pé.', mood: 'happy' },
        { speakerId: 'corvin', side: 'left', text: 'Eu prometi um monte de coisa para você. Mentira, todas. Eu aprendi com quem mente melhor.', mood: 'angry' },
        { speakerId: 'cinzento', side: 'right', text: 'Olhem o meu rosto. Tem um pedaço de cada um que eu levei. Aqui dentro não dói.', mood: 'neutral' },
        { speakerId: 'aren', side: 'left', text: 'Dói lembrar deles. É por isso que a gente lembra. Devolve.', mood: 'angry' },
      ],
      postDialogue: [
        { speakerId: 'cinzento', side: 'right', text: 'Vocês... dividem o frio. Eu não sabia que dava para dividir.', mood: 'surprised' },
        ...SUNRISE,
        { speakerId: 'corvin', side: 'left', text: 'Está escrito errado nos registros. A Crista não consome o sol. Ela só precisava de gente o bastante segurando.', mood: 'happy' },
        { speakerId: 'aren', side: 'left', text: 'Então escreve certo. Com a gente do lado.', mood: 'happy' },
        THE_END,
      ],
    },
  ],
  postDialogue: [
    { speakerId: 'cinzento', side: 'right', text: 'Vocês... dividem o frio. Eu não sabia que dava para dividir.', mood: 'surprised' },
    ...SUNRISE,
    { speakerId: 'wren', side: 'left', text: 'Se o Corvin estivesse aqui, ia querer anotar tudo isso.', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'A gente anota por ele. E conta para quem voltar.', mood: 'neutral' },
    THE_END,
  ],
  events: [
    {
      id: 'c7s5-mist',
      on: 'turnStart',
      turn: 3,
      spawns: [herald(1, 5, 13, 'aggressive'), herald(18, 5, 13, 'aggressive'), hollow(2, 3), hollow(17, 3)],
      dialogue: [{ speakerId: 'cinzento', side: 'right', text: 'Venham, meus. Tragam a névoa. Apaguem as chamas pequenas primeiro.', mood: 'angry' }],
    },
    {
      id: 'c7s5-below',
      on: 'turnStart',
      turn: 5,
      spawns: [hollow(5, 13), hollow(14, 13), hollow(1, 11)],
      dialogue: [{ speakerId: 'vela_guardian', side: 'left', text: 'Estão subindo pela escada! Não olhem para trás: o coração está na frente!', mood: 'surprised' }],
    },
  ],
};
