import type { BossTalk } from './types';

/**
 * Diálogos no primeiro combate entre um herói e um inimigo nomeado.
 * Sem `heroId`, vale para qualquer herói (usado uma vez por batalha, se não
 * houver um diálogo específico para o par).
 */
export const BOSS_TALKS: BossTalk[] = [
  // --- Brom (Capítulo 1, Fase 1) ---
  {
    bossId: 'brom',
    lines: [
      { speakerId: 'brom', side: 'right', text: 'Ha! Mais um caipira querendo brincar de herói. Vou contar pro Grull que você chorou.' },
    ],
  },
  {
    bossId: 'brom', heroId: 'kaira',
    lines: [
      { speakerId: 'brom', side: 'right', text: 'A ferreira! Depois de você, vou derreter a sua forja pra fazer moedas.' },
      { speakerId: 'kaira', side: 'left', text: 'Engraçado. Eu ia usar você pra testar o fio desse machado.' },
    ],
  },
  // --- Grull ---
  {
    bossId: 'grull',
    lines: [
      { speakerId: 'grull', side: 'right', text: 'A Ordem paga por cabeça. A sua vale um barril de vinho, no mínimo.' },
    ],
  },
  {
    bossId: 'grull', heroId: 'aren',
    lines: [
      { speakerId: 'grull', side: 'right', text: 'É você, o moleque da mão em chamas? Achei que seria mais alto.' },
      { speakerId: 'aren', side: 'left', text: 'Você queimou a minha vila, Grull. Hoje é a sua vez de sentir o fogo.' },
    ],
  },
  {
    bossId: 'grull', heroId: 'mira',
    lines: [
      { speakerId: 'grull', side: 'right', text: 'Tolven! Seu pai ainda me deve doze moedas de prata.' },
      { speakerId: 'mira', side: 'left', text: 'Então vem cobrar. Só aceito pagamento em ponta de espada.' },
    ],
  },
  // --- Vela Mortiça ---
  {
    bossId: 'vela',
    lines: [
      { speakerId: 'vela', side: 'right', text: 'Quem... é você? Quem... sou eu? Não importa. O bosque... dorme.' },
    ],
  },
  {
    bossId: 'vela', heroId: 'wren',
    lines: [
      { speakerId: 'wren', side: 'left', text: 'Guardiã Vela... foi você quem me ensinou a segurar um arco.' },
      { speakerId: 'vela', side: 'right', text: 'Arco... criança... Não lembro. Só lembro do frio.' },
      { speakerId: 'wren', side: 'left', text: 'Então eu lembro por nós duas. Me perdoe.' },
    ],
  },
  // --- Abade Morvane ---
  {
    bossId: 'morvane',
    lines: [
      { speakerId: 'morvane', side: 'right', text: 'Ajoelhe-se, criança. O Sono Sagrado não dói. É só esquecer.' },
    ],
  },
  {
    bossId: 'morvane', heroId: 'lys',
    lines: [
      { speakerId: 'morvane', side: 'right', text: 'Irmã Lys. A ovelha que fugiu do rebanho volta para o abate.' },
      { speakerId: 'lys', side: 'left', text: 'Eu vi as celas do leste, Abade. Nenhuma oração sua lava aquilo.' },
    ],
  },
  {
    bossId: 'morvane', heroId: 'hadric',
    lines: [
      { speakerId: 'hadric', side: 'left', text: 'Cinzaforte era um posto dos Faróis. Você fez dele uma tumba.' },
      { speakerId: 'morvane', side: 'right', text: 'Um posto para guardar uma luz que está morrendo. Eu só fui honesto com ela.' },
    ],
  },
  // --- Seraphine Vael ---
  {
    bossId: 'seraphine',
    lines: [
      { speakerId: 'seraphine', side: 'right', text: 'Mais um que confunde teimosia com coragem. O Ocaso perdoa os dois.' },
    ],
  },
  {
    bossId: 'seraphine', heroId: 'aren',
    lines: [
      { speakerId: 'seraphine', side: 'right', text: 'Você de novo, pequena brasa. Sabe quantos portadores eu já apaguei?' },
      { speakerId: 'aren', side: 'left', text: 'Não. Mas sei que eu vou ser o último que você tenta.' },
    ],
  },
  {
    bossId: 'seraphine', heroId: 'lys',
    lines: [
      { speakerId: 'seraphine', side: 'right', text: 'Noviça. Eu mesma te dei o primeiro hábito. Que desperdício.' },
      { speakerId: 'lys', side: 'left', text: 'E eu mesma vou devolvê-lo, Inquisidora.' },
    ],
  },
  // --- Guardião Afogado ---
  {
    bossId: 'warden',
    lines: [
      { speakerId: 'warden', side: 'right', text: '...A PONTE... É... GUARDADA...' },
    ],
  },
  {
    bossId: 'warden', heroId: 'corvin',
    lines: [
      { speakerId: 'corvin', side: 'left', text: 'Uma armadura sem ninguém dentro, movida a névoa! Que maravilha. Que horror. Que maravilha!' },
      { speakerId: 'warden', side: 'right', text: '...INTRUSO...' },
      { speakerId: 'corvin', side: 'left', text: 'Certo, certo. Primeiro a gente explode, depois a gente estuda.' },
    ],
  },
  // --- Comandante Draven ---
  {
    bossId: 'draven',
    lines: [
      { speakerId: 'draven', side: 'right', text: 'Coragem não segura uma lança do Ocaso. Vamos ver o que você tem.' },
    ],
  },
  {
    bossId: 'draven', heroId: 'brielle',
    lines: [
      { speakerId: 'draven', side: 'right', text: 'Você monta igual ao Gerold. Joga o corpo pra frente demais.' },
      { speakerId: 'brielle', side: 'left', text: 'Então olhe bem, traidor. É a última coisa que vai ver.' },
    ],
  },
  {
    bossId: 'draven', heroId: 'hadric',
    lines: [
      { speakerId: 'draven', side: 'right', text: 'Moor. Você ainda guarda o túmulo de um rei morto?' },
      { speakerId: 'hadric', side: 'left', text: 'Guardo o filho dele. E isso eu nunca vou largar, Draven.' },
    ],
  },
  // --- Arquidiácono Malachar ---
  {
    bossId: 'malachar',
    lines: [
      { speakerId: 'malachar', side: 'right', text: 'Vocês vieram até a catedral para morrer de joelhos. Que devotos.' },
    ],
  },
  {
    bossId: 'malachar', heroId: 'aren',
    lines: [
      { speakerId: 'malachar', side: 'right', text: 'Uma brasa da Crista na mão de um rapaz de vila. O Grão-Hierofante vai adorar a sua brasa.' },
      { speakerId: 'aren', side: 'left', text: 'Você apagou o Farol de Vessa. Hoje ele acende de novo.' },
    ],
  },
  {
    bossId: 'malachar', heroId: 'ilian',
    lines: [
      { speakerId: 'ilian', side: 'left', text: 'Esta catedral era do sol. Eu ainda sei as orações que foram cantadas aqui.' },
      { speakerId: 'malachar', side: 'right', text: 'Então cante, menino. Eu gosto de ouvir as últimas.' },
    ],
  },
];
