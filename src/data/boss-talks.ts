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
      { speakerId: 'brom', side: 'right', text: 'Ha! Mais um caipira querendo brincar de herói. Vou contar pro Grull que você chorou.', mood: 'happy' },
    ],
  },
  {
    bossId: 'brom', heroId: 'kaira',
    lines: [
      { speakerId: 'brom', side: 'right', text: 'A ferreira! Depois de você, vou derreter a sua forja pra fazer moedas.', mood: 'happy' },
      { speakerId: 'kaira', side: 'left', text: 'Engraçado. Eu ia usar você pra testar o fio desse machado.', mood: 'angry' },
    ],
  },
  // --- Grull ---
  {
    bossId: 'grull',
    lines: [
      { speakerId: 'grull', side: 'right', text: 'A Ordem paga por cabeça. A sua vale um barril de vinho, no mínimo.', mood: 'happy' },
    ],
  },
  {
    bossId: 'grull', heroId: 'aren',
    lines: [
      { speakerId: 'grull', side: 'right', text: 'É você, o moleque da mão em chamas? Achei que seria mais alto.', mood: 'happy' },
      { speakerId: 'aren', side: 'left', text: 'Você queimou a minha vila, Grull. Hoje é a sua vez de sentir o fogo.', mood: 'angry' },
    ],
  },
  {
    bossId: 'grull', heroId: 'mira',
    lines: [
      { speakerId: 'grull', side: 'right', text: 'Tolven! Seu pai ainda me deve doze moedas de prata.', mood: 'happy' },
      { speakerId: 'mira', side: 'left', text: 'Então vem cobrar. Só aceito pagamento em ponta de espada.', mood: 'angry' },
    ],
  },
  // --- Vela Mortiça ---
  {
    bossId: 'vela',
    lines: [
      { speakerId: 'vela', side: 'right', text: 'Quem... é você? Quem... sou eu? Não importa. O bosque... dorme.', mood: 'sad' },
    ],
  },
  {
    bossId: 'vela', heroId: 'wren',
    lines: [
      { speakerId: 'wren', side: 'left', text: 'Guardiã Vela... foi você quem me ensinou a segurar um arco.', mood: 'sad' },
      { speakerId: 'vela', side: 'right', text: 'Arco... criança... Não lembro. Só lembro do frio.', mood: 'sad' },
      { speakerId: 'wren', side: 'left', text: 'Então eu lembro por nós duas. Me perdoe.', mood: 'sad' },
    ],
  },
  // --- Abade Morvane ---
  {
    bossId: 'morvane',
    lines: [
      { speakerId: 'morvane', side: 'right', text: 'Ajoelhe-se, criança. O Sono Sagrado não dói. É só esquecer.', mood: 'happy' },
    ],
  },
  {
    bossId: 'morvane', heroId: 'lys',
    lines: [
      { speakerId: 'morvane', side: 'right', text: 'Irmã Lys. A ovelha que fugiu do rebanho volta para o abate.', mood: 'happy' },
      { speakerId: 'lys', side: 'left', text: 'Eu vi as celas do leste, Abade. Nenhuma oração sua lava aquilo.', mood: 'angry' },
    ],
  },
  {
    bossId: 'morvane', heroId: 'hadric',
    lines: [
      { speakerId: 'hadric', side: 'left', text: 'Cinzaforte era um posto dos Faróis. Você fez dele uma tumba.', mood: 'angry' },
      { speakerId: 'morvane', side: 'right', text: 'Um posto para guardar uma luz que está morrendo. Eu só fui honesto com ela.', mood: 'happy' },
    ],
  },
  // --- Seraphine Vael ---
  {
    bossId: 'seraphine',
    lines: [
      { speakerId: 'seraphine', side: 'right', text: 'Mais um que confunde teimosia com coragem. O Ocaso perdoa os dois.', mood: 'happy' },
    ],
  },
  {
    bossId: 'seraphine', heroId: 'aren',
    lines: [
      { speakerId: 'seraphine', side: 'right', text: 'Você de novo, pequena brasa. Sabe quantos portadores eu já apaguei?', mood: 'happy' },
      { speakerId: 'aren', side: 'left', text: 'Não. Mas sei que eu vou ser o último que você tenta.', mood: 'angry' },
    ],
  },
  {
    bossId: 'seraphine', heroId: 'lys',
    lines: [
      { speakerId: 'seraphine', side: 'right', text: 'Noviça. Eu mesma te dei o primeiro hábito. Que desperdício.', mood: 'happy' },
      { speakerId: 'lys', side: 'left', text: 'E eu mesma vou devolvê-lo, Inquisidora.', mood: 'angry' },
    ],
  },
  // --- Guardião Afogado ---
  {
    bossId: 'warden',
    lines: [
      { speakerId: 'warden', side: 'right', text: '...A PONTE... É... GUARDADA...', mood: 'angry' },
    ],
  },
  {
    bossId: 'warden', heroId: 'corvin',
    lines: [
      { speakerId: 'corvin', side: 'left', text: 'Uma armadura sem ninguém dentro, movida a névoa! Que maravilha. Que horror. Que maravilha!', mood: 'surprised' },
      { speakerId: 'warden', side: 'right', text: '...INTRUSO...', mood: 'angry' },
      { speakerId: 'corvin', side: 'left', text: 'Certo, certo. Primeiro a gente explode, depois a gente estuda.', mood: 'happy' },
    ],
  },
  // --- Comandante Draven ---
  {
    bossId: 'draven',
    lines: [
      { speakerId: 'draven', side: 'right', text: 'Coragem não segura uma lança do Ocaso. Vamos ver o que você tem.', mood: 'happy' },
    ],
  },
  {
    bossId: 'draven', heroId: 'brielle',
    lines: [
      { speakerId: 'draven', side: 'right', text: 'Você monta igual ao Gerold. Joga o corpo pra frente demais.' },
      { speakerId: 'brielle', side: 'left', text: 'Então olhe bem, traidor. É a última coisa que vai ver.', mood: 'angry' },
    ],
  },
  {
    bossId: 'draven', heroId: 'hadric',
    lines: [
      { speakerId: 'draven', side: 'right', text: 'Moor. Você ainda guarda o túmulo de um rei morto?' },
      { speakerId: 'hadric', side: 'left', text: 'Guardo o filho dele. E isso eu nunca vou largar, Draven.', mood: 'angry' },
    ],
  },
  // --- Arquidiácono Malachar ---
  {
    bossId: 'malachar',
    lines: [
      { speakerId: 'malachar', side: 'right', text: 'Vocês vieram até a catedral para morrer de joelhos. Que devotos.', mood: 'happy' },
    ],
  },
  {
    bossId: 'malachar', heroId: 'aren',
    lines: [
      { speakerId: 'malachar', side: 'right', text: 'Uma brasa da Crista na mão de um rapaz de vila. O Grão-Hierofante vai adorar a sua brasa.', mood: 'happy' },
      { speakerId: 'aren', side: 'left', text: 'Você apagou o Farol de Vessa. Hoje ele acende de novo.', mood: 'angry' },
    ],
  },
  {
    bossId: 'malachar', heroId: 'ilian',
    lines: [
      { speakerId: 'ilian', side: 'left', text: 'Esta catedral era do sol. Eu ainda sei as orações que foram cantadas aqui.', mood: 'sad' },
      { speakerId: 'malachar', side: 'right', text: 'Então cante, menino. Eu gosto de ouvir as últimas.', mood: 'happy' },
    ],
  },
  // --- Ysolde (Capítulo 3, Fase 1) ---
  {
    bossId: 'ysolde',
    lines: [
      { speakerId: 'ysolde', side: 'right', text: 'Ninguém passa por este portão sem a palavra do Hierofante. Nem você.', mood: 'angry' },
    ],
  },
  {
    bossId: 'ysolde', heroId: 'hadric',
    lines: [
      { speakerId: 'ysolde', side: 'right', text: 'Mestre Hadric. Você me ensinou a segurar a lança. Vai ver se aprendi?', mood: 'angry' },
      { speakerId: 'hadric', side: 'left', text: 'Aprendeu a segurar, Ysolde. Esqueceu por quem.', mood: 'sad' },
    ],
  },
  {
    bossId: 'ysolde', heroId: 'brielle',
    lines: [
      { speakerId: 'ysolde', side: 'right', text: 'Ventor. Seu pai segurou este mesmo portão contra os bandidos do sul.', mood: 'neutral' },
      { speakerId: 'brielle', side: 'left', text: 'Ele segurava para deixar o povo entrar. Você segura para deixar o povo preso.', mood: 'angry' },
    ],
  },
  // --- Ancel (Capítulo 3, Fase 2) ---
  {
    bossId: 'ancel',
    lines: [
      { speakerId: 'ancel', side: 'right', text: 'Por que lutar, criança? A cinza é macia. A cinza não dói.', mood: 'happy' },
    ],
  },
  {
    bossId: 'ancel', heroId: 'lys',
    lines: [
      { speakerId: 'ancel', side: 'right', text: 'Pequena Lys. Você sabia o Salmo do Sono inteiro aos oito anos. Volte para casa.', mood: 'happy' },
      { speakerId: 'lys', side: 'left', text: 'Eu sei o salmo inteiro, Prior. É por isso que eu sei que ele mente.', mood: 'angry' },
    ],
  },
  {
    bossId: 'ancel', heroId: 'kaira',
    lines: [
      { speakerId: 'ancel', side: 'right', text: 'Uma ferreira. Você vive do fogo, então sabe: tudo vira cinza no fim.', mood: 'neutral' },
      { speakerId: 'kaira', side: 'left', text: 'Eu sei que o fogo vira ferramenta. Quem vira cinza é quem para de bater.', mood: 'angry' },
    ],
  },
  // --- Oswin (Capítulo 3, Fase 3) ---
  {
    bossId: 'oswin',
    lines: [
      { speakerId: 'oswin', side: 'right', text: 'Fechada... A comporta... fica... fechada...', mood: 'sad' },
    ],
  },
  {
    bossId: 'oswin', heroId: 'corvin',
    lines: [
      { speakerId: 'oswin', side: 'right', text: 'Roda... de ferro... sete voltas... para a esquerda... não... fechada...', mood: 'sad' },
      { speakerId: 'corvin', side: 'left', text: 'Sete voltas para a esquerda. Obrigado, mestre. Eu termino o seu trabalho.', mood: 'sad' },
    ],
  },
  {
    bossId: 'oswin', heroId: 'ilian',
    lines: [
      { speakerId: 'ilian', side: 'left', text: 'Mestre Oswin, a luz não vai machucar o senhor. Só vai deixar o senhor descansar.', mood: 'sad' },
      { speakerId: 'oswin', side: 'right', text: 'Descansar...? A água... primeiro... a água...', mood: 'sad' },
    ],
  },
  // --- Cassia (Capítulo 3, Fase 4) ---
  {
    bossId: 'cassia',
    lines: [
      { speakerId: 'cassia', side: 'right', text: 'Shhh. Escute os sinos. Eles só pedem que você descanse.', mood: 'happy' },
    ],
  },
  {
    bossId: 'cassia', heroId: 'lys',
    lines: [
      { speakerId: 'cassia', side: 'right', text: 'Lys, menina. Você cantava no coro. Cante comigo uma última vez.', mood: 'happy' },
      { speakerId: 'lys', side: 'left', text: 'Eu canto, Madre. Mas agora eu escolho a canção.', mood: 'angry' },
    ],
  },
  {
    bossId: 'cassia', heroId: 'wren',
    lines: [
      { speakerId: 'wren', side: 'left', text: 'Os pássaros fugiram da sua torre. Eu entendo por quê.', mood: 'angry' },
      { speakerId: 'cassia', side: 'right', text: 'Os pássaros voltam. Todos voltam, para dormir.', mood: 'neutral' },
    ],
  },
  // --- Grão-Hierofante (Capítulo 3, Fase 5) ---
  {
    bossId: 'hierophant',
    lines: [
      { speakerId: 'hierophant', side: 'right', text: 'Mais uma brasa que veio sozinha ao altar. Que gentileza.', mood: 'happy' },
    ],
  },
  {
    bossId: 'hierophant', heroId: 'aren',
    lines: [
      { speakerId: 'hierophant', side: 'right', text: 'Seu pai também lutou. Também perdeu. A brasa dele está aqui, nesta esfera.', mood: 'happy' },
      { speakerId: 'aren', side: 'left', text: 'Então ele vai ver você cair.', mood: 'angry' },
    ],
  },
  {
    bossId: 'hierophant', heroId: 'ilian',
    lines: [
      { speakerId: 'ilian', side: 'left', text: 'Esta catedral saudava o sol todas as manhãs. Hoje ela vai saudar de novo.', mood: 'angry' },
      { speakerId: 'hierophant', side: 'right', text: 'Saudar um moribundo é crueldade, guardião. Eu ofereço o descanso.', mood: 'neutral' },
    ],
  },
  {
    bossId: 'hierophant', heroId: 'corvin',
    lines: [
      { speakerId: 'corvin', side: 'left', text: 'Fundir todas as brasas? Sua conta não fecha. O sol não dorme: ele apaga, e leva todo mundo junto.', mood: 'angry' },
      { speakerId: 'hierophant', side: 'right', text: 'Exatamente, alquimista. Todo mundo junto. Sem dor.', mood: 'happy' },
    ],
  },
  // --- Brann Mordaz (Capítulo 4, Fase 2) ---
  {
    bossId: 'brann',
    lines: [
      { speakerId: 'brann', side: 'right', text: 'Pedágio do cais, forasteiro. Hoje o preço é a sua vida.', mood: 'happy' },
    ],
  },
  {
    bossId: 'brann', heroId: 'iara',
    lines: [
      { speakerId: 'brann', side: 'right', text: 'Iara Salmar. Eu te ensinei a remar, menina. Abaixa esse arpão.', mood: 'neutral' },
      { speakerId: 'iara', side: 'left', text: 'Você me ensinou a remar. A Ordem te ensinou a vender gente. Eu fico com a primeira lição.', mood: 'angry' },
    ],
  },
  {
    bossId: 'brann', heroId: 'sorrel',
    lines: [
      { speakerId: 'brann', side: 'right', text: 'O vendedor de sal molhado! Ainda me deve três barris.', mood: 'angry' },
      { speakerId: 'sorrel', side: 'left', text: 'Devo para a tia da Iara. Para você eu só devo isto aqui.', mood: 'happy' },
    ],
  },
  // --- Teodora Vass (Capítulo 4, Fase 5) ---
  {
    bossId: 'teodora',
    lines: [
      { speakerId: 'teodora', side: 'right', text: 'No meu convés, quem manda é a maré. E a maré sou eu.', mood: 'angry' },
    ],
  },
  {
    bossId: 'teodora', heroId: 'iara',
    lines: [
      { speakerId: 'teodora', side: 'right', text: 'A neta do velho Salmar. Ele também achava que um arpão vencia uma frota.', mood: 'happy' },
      { speakerId: 'iara', side: 'left', text: 'Um arpão não. Uma vila inteira, sim. Olha pra trás, Almirante: os barcos são nossos agora.', mood: 'angry' },
    ],
  },
  {
    bossId: 'teodora', heroId: 'hadric',
    lines: [
      { speakerId: 'teodora', side: 'right', text: 'Hadric Moor. Bebemos juntos no porto real, lembra? Antes de tudo apodrecer.', mood: 'neutral' },
      { speakerId: 'hadric', side: 'left', text: 'Lembro. Você jurava que ia morrer pela coroa. Não imaginei que ia vender a frota dela.', mood: 'sad' },
    ],
  },
  {
    bossId: 'teodora', heroId: 'aren',
    lines: [
      { speakerId: 'teodora', side: 'right', text: 'Seu avô me deu este sabre. Vou devolver o favor, Valdris.', mood: 'angry' },
      { speakerId: 'aren', side: 'left', text: 'Ele te deu uma frota pra proteger a costa. Eu vim cobrar.', mood: 'angry' },
    ],
  },
  // --- Vargo Brancalva (Capítulo 5, Fase 3) ---
  {
    bossId: 'vargo',
    lines: [
      { speakerId: 'vargo', side: 'right', text: 'A ponte é da matilha. E a matilha obedece à névoa.', mood: 'angry' },
    ],
  },
  {
    bossId: 'vargo', heroId: 'runa',
    lines: [
      { speakerId: 'vargo', side: 'right', text: 'A filha do velho Geadal. Seus lobos me seguem agora, menina. Eles nem lembram do seu cheiro.', mood: 'happy' },
      { speakerId: 'runa', side: 'left', text: 'Eles lembram. Por isso não olham pra mim. Hoje eu tiro o cinza dos olhos deles.', mood: 'angry' },
    ],
  },
  {
    bossId: 'vargo', heroId: 'wren',
    lines: [
      { speakerId: 'vargo', side: 'right', text: 'Uma arqueira do bosque. Aqui em cima o vento é meu.', mood: 'neutral' },
      { speakerId: 'wren', side: 'left', text: 'Dois dedos à direita. Uma amiga me ensinou.', mood: 'angry' },
    ],
  },
  {
    bossId: 'vargo', heroId: 'corvin',
    lines: [
      { speakerId: 'vargo', side: 'right', text: 'Você ouve também, não ouve, alquimista? A voz no frio.', mood: 'happy' },
      { speakerId: 'corvin', side: 'left', text: '...Eu não ouço nada. Sai da frente.', mood: 'sad' },
    ],
  },
  // --- Cap. 5: Isarn, o Guardião da Geada ---
  {
    bossId: 'isarn',
    lines: [
      { speakerId: 'isarn', side: 'right', text: 'O frio não dói mais. A névoa tirou a dor. Deixem que ela tire a de vocês também.', mood: 'neutral' },
    ],
  },
  {
    bossId: 'isarn', heroId: 'corvin',
    lines: [
      { speakerId: 'isarn', side: 'right', text: 'Você ouve a voz, alquimista. Eu ouvi também. No começo ela pede pouco.', mood: 'happy' },
      { speakerId: 'corvin', side: 'left', text: 'E depois?', mood: 'sad' },
      { speakerId: 'isarn', side: 'right', text: 'Depois ela pede tudo. E você dá, porque ela é a única que responde.', mood: 'neutral' },
    ],
  },
  {
    bossId: 'isarn', heroId: 'hadric',
    lines: [
      { speakerId: 'hadric', side: 'left', text: 'Guardião de Farol para guardião de Farol: você vigiou bem. Pode descansar agora.', mood: 'sad' },
      { speakerId: 'isarn', side: 'right', text: 'Descansar... Faz tanto tempo que ninguém me deixa descansar.', mood: 'sad' },
    ],
  },
  {
    bossId: 'isarn', heroId: 'runa',
    lines: [
      { speakerId: 'runa', side: 'left', text: 'Isarn! Sou eu, a Runa! Você me ensinou a ler o vento no Passo!', mood: 'sad' },
      { speakerId: 'isarn', side: 'right', text: 'Runa... a menina do Geadal. A névoa não deixa eu lembrar do seu rosto.', mood: 'sad' },
    ],
  },
  // --- Cap. 6: o Corvin, Arauto do Cinzento ---
  {
    bossId: 'corvin',
    lines: [
      { speakerId: 'corvin', side: 'right', text: 'Não me sigam. Cada passo de vocês esfria a minha chama.', mood: 'sad' },
    ],
  },
  {
    bossId: 'corvin', heroId: 'wren',
    lines: [
      { speakerId: 'wren', side: 'left', text: 'Corvin! Você me ensinou a fazer fogo com pedra molhada. Lembra?', mood: 'sad' },
      { speakerId: 'corvin', side: 'right', text: '...Lembro. Esse fogo apagava no primeiro vento. Este não apaga.', mood: 'neutral' },
    ],
  },
  {
    bossId: 'corvin', heroId: 'aren',
    lines: [
      { speakerId: 'aren', side: 'left', text: 'Devolve a brasa, Corvin. Depois a gente conversa. Do jeito que você quiser.', mood: 'angry' },
      { speakerId: 'corvin', side: 'right', text: 'Você ainda acha que é sobre a brasa. É sobre o frio, Aren. Sempre foi.', mood: 'sad' },
    ],
  },
  {
    bossId: 'corvin', heroId: 'lys',
    lines: [
      { speakerId: 'lys', side: 'left', text: 'Eu conheço essa voz que você escuta. Ela também me prometeu paz.', mood: 'sad' },
      { speakerId: 'corvin', side: 'right', text: 'E você saiu. Eu sei. Eu não sou forte como você, Lys.', mood: 'sad' },
    ],
  },
  {
    bossId: 'corvin', heroId: 'kaira',
    lines: [
      { speakerId: 'kaira', side: 'left', text: 'Ainda está usando as luvas que eu fiz. Então ainda sente o calor.', mood: 'angry' },
      { speakerId: 'corvin', side: 'right', text: 'Uso por hábito. Só por hábito.', mood: 'neutral' },
    ],
  },
  // --- Cap. 7: o avatar do Cinzento ---
  {
    bossId: 'cinzento',
    lines: [
      { speakerId: 'cinzento', side: 'right', text: 'Mais uma chama. Tão pequena. Eu apago chamas maiores do que você desde antes do primeiro Farol.', mood: 'neutral' },
    ],
  },
  {
    bossId: 'cinzento', heroId: 'aren',
    lines: [
      { speakerId: 'cinzento', side: 'right', text: 'Portador. A última brasa está na sua mão. Me dê, e ninguém mais sente frio. Ninguém mais sente nada.', mood: 'happy' },
      { speakerId: 'aren', side: 'left', text: 'Sentir frio é a parte que faz a gente chegar perto da fogueira. Não vou te dar isso.', mood: 'angry' },
    ],
  },
  {
    bossId: 'cinzento', heroId: 'corvin',
    lines: [
      { speakerId: 'cinzento', side: 'right', text: 'Meu arauto voltou. Você leu os registros, alquimista. Sabe que a Crista pode consumir o sol.', mood: 'happy' },
      { speakerId: 'corvin', side: 'left', text: 'Pode. Também pode acendê-lo. Eu só tinha lido a metade com medo. Agora eu leio a outra, com eles.', mood: 'angry' },
    ],
  },
  {
    bossId: 'cinzento', heroId: 'wren',
    lines: [
      { speakerId: 'cinzento', side: 'right', text: 'A menina do bosque. Eu lembro da sua mãe. Ela não gritou. Ninguém grita na névoa.', mood: 'neutral' },
      { speakerId: 'wren', side: 'left', text: 'Então eu grito por ela. E não erro.', mood: 'angry' },
    ],
  },
  {
    bossId: 'cinzento', heroId: 'vela_guardian',
    lines: [
      { speakerId: 'cinzento', side: 'right', text: 'Vela. Você foi minha por tantos invernos. Volte. Lá dentro não há saudade.', mood: 'happy' },
      { speakerId: 'vela_guardian', side: 'left', text: 'Não há nada lá dentro. Foi isso que eu aprendi. Prefiro a saudade.', mood: 'angry' },
    ],
  },
  {
    bossId: 'cinzento', heroId: 'hadric',
    lines: [
      { speakerId: 'hadric', side: 'left', text: 'Cinquenta anos vigiando um Farol para que você não chegasse. Cheguei eu primeiro.', mood: 'angry' },
      { speakerId: 'cinzento', side: 'right', text: 'O velho guardião. Os Faróis sempre caem, cavaleiro. Eu só espero.', mood: 'neutral' },
    ],
  },
  {
    bossId: 'cinzento', heroId: 'lys',
    lines: [
      { speakerId: 'cinzento', side: 'right', text: 'A noviça que fugiu da Ordem. Eles rezavam para mim sem saber o meu nome.', mood: 'happy' },
      { speakerId: 'lys', side: 'left', text: 'Então eu rezo contra você, sabendo.', mood: 'angry' },
    ],
  },
];
