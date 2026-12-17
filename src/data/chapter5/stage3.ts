import type { StageDef, UnitPlacement } from '../types';
import { DEFAULT_LEGEND } from '../terrain';

const wolf = (x: number, y: number, level = 14, ai: UnitPlacement['ai'] = 'aggressive'): UnitPlacement => ({
  classId: 'frost_wolf', weaponId: 'frost_fangs', faction: 'enemy', x, y, level, ai,
});
const sniper = (x: number, y: number, level = 8): UnitPlacement => ({
  classId: 'sniper', weaponId: 'steel_bow', faction: 'enemy', x, y, level, ai: 'guard',
});
const knight = (x: number, y: number, level = 8): UnitPlacement => ({
  classId: 'bastion', weaponId: 'steel_lance', faction: 'enemy', x, y, level, ai: 'guard',
});

/** Cap. 5, Fase 3 — A Ponte de Gelo: a primeira névoa; o Mestre da Matilha guarda a saída da ponte. */
export const C5_STAGE_3: StageDef = {
  id: 'c5s3',
  chapterId: 'c5',
  order: 3,
  name: 'A Ponte de Gelo',
  timeOfDay: 'dusk',
  fog: true,
  objective: { kind: 'seize', description: 'Tome a saída da ponte (derrote o Mestre da Matilha)', x: 18, y: 7 },
  map: {
    rows: [
      'hhsssfss~~~~~~ssshhh',
      'hsR*sss~~iii~~~sss#h',
      'ssss.s~~iiiiii~~ss#h',
      'ss..ss~iiii~~iii~s.R',
      's...s~~ii~~~~~ii~~ss',
      '.....~~iii~~~ii~~*.s',
      '..*..bbbbb*bbbbbb..#',
      '=====bbbbbbbbbbbb=G#',
      '.....~~~ii~~~ii~~*.#',
      's...s~~iii~~~ii~~.ss',
      'ss..ss~iiiii~iii~sss',
      'ssss.s~~~iii~~~~sssh',
      'hsR*sss~~~~~~~~ss#hh',
      'hhsssfsss~~~~~sssshh',
    ],
    legend: DEFAULT_LEGEND,
  },
  units: [
    { characterId: 'aren', faction: 'player', x: 1, y: 7 },
    { characterId: 'mira', faction: 'player', x: 0, y: 6 },
    { characterId: 'hadric', faction: 'player', x: 2, y: 7 },
    { characterId: 'kaira', faction: 'player', x: 1, y: 8 },
    { characterId: 'ilian', faction: 'player', x: 0, y: 8 },
    { characterId: 'wren', faction: 'player', x: 1, y: 6 },
    { characterId: 'lys', faction: 'player', x: 0, y: 7 },
    { characterId: 'corvin', faction: 'player', x: 2, y: 8 },
    { characterId: 'brielle', faction: 'player', x: 3, y: 7 },
    { characterId: 'sorrel', faction: 'player', x: 0, y: 5 },
    { characterId: 'iara', faction: 'player', x: 2, y: 5 },
    { characterId: 'runa', faction: 'player', x: 1, y: 5 },
    { characterId: 'vargo', faction: 'enemy', x: 18, y: 7, ai: 'stationary', boss: true },
    knight(17, 6), knight(18, 8),
    sniper(14, 5), sniper(14, 9),
    wolf(9, 2), wolf(13, 3), wolf(8, 10), wolf(14, 10), wolf(15, 4, 14, 'guard'),
    { classId: 'archmage', weaponId: 'flare_tome', faction: 'enemy', x: 18, y: 3, level: 8, ai: 'guard' },
    { classId: 'hollow', weaponId: 'claws', faction: 'enemy', x: 18, y: 10, level: 15, ai: 'aggressive' },
  ],
  caches: [
    { x: 2, y: 1, itemId: 'elixir', text: 'Num abrigo de pedra desabado, um Elixir esquecido por algum viajante.' },
    { x: 2, y: 12, armorId: 'chainmail', text: 'Entre as pedras do abrigo, uma Cota de Malha coberta de geada.' },
    { x: 19, y: 3, weaponId: 'silver_lance', text: 'Na ruína além da ponte, uma Lança de Prata cravada no gelo.' },
  ],
  preDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'A ponte de pedra atravessa um lago congelado. No fim da tarde, a névoa sobe do gelo e engole tudo o que está a mais de três passos.' },
    { speakerId: 'runa', side: 'left', text: 'A névoa do Cinzento. Dentro dela, a gente só vê quem está perto. Fiquem juntos e sigam os braseiros.' },
    { speakerId: 'vargo', side: 'right', text: 'Bem-vindos à minha ponte. Vocês não me veem. Eu vejo vocês. A névoa me conta tudo.', mood: 'happy' },
    { speakerId: 'corvin', side: 'left', text: '(Essa voz... é a mesma do vento. Ela sabe o meu nome.)', mood: 'sad' },
    { speakerId: 'aren', side: 'left', text: 'Pela ponte, juntos. Ninguém se perde nessa névoa!', mood: 'angry' },
  ],
  postDialogue: [
    { speakerId: 'narrator', side: 'left', text: 'O Mestre da Matilha cai no gelo. Os lobos param, piscam, e o cinza escorre dos olhos deles como água.' },
    { speakerId: 'runa', side: 'left', text: 'Eles voltaram... Eles lembram de mim!', mood: 'happy' },
    { speakerId: 'corvin', side: 'left', text: 'Antes de cair, ele disse "a voz vai achar outro". Outro o quê?', mood: 'surprised' },
    { speakerId: 'runa', side: 'left', text: 'Outro que escute. Vamos. O Farol da Geada fica no alto, depois das ruínas dos primeiros portadores.', mood: 'neutral' },
  ],
  events: [
    {
      id: 'c5s3-ambush',
      on: 'turnStart',
      turn: 4,
      spawns: [wolf(5, 0), wolf(5, 13)],
      dialogue: [{ speakerId: 'runa', side: 'left', text: 'Uivos atrás de nós! Eles vieram pela margem, escondidos na névoa!', mood: 'surprised' }],
    },
  ],
};
