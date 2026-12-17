import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const hollow = (x: number, y: number, level = 16): UnitPlacement => ({
  classId: 'hollow', weaponId: 'claws', faction: 'enemy', x, y, level, ai: 'aggressive',
});
const herald = (x: number, y: number, level = 10, ai: UnitPlacement['ai'] = 'guard'): UnitPlacement => ({
  classId: 'grey_herald', weaponId: 'eclipse_tome', faction: 'enemy', x, y, level, ai,
});
const sentinel = (x: number, y: number, level = 14): UnitPlacement => ({
  classId: 'ash_sentinel', weaponId: 'steel_axe', faction: 'enemy', x, y, level, ai: 'guard',
});

/**
 * Cap. 6, Fase 3 — O Santuário da Vela: a mestra da Wren, meio desperta da
 * névoa, vaga perto da entrada do santuário. A conversa da Wren a traz de
 * volta; o resto do santuário precisa ser limpo.
 */
export const C6_STAGE_3: StageDef = {
  id: 'c6s3',
  chapterId: 'c6',
  order: 3,
  name: 'O Santuário da Vela',
  timeOfDay: 'night',
  fog: true,
  objective: { kind: 'rout', description: 'Limpe o santuário dos servos da névoa' },
  map: {
    rows: [
      'ffffhhh#######hhhfff',
      'ff....h#,,,,,#h....f',
      'f..*...#,P,P,#...*.f',
      '.......#,,,,,#......',
      '..R....##,,,##....R.',
      '.........,,,........',
      '..f.....P,,,P.....f.',
      '.ff.....,,,,,.....ff',
      '..f..*..,,,,,..*..f.',
      '.......,,,,,,,......',
      'R......,,P,P,,.....R',
      'ff......=====......f',
      'fff.....=====.....ff',
      'fffff..=======.fffff',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 10, y: 12 },
    { characterId: 'mira', faction: 'player', x: 9, y: 12 },
    { characterId: 'hadric', faction: 'player', x: 10, y: 11 },
    { characterId: 'kaira', faction: 'player', x: 11, y: 12 },
    { characterId: 'ilian', faction: 'player', x: 9, y: 13 },
    { characterId: 'wren', faction: 'player', x: 8, y: 11 },
    { characterId: 'lys', faction: 'player', x: 11, y: 13 },
    { characterId: 'brielle', faction: 'player', x: 8, y: 12 },
    { characterId: 'sorrel', faction: 'player', x: 12, y: 12 },
    { characterId: 'iara', faction: 'player', x: 10, y: 13 },
    { characterId: 'runa', faction: 'player', x: 9, y: 11 },
    { characterId: 'vela_guardian', faction: 'ally', x: 6, y: 10, ai: 'stationary' },
    hollow(3, 4), hollow(16, 4), hollow(3, 6), hollow(15, 8), hollow(2, 1), hollow(17, 1),
    herald(8, 1), herald(12, 1), herald(5, 2, 11, 'aggressive'), herald(15, 2, 11, 'aggressive'),
    sentinel(9, 4), sentinel(11, 4), sentinel(10, 7),
  ],
  caches: [
    { x: 2, y: 4, itemId: 'elixir', text: 'Entre as pedras do muro, um Elixir deixado como oferenda.' },
    { x: 18, y: 4, weaponId: 'radiant_tome', text: 'Num nicho do santuário, um Tomo Radiante coberto de cinza.' },
    { x: 0, y: 10, armorId: 'chainmail', text: 'Sob as pedras caídas, uma Cota de Malha de guarda do bosque.' },
    { x: 19, y: 10, itemId: 'potion' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'O santuário da Guardiã do Bosque fica no fundo do vale, cercado de árvores mortas. No altar arde uma chama que não esquenta. Perto da entrada, uma figura de cabelo cinza anda em círculos.' },
    { speakerId: 'wren', side: 'left', text: 'É ela. É a Vela. Aquela era a Vela Mortiça no bosque, mas... os olhos dela piscam. Ela está lutando com a névoa.', mood: 'surprised' },
    { speakerId: 'hadric', side: 'left', text: 'Então ainda tem alguém lá dentro. Fala com ela, menina. A gente segura o resto.', mood: 'neutral' },
    { speakerId: 'aren', side: 'left', text: 'Ninguém ataca a guardiã. Wren, vai até ela. O resto, comigo: o santuário inteiro ainda é da névoa.', mood: 'angry' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'Quando o último servo da névoa cai, a chama fria do altar se apaga, e uma chama de verdade, pequena e amarela, acende no lugar.' },
    { speakerId: 'wren', side: 'left', text: 'A gente vai até o Farol da Névoa. O Corvin está lá, com a brasa.', mood: 'neutral' },
    { speakerId: 'aren', side: 'left', text: 'E a gente vai trazer os dois de volta: a brasa e ele.', mood: 'happy' },
  ],
  events: [
    {
      id: 'c6s3-wren-vela',
      on: 'talk',
      unitId: 'wren',
      otherUnitId: 'vela_guardian',
      recruitId: 'vela_guardian',
      spawns: [],
      dialogue: [
        { speakerId: 'wren', side: 'left', text: 'Vela. Sou eu. A menina que fechava o olho esquerdo.', mood: 'sad' },
        { speakerId: 'vela_guardian', side: 'right', text: 'Wren...? Não. A névoa disse que a Wren morreu no incêndio do bosque.', mood: 'sad' },
        { speakerId: 'wren', side: 'left', text: 'A névoa mente. Olha: o polegar por fora, como você ensinou.', mood: 'neutral' },
        { speakerId: 'narrator', side: 'left', text: 'A Crista de Aren brilha no fundo do santuário. O cinza escorre do cabelo da guardiã como água, e por baixo dele aparece o dourado.' },
        { speakerId: 'vela_guardian', side: 'right', text: 'Eu me lembro. Do bosque, das flechas, do seu nome. Wren. Me deixa lutar do seu lado.', mood: 'happy' },
      ],
    },
    {
      id: 'c6s3-guard',
      on: 'turnStart',
      turn: 3,
      spawns: [hollow(0, 7), hollow(19, 7), herald(10, 0, 11, 'aggressive')],
      dialogue: [{ speakerId: 'lys', side: 'left', text: 'A névoa está chamando reforços. Ela não quer soltar a Vela!', mood: 'angry' }],
    },
  ],
};
