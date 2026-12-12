import type { CharacterDef } from './types';
import { stats } from './stats';

export const CHARACTERS: Record<string, CharacterDef> = {
  // --- Heróis ---
  aren: {
    id: 'aren', hair: '#5fb4ff', name: 'Aren Valdris', title: 'Vigia de Brasalva', classId: 'bearer', level: 1,
    stats: stats(22, 6, 2, 6, 7, 6, 6, 2), growths: stats(75, 50, 15, 50, 50, 55, 35, 25),
    weaponId: 'iron_sword', items: ['potion'],
    bio: 'Jovem vigia da vila fronteiriça de Brasalva. A Crista de Fogo despertou em sua mão na noite do ataque.',
    look: { hairStyle: 'swept', skin: '#f0c8a0', eyes: '#2f5f9e', outfit: '#3f6fd8', trim: '#ffb347' },
  },
  mira: {
    id: 'mira', hair: '#a05ad8', name: 'Mira Tolven', title: 'Mercenária', classId: 'swordfighter', level: 2,
    stats: stats(20, 5, 0, 10, 11, 5, 4, 1), growths: stats(60, 40, 5, 60, 65, 45, 20, 25),
    weaponId: 'iron_sword', items: ['potion'],
    bio: 'Amiga de infância de Aren. Endividada até o pescoço, sarcástica e leal até o fim.',
    look: { hairStyle: 'ponytail', skin: '#e8b890', eyes: '#5a3a7a', outfit: '#5a4668', trim: '#c9d1d9' },
  },
  hadric: {
    id: 'hadric', hair: '#ecebf2', name: 'Sir Hadric Moor', title: 'Guardião do Farol', classId: 'lancer', level: 5,
    stats: stats(28, 9, 0, 6, 4, 4, 12, 2), growths: stats(60, 30, 0, 25, 15, 20, 35, 10),
    weaponId: 'iron_lance', items: ['potion'],
    bio: 'O último cavaleiro do Farol de Brasalva. Sabe mais sobre a origem de Aren do que admite.',
    look: { hairStyle: 'short', skin: '#e0b48c', eyes: '#4a5a6a', outfit: '#4a5a7a', beardColor: '#ecebf2', accessories: ['beard', 'pauldrons'] },
  },
  kaira: {
    id: 'kaira', hair: '#4fc96a', name: 'Kaira Forjaluz', title: 'Ferreira de Brasalva', classId: 'axefighter', level: 2,
    stats: stats(27, 8, 0, 6, 6, 4, 6, 1), growths: stats(85, 55, 0, 40, 35, 35, 30, 15),
    weaponId: 'iron_axe', items: ['potion'],
    bio: 'Ferreira de Brasalva, braços largos e pavio curto. Protege Aren como a um irmão mais novo — e jura que foi ela quem amolou a Lâmina de Brasa.',
    look: { hairStyle: 'bun', skin: '#c88a5a', eyes: '#3a2a20', outfit: '#8a5a32', accent: '#d0a040', accessories: ['bandana'] },
  },
  ilian: {
    id: 'ilian', hair: '#ffb02e', name: 'Ilian Solvarr', title: 'Guardião do Santuário', classId: 'lightmage', level: 2,
    stats: stats(18, 0, 7, 7, 7, 7, 2, 7), growths: stats(50, 0, 55, 50, 45, 50, 15, 50),
    weaponId: 'sun_tome', items: ['potion'],
    bio: 'Último guardião de um santuário do sol à beira da ponte de Thornmere. Guarda as orações de luz que a Ordem do Ocaso tenta apagar.',
    look: { hairStyle: 'long', skin: '#8a5a3a', eyes: '#e0a020', outfit: '#e9e2cc', trim: '#ffd34d', accent: '#ff8a1f', accessories: ['circlet'] },
  },
  wren: {
    id: 'wren', hair: '#6f8f3a', name: 'Wren', title: 'Caçadora do Bosque', classId: 'archer', level: 3,
    stats: stats(19, 6, 0, 9, 8, 5, 4, 2), growths: stats(60, 45, 0, 60, 50, 40, 20, 15),
    weaponId: 'iron_bow', items: ['potion'],
    bio: 'Órfã do Bosque dos Sussurros. Perdeu a família para os Esvaídos e não erra uma flecha por raiva.',
    look: { hairStyle: 'braid', skin: '#d8a878', eyes: '#4a6a2a', outfit: '#4a6a2a', accessories: ['feather'] },
  },
  lys: {
    id: 'lys', hair: '#a8dcff', name: 'Irmã Lys', title: 'Desertora do Ocaso', classId: 'cleric', level: 2,
    stats: stats(17, 0, 6, 5, 7, 9, 1, 8), growths: stats(50, 5, 55, 40, 45, 65, 15, 60),
    weaponId: 'heal_staff', items: ['potion'],
    bio: 'Noviça que fugiu da Ordem do Ocaso depois de ver o que fazem com os portadores da Crista.',
    look: { hairStyle: 'short', skin: '#f4d4b8', eyes: '#4a7ab0', outfit: '#3a4a6a', trim: '#e9e2cc', accessories: ['veil'] },
  },
  corvin: {
    id: 'corvin', hair: '#5a2d8c', name: 'Corvin Ash', title: 'Alquimista', classId: 'pyromancer', level: 4,
    stats: stats(19, 0, 8, 7, 6, 4, 3, 7), growths: stats(55, 5, 60, 45, 40, 30, 15, 45),
    weaponId: 'fire_tome', items: ['elixir'],
    bio: 'Estudioso excêntrico que tenta replicar a Crista com alquimia. Já explodiu três laboratórios.',
    look: { hairStyle: 'spiky', skin: '#e8c8a8', eyes: '#6a3a9a', outfit: '#6a3a2a', trim: '#ffb347', accessories: ['goggles'] },
  },
  brielle: {
    id: 'brielle', hair: '#e8443a', name: 'Ser Brielle Ventor', title: 'Cavaleira de Solmarch', classId: 'cavalier', level: 5,
    stats: stats(26, 8, 0, 8, 9, 5, 8, 2), growths: stats(75, 45, 0, 45, 45, 35, 30, 15),
    weaponId: 'iron_lance', items: ['potion'],
    bio: 'Última cavaleira de uma patrulha de Solmarch. Filha de Gerold Ventor, velho companheiro de armas de Hadric. Teimosa, honrada e rápida demais para o próprio bem.',
    look: { hairStyle: 'long', skin: '#f0c0a0', eyes: '#3a5a8a', outfit: '#2f5fa8', trim: '#ffd34d', accessories: ['pauldrons'] },
  },
  sorrel: {
    id: 'sorrel', hair: '#ff7ac8', name: 'Sorrel', title: 'Contrabandista do Pântano', classId: 'scout', level: 5,
    stats: stats(21, 6, 0, 10, 14, 10, 3, 3), growths: stats(60, 35, 5, 55, 70, 60, 15, 25),
    weaponId: 'iron_sword', items: ['potion'],
    bio: 'Conhece cada trilha seca do Pântano de Vessa. Deve dinheiro a metade do vale — inclusive à Mira, com quem dividiu muitas dívidas e algumas fugas.',
    look: { hairStyle: 'swept', skin: '#b07850', eyes: '#3a2a20', outfit: '#5a4a3a', accent: '#3a8a6a', accessories: ['bandana'] },
  },
  // --- Antagonistas ---
  grull: {
    id: 'grull', villain: true, name: 'Grull', title: 'o Rasga-Cercas', classId: 'bandit', level: 5,
    stats: stats(30, 10, 0, 4, 5, 2, 5, 1), growths: stats(80, 50, 0, 20, 30, 15, 20, 5),
    weaponId: 'iron_axe',
    bio: 'Chefe bandido contratado pela Ordem do Ocaso para "limpar" o vale.',
    look: { hairStyle: 'short', hairColor: '#3a2a1a', skin: '#c89060', eyes: '#2a1a10', outfit: '#7a2420', beardColor: '#3a2a1a', accessories: ['beard', 'scar'] },
  },
  vela: {
    id: 'vela', villain: true, name: 'Vela Mortiça', title: 'Guardiã Esvaída', classId: 'hollow', level: 6,
    stats: stats(36, 10, 0, 3, 3, 0, 4, 2), growths: stats(90, 45, 0, 10, 15, 0, 25, 0),
    weaponId: 'claws',
    bio: 'Já foi a guardiã do Bosque dos Sussurros. O Cinzento levou suas memórias, mas não seu posto.',
    look: { hairStyle: 'long', hairColor: '#c8ccd0', skin: '#a7b0b8', eyes: '#d8f0ff', outfit: '#5d6670', hollow: true },
  },
  brom: {
    id: 'brom', villain: true, name: 'Brom', title: 'o Capanga', classId: 'bandit', level: 3,
    stats: stats(24, 7, 0, 3, 5, 1, 4, 0), growths: stats(80, 50, 0, 20, 30, 15, 20, 5),
    weaponId: 'hand_axe',
    bio: 'Braço direito de Grull. Fala alto, bate mais alto ainda.',
    look: { hairStyle: 'bald', skin: '#d8a070', eyes: '#2a1a10', outfit: '#8a2a20', beardColor: '#6a3a1a', accessories: ['beard'] },
  },
  morvane: {
    id: 'morvane', villain: true, name: 'Abade Morvane', title: 'Carcereiro de Cinzaforte', classId: 'dusk_monk', level: 7,
    stats: stats(30, 0, 10, 7, 5, 3, 5, 8), growths: stats(55, 0, 50, 35, 30, 15, 20, 40),
    weaponId: 'sleep_psalm',
    bio: 'Abade da Ordem do Ocaso. Transformou a velha fortaleza de Cinzaforte em prisão para os "impuros".',
    look: { hairStyle: 'bald', skin: '#d8c0a8', eyes: '#4a4a4a', outfit: '#141018', beardColor: '#9a9a9a', accessories: ['schema', 'beard'] },
  },
  draven: {
    id: 'draven', villain: true, name: 'Comandante Draven', title: 'Lança do Ocaso', classId: 'dusk_knight', level: 9,
    stats: stats(38, 13, 0, 9, 9, 4, 12, 4), growths: stats(75, 45, 0, 35, 35, 15, 30, 15),
    weaponId: 'steel_lance',
    bio: 'Comandante dos Cavaleiros do Ocaso. Já foi cavaleiro de Solmarch; trocou de lado quando o último rei caiu.',
    look: { hairStyle: 'short', skin: '#d8b090', eyes: '#2a2230', outfit: '#2a2230', accent: '#4a4250', accessories: ['helm', 'pauldrons'] },
  },
  warden: {
    id: 'warden', villain: true, name: 'Guardião Afogado', title: 'Sentinela de Brasa Morta', classId: 'ash_sentinel', level: 8,
    stats: stats(42, 13, 0, 6, 3, 0, 15, 1), growths: stats(85, 50, 0, 25, 10, 5, 45, 5),
    weaponId: 'steel_axe',
    bio: 'Uma armadura antiga do Farol de Vessa, animada pelo Cinzento. Guarda a ponte de pedra do pântano há décadas.',
    look: { hairStyle: 'bald', skin: '#1a1420', eyes: '#9fd8ff', outfit: '#5d6670', accent: '#5d6670', accessories: ['helm', 'pauldrons'], hollow: true },
  },
  malachar: {
    id: 'malachar', villain: true, name: 'Arquidiácono Malachar', title: 'Senhor de Vessaria', classId: 'inquisitor', level: 10,
    stats: stats(44, 6, 14, 12, 9, 8, 9, 13), growths: stats(70, 20, 60, 50, 45, 40, 30, 50),
    weaponId: 'eclipse_tome',
    bio: 'Governa Vessaria em nome do Grão-Hierofante. Foi ele quem apagou o Farol de Vessa e transformou a catedral do sol em templo do Ocaso.',
    look: { hairStyle: 'bald', skin: '#e0c8b0', eyes: '#5a2030', outfit: '#141018', trim: '#ffd34d', accessories: ['mitre'] },
  },
  // --- Capítulo 3: a Capital de Solmarch ---
  ysolde: {
    id: 'ysolde', villain: true, name: 'Capitã Ysolde Grael', title: 'Guardiã do Portão Negro', classId: 'dusk_knight', level: 10,
    stats: stats(38, 13, 0, 9, 9, 4, 12, 4), growths: stats(75, 45, 0, 35, 35, 15, 30, 15),
    weaponId: 'steel_lance',
    bio: 'Capitã da guarda da Capital. Fechou o Portão do Leste quando a Ordem mandou, e jura que só abre para quem o Hierofante quiser.',
    look: { hairStyle: 'braid', hairColor: '#c8b8a0', skin: '#d8b090', eyes: '#3a3040', outfit: '#2a2230', accent: '#6a6270', accessories: ['pauldrons', 'scar'] },
  },
  ancel: {
    id: 'ancel', villain: true, name: 'Prior Ancel', title: 'Pregador das Cinzas', classId: 'dusk_monk', level: 10,
    stats: stats(36, 0, 13, 9, 7, 4, 6, 11), growths: stats(55, 0, 50, 35, 30, 15, 20, 40),
    weaponId: 'ash_rosary',
    bio: 'Prega o Sono Sagrado nas praças da Capital. Mandou queimar o Mercado do Sol para que o povo "aprendesse a amar a cinza".',
    look: { hairStyle: 'short', hairColor: '#4a4a4a', skin: '#e0c8b0', eyes: '#5a2030', outfit: '#141018', accessories: ['schema', 'hood'] },
  },
  oswin: {
    id: 'oswin', villain: true, name: 'Mestre Oswin', title: 'O Afogado dos Aquedutos', classId: 'hollow', level: 10,
    stats: stats(46, 15, 0, 6, 5, 0, 9, 4), growths: stats(90, 45, 0, 10, 15, 0, 25, 0),
    weaponId: 'claws',
    bio: 'Engenheiro real que construiu os aquedutos da Capital. Desceu às cisternas para fechar as comportas da Ordem, e o Cinzento o encontrou primeiro.',
    look: { hairStyle: 'swept', hairColor: '#b8c0c8', skin: '#a7b0b8', eyes: '#d8f0ff', outfit: '#4a5560', beardColor: '#b8c0c8', accessories: ['beard', 'goggles'], hollow: true },
  },
  cassia: {
    id: 'cassia', villain: true, name: 'Madre Cassia', title: 'A Voz dos Sinos', classId: 'inquisitor', level: 11,
    stats: stats(40, 5, 13, 11, 9, 6, 8, 12), growths: stats(70, 20, 60, 50, 45, 40, 30, 50),
    weaponId: 'ash_rosary',
    bio: 'Guarda a Torre dos Sinos. Cada badalada dela chama os fiéis da Ordem e manda a cidade inteira dormir mais cedo.',
    look: { hairStyle: 'bun', hairColor: '#e0e0e0', skin: '#f0d8c8', eyes: '#5a2030', outfit: '#141018', trim: '#c8c8c8', accessories: ['schema', 'veil'] },
  },
  hierophant: {
    id: 'hierophant', villain: true, name: 'Grão-Hierofante Ozren', title: 'Pai do Eclipse Eterno', classId: 'inquisitor', level: 12,
    stats: stats(44, 6, 13, 11, 8, 7, 8, 11), growths: stats(70, 20, 60, 50, 45, 40, 30, 50),
    weaponId: 'eclipse_tome',
    bio: 'Líder da Ordem do Ocaso. Reúne as brasas roubadas dos portadores na Catedral Solar para fundi-las numa só e devorar o sol.',
    look: { hairStyle: 'long', hairColor: '#f0f0f0', skin: '#e8d0c0', eyes: '#ff5a1f', outfit: '#0c0a10', trim: '#b0182a', beardColor: '#f0f0f0', accessories: ['mitre', 'beard', 'schema'] },
  },
  seraphine: {
    id: 'seraphine', villain: true, name: 'Seraphine Vael', title: 'Inquisidora do Ocaso', classId: 'inquisitor', level: 10,
    stats: stats(34, 6, 10, 11, 10, 8, 6, 10), growths: stats(70, 20, 60, 50, 45, 40, 30, 50),
    weaponId: 'ash_rosary',
    bio: 'Caçadora de portadores. Veste o hábito do Grande Esquema bordado com caveiras e um sol eclipsado.',
    look: { hairStyle: 'long', hairColor: '#1a1420', skin: '#f0d8c8', eyes: '#b0182a', outfit: '#141018', accessories: ['schema'] },
  },
};

/** Id especial para falas do narrador (não é um personagem). */
export const NARRATOR_ID = 'narrator';
