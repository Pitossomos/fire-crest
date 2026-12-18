import type { EpilogueDef, PairEpilogueDef } from './types';

/** Os Sete Faróis, na ordem em que o time os acendeu. */
export const SEVEN_BEACONS = ['Brasalva', 'Vessa', 'Capital', 'Marés', 'Geada', 'Névoa', 'Sol'];

/**
 * Epílogo de cada herói no fim do jogo. `fallen` vale para quem caiu no
 * Clássico; o Corvin tem também `lost` (perdido no Cinzento) e `hollowed`
 * (o Esvaído que nunca voltou).
 */
export const EPILOGUES: EpilogueDef[] = [
  {
    characterId: 'aren',
    alive: 'Aren voltou a Brasalva com a Crista apagada na mão: o sol já não precisava dela. Reconstruiu a torre do Farol com as próprias mãos e, toda noite, ainda sobe para vigiar a estrada. Por hábito, diz. Ninguém acredita.',
    fallen: 'Aren Valdris acendeu o último Farol e não desceu a escada. Em Brasalva, a torre reconstruída tem o nome dele gravado na pedra, e a chama nunca apaga.',
  },
  {
    characterId: 'mira',
    alive: 'Mira pagou todas as dívidas com a recompensa da Coroa, depois fez outras, por esporte. Abriu uma escola de esgrima em Brasalva, onde ensina que a melhor defesa é ter um amigo atrás de você.',
    fallen: 'Mira Tolven caiu antes do fim, devendo dinheiro a meio reino. Ninguém cobrou. Em Brasalva, os credores dela acendem uma vela todo ano e contam as histórias dela rindo.',
  },
  {
    characterId: 'hadric',
    alive: 'Sir Hadric pendurou a lança na parede do Farol de Brasalva e aceitou, enfim, ser só o velho que conta histórias. As crianças da vila juram que ele exagera. Ele não exagera.',
    fallen: 'Sir Hadric Moor guardou os Faróis até o último. No pátio do Farol de Brasalva, a lança dele fica cravada no chão, e ninguém ousa tirá-la de lá.',
  },
  {
    characterId: 'kaira',
    alive: 'Kaira reacendeu a forja de Brasalva no primeiro dia de sol inteiro. A primeira peça que fez foi uma lâmina nova para o Aren. A segunda, uma placa para a porta: "Aqui se conserta tudo, menos teimosia".',
    fallen: 'Kaira Forjaluz não voltou para a forja. A bigorna dela foi levada para o Farol do Sol, e os ferreiros de Aldrenn vão até lá martelar uma vez, por ela, antes da primeira peça de cada ano.',
  },
  {
    characterId: 'ilian',
    alive: 'Ilian reergueu o santuário à beira da ponte de Thornmere e escreveu as orações de luz num livro só, para que ninguém mais precise guardá-las de cabeça. A primeira página conta a viagem dos Sete Faróis.',
    fallen: 'Ilian Solvarr não viu o santuário reerguido. Os peregrinos que passam por Thornmere leem as orações que ele guardou, e a última delas leva o nome dele.',
  },
  {
    characterId: 'wren',
    alive: 'Wren voltou ao Bosque dos Sussurros e ninguém mais se perdeu lá dentro. Os caçadores dizem que, nas noites de névoa, uma flecha acesa aponta o caminho de casa.',
    fallen: 'Wren caiu longe do Bosque dos Sussurros. As árvores de lá crescem agora em volta de um arco de teixo cravado no chão, e a névoa não entra mais.',
  },
  {
    characterId: 'lys',
    alive: 'Irmã Lys abriu as portas da Catedral Solar para quem quisesse entrar, sem hábito nem juramento. Cuida dos feridos da guerra e dos Esvaídos que a luz trouxe de volta, um de cada vez, devagar, perto do fogo.',
    fallen: 'Irmã Lys não voltou da viagem dos Faróis. Na Catedral Solar, uma ala inteira tem o nome dela, e ali ninguém pergunta de que lado a pessoa lutou.',
  },
  {
    characterId: 'corvin',
    alive: 'Corvin queimou os registros do Cinzento e escreveu os próprios: como a Crista se partiu e como se juntou de novo. Ainda explode um laboratório por ano. Agora, sempre com alguém do lado para rir.',
    fallen: 'Corvin Ash voltou para o time a tempo de cair com ele. Os registros que ele escreveu na última noite contam como a Crista se juntou de novo, e terminam com uma frase: "Valeu a pena voltar".',
    lost: 'Corvin não voltou. Nos dias de névoa, os caçadores do norte juram ver uma chama fria andando sozinha pelas montanhas, como quem procura o caminho de casa. Ninguém sabe se ele ainda lembra qual é.',
    hollowed: 'Do Corvin, ficou a capa, que a Wren trouxe do Farol do Sol. Ela está pendurada na forja da Kaira, ao lado das luvas que ela fez para ele. O fogo de lá nunca apaga.',
  },
  {
    characterId: 'brielle',
    alive: 'Ser Brielle reergueu a patrulha de Solmarch com o nome do pai no estandarte. Treina os novos cavaleiros na estrada dos Faróis, rápido demais, como sempre, e agora com alguém para segurá-la.',
    fallen: 'Ser Brielle Ventor caiu à frente da carga, como o pai. Em Solmarch, o estandarte da patrulha leva dois nomes Ventor bordados lado a lado.',
  },
  {
    characterId: 'sorrel',
    alive: 'Sorrel virou guia oficial do Pântano de Vessa, com selo da Coroa e tudo. Cobra caro dos nobres e nada de quem foge da fome. Ainda deve dinheiro à Mira, por princípio.',
    fallen: 'Sorrel não atravessou o último pântano. Os contrabandistas de Vessa marcaram as trilhas secas que ele ensinou com fitas coloridas, e elas ainda levam todo mundo para casa.',
  },
  {
    characterId: 'iara',
    alive: 'Iara voltou para Salgema e transformou os barcos da frota do Ocaso em barcos de pesca. Toda manhã ela sai com o arpão e, toda tarde, volta com histórias que ninguém consegue provar.',
    fallen: 'Iara Salmar não voltou ao mar. Os pescadores de Salgema jogam o primeiro peixe-espada do ano de volta às ondas, por ela, e dizem que a maré nunca mais virou contra eles.',
  },
  {
    characterId: 'runa',
    alive: 'Runa voltou ao Passo do Geadal e ensinou os lobos a confiar em gente de novo. Hoje guia viajantes pelas montanhas do norte, onde a neve derrete um pouco mais a cada primavera.',
    fallen: 'Runa caiu longe das montanhas. No Passo do Geadal, os lobos uivam toda noite de lua cheia na direção do Farol do Sol, e os caçadores dizem que é por ela.',
  },
  {
    characterId: 'vela_guardian',
    alive: 'Vela voltou a guardar o Bosque dos Sussurros, ao lado da Wren. Algumas lembranças não voltaram; ela anota as novas num caderno, uma por dia, para não deixar a névoa levar mais nenhuma.',
    fallen: 'Vela caiu de pé, com o nome de volta. No Bosque dos Sussurros, a Wren guarda o caderno dela, com as lembranças que ela anotou depois da névoa, e lê uma por dia.',
  },
];

/** Cenas extras do final para os laços no nível A (os dois vivos no time). */
export const PAIR_EPILOGUES: PairEpilogueDef[] = [
  { a: 'aren', b: 'mira', text: 'Aren e Mira dividem a mesma mesa na taverna de Brasalva, toda noite, como quando eram crianças. Ela ainda rouba a sobremesa dele. Ele ainda finge que não vê.' },
  { a: 'aren', b: 'hadric', text: 'Sir Hadric contou, enfim, tudo o que sabia da origem do Aren. Levou três noites inteiras. No fim, o Aren só disse: "Obrigado por ficar". O velho cavaleiro chorou pela primeira vez em cinquenta anos.' },
  { a: 'aren', b: 'kaira', text: 'Na forja de Brasalva, a Kaira martela e o Aren segura a peça, como sempre fizeram. Nenhum dos dois fala muito. Não precisa.' },
  { a: 'hadric', b: 'brielle', text: 'Sir Hadric e Ser Brielle foram juntos a Solmarch levar a lança de Gerold Ventor para casa. Na volta, ele deixou que ela fosse na frente. Pela primeira vez, não reclamou da velocidade.' },
  { a: 'lys', b: 'ilian', text: 'Lys e Ilian escreveram juntos o livro das orações de luz. Discutiram cada palavra. A última página, que os dois assinam, é uma oração para quem ainda está perdido na névoa.' },
  { a: 'mira', b: 'sorrel', text: 'Mira e Sorrel abriram juntos uma casa de câmbio em Vessa, que faliu em três semanas. Abriram outra. Dizem que essa dá lucro. Ninguém sabe como.' },
  { a: 'wren', b: 'corvin', text: 'Wren e Corvin acendem uma fogueira com pedra molhada toda primeira noite de inverno, na beira do Bosque. O fogo dele ainda apaga no primeiro vento. Ela acende de novo, sem dizer nada.' },
  { a: 'kaira', b: 'corvin', text: 'Kaira e Corvin treinam toda manhã no pátio da forja. Ele ainda erra a guarda do lado esquerdo. Ela ainda não ataca por ali.' },
  { a: 'iara', b: 'sorrel', text: 'Iara levou o Sorrel para pescar no mar aberto. Ele enjoou o dia inteiro. Ela riu o dia inteiro. Na semana seguinte, ele pediu para ir de novo.' },
  { a: 'hadric', b: 'iara', text: 'Sir Hadric passou um verão em Salgema aprendendo a pescar com a Iara. Não pegou um peixe sequer. Voltou dizendo que foi o melhor verão da vida dele.' },
  { a: 'aren', b: 'corvin', text: 'No alto do Farol do Sol, Aren e Corvin leram juntos os registros dos primeiros portadores, em voz alta, até o fim. O fim era bom. Os dois tinham medo de descobrir isso sozinhos.' },
  { a: 'lys', b: 'corvin', text: 'Lys cuidou das mãos do Corvin até o frio sair de vez. Levou um inverno inteiro. Ele passou esse inverno ensinando a ela a fazer remédios de fogo, que curam por dentro.' },
  { a: 'wren', b: 'runa', text: 'Wren e Runa trocaram de casa por um verão: uma no Bosque, a outra nas montanhas. As duas voltaram dizendo que a outra mora no lugar mais bonito de Aldrenn. As duas têm razão.' },
  { a: 'brielle', b: 'runa', text: 'Ser Brielle ensinou a Runa a montar. A Runa ensinou o cavalo da Brielle a não ter medo de lobo. Hoje as duas patrulham juntas a estrada do norte.' },
  { a: 'wren', b: 'vela_guardian', text: 'Wren e Vela guardam juntas o Bosque dos Sussurros. A mestra ensina de novo o arco à aprendiz, que finge não saber, só para ouvir a lição outra vez.' },
  { a: 'hadric', b: 'vela_guardian', text: 'Sir Hadric e Vela, os dois guardiões mais velhos de Aldrenn, se sentam no fim da tarde para lembrar dos Faróis como eram antes. Quando falta uma lembrança à Vela, o Hadric completa.' },
];
