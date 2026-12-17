import type { BondDef, DialogueLine, Mood } from './types';

/** Atalho para escrever as conversas: [quem, humor, texto]; o primeiro fica à esquerda. */
function talk(...lines: [string, Mood, string][]): DialogueLine[] {
  const first = lines[0][0];
  return lines.map(([speakerId, mood, text]) => ({ speakerId, side: speakerId === first ? 'left' : 'right', text, mood }));
}

/** Laços entre heróis: conversas de apoio C, B e A, vistas no acampamento. */
export const BONDS: BondDef[] = [
  {
    a: 'aren', b: 'mira',
    talks: [
      talk(
        ['mira', 'happy', 'Lembra do pomar do Hadric? Você caiu da macieira e jurou que foi um "pouso planejado".'],
        ['aren', 'angry', 'Foi planejado! Eu só não planejei o galho quebrar.'],
        ['mira', 'happy', 'E eu é que levei a bronca por você. Como sempre.'],
        ['aren', 'happy', 'Então eu te devo uma maçã. Ou umas cem.'],
      ),
      talk(
        ['aren', 'neutral', 'Mira... por que você virou mercenária? Antes você queria ser cartógrafa.'],
        ['mira', 'sad', 'Meu pai deixou dívidas com gente que não aceita desculpa. Mapas não pagam isso. Espadas pagam.'],
        ['aren', 'sad', 'Você nunca me contou.'],
        ['mira', 'neutral', 'Você ia querer ajudar. E aí seriam duas pessoas devendo, em vez de uma.'],
        ['aren', 'angry', 'Então a partir de hoje são duas. Não discute.'],
      ),
      talk(
        ['mira', 'neutral', 'Aren. Seja lá no que você vai se transformar com essa Crista... herói, rei, lenda...'],
        ['aren', 'surprised', '...Rei?'],
        ['mira', 'happy', 'Força de expressão. Escuta: eu continuo sendo quem te puxa do rio quando você escorrega.'],
        ['aren', 'happy', 'E eu continuo sendo quem cai da macieira por você.'],
        ['mira', 'happy', 'Combinado. Mas a dívida das maçãs continua de pé.'],
      ),
    ],
  },
  {
    a: 'aren', b: 'hadric',
    talks: [
      talk(
        ['hadric', 'angry', 'Pés mais abertos, rapaz. Você segura a espada como quem segura um remo.'],
        ['aren', 'sad', 'Eu passei a vida remando, Hadric.'],
        ['hadric', 'happy', 'E agora vai passar o resto dela lutando. Outra vez. Do começo.'],
      ),
      talk(
        ['aren', 'neutral', 'Por que você ficou tantos anos cuidando de um farol numa vila de pescadores?'],
        ['hadric', 'neutral', 'Porque fiz um juramento a alguém que eu servia. Guardar a luz. E guardar o que ela protegia.'],
        ['aren', 'surprised', 'O que ela protegia?'],
        ['hadric', 'sad', 'Um dia eu te conto tudo. Hoje, basta saber que nunca me arrependi.'],
      ),
      talk(
        ['hadric', 'neutral', 'Sabe o que faz um líder, Aren? Não é a espada nem o sangue.'],
        ['aren', 'neutral', 'Então o quê?'],
        ['hadric', 'neutral', 'É carregar os outros quando eles não conseguem andar. E deixar que te carreguem quando é a sua vez.'],
        ['aren', 'happy', 'Você vem me carregando desde que eu era criança.'],
        ['hadric', 'happy', 'E você está ficando pesado. Já era hora de andar sozinho. Mas eu fico por perto.'],
      ),
    ],
  },
  {
    a: 'aren', b: 'kaira',
    talks: [
      talk(
        ['kaira', 'angry', 'Me dá essa espada. Olha esse fio! Você anda cortando pedra com ela?'],
        ['aren', 'surprised', 'Só bandidos... e um ou outro escudo.'],
        ['kaira', 'angry', 'Escudo! Uma lâmina de rei, tratada como foice de capim. Senta. Eu amolo enquanto você escuta.'],
      ),
      talk(
        ['aren', 'sad', 'Kaira, a sua forja... queimou naquela noite, não foi?'],
        ['kaira', 'sad', 'Queimou. A bigorna do meu avô rachou no meio.'],
        ['kaira', 'happy', 'Mas fogo é coisa de ferreira, garoto. A gente reconstrói. Mais quente, mais forte.'],
        ['aren', 'happy', 'Quando tudo acabar, eu carrego as pedras.'],
        ['kaira', 'happy', 'Vou cobrar. E vai ser de graça.'],
      ),
      talk(
        ['kaira', 'neutral', 'Toma. Fiz no acampamento, com o resto do ferro dos portões que a gente rachou.'],
        ['aren', 'surprised', 'Um anel? Tem a sua marca de ferreira.'],
        ['kaira', 'happy', 'É pra lembrar que, rei ou vigia, você tem uma irmã mais velha que bate forte.'],
        ['aren', 'happy', 'Nunca vou tirar.'],
        ['kaira', 'angry', 'Acho bom. E se perder, eu forjo outro e te dou com o martelo junto.'],
      ),
    ],
  },
  {
    a: 'hadric', b: 'brielle',
    talks: [
      talk(
        ['brielle', 'neutral', 'Sir Hadric, como era meu pai quando jovem? Ele nunca fala de si mesmo.'],
        ['hadric', 'happy', 'Gerold? Barulhento. Atrasado para tudo. E o primeiro a entrar em qualquer briga.'],
        ['brielle', 'happy', 'Então eu puxei a ele em tudo, menos no atraso.'],
      ),
      talk(
        ['hadric', 'neutral', 'Na ponte de Valmora, eu caí do cavalo com três lanças apontadas para mim.'],
        ['brielle', 'surprised', 'E o que aconteceu?'],
        ['hadric', 'happy', 'Seu pai voltou. Contra ordens, contra o bom senso. Voltou e me arrastou de lá pela capa.'],
        ['brielle', 'sad', 'Ele nunca me contou isso.'],
        ['hadric', 'neutral', 'Homens bons não contam as dívidas que os outros têm com eles. Eu conto por ele.'],
      ),
      talk(
        ['brielle', 'neutral', 'Meu pai começou a me ensinar a Guarda do Farol. A patrulha caiu antes de ele terminar.'],
        ['hadric', 'neutral', 'A Guarda do Farol... Faz vinte anos que não vejo alguém usá-la.'],
        ['brielle', 'sad', 'O senhor me ensinaria o resto?'],
        ['hadric', 'happy', 'Amanhã, antes do sol. E sem atraso, Ventor.'],
        ['brielle', 'happy', 'Nunca, senhor.'],
      ),
    ],
  },
  {
    a: 'lys', b: 'ilian',
    talks: [
      talk(
        ['ilian', 'neutral', 'Vou rezar ao sol antes de dormir. Quer rezar comigo, Irmã Lys?'],
        ['lys', 'sad', 'Eu... ainda não sei se tenho direito. Passei anos cantando para o sol morrer.'],
        ['ilian', 'happy', 'O sol não guarda rancor. Ele nasce para todo mundo, até para quem não pediu.'],
      ),
      talk(
        ['lys', 'neutral', 'O Salmo do Sono tem uma melodia bonita. Isso é o pior dele.'],
        ['ilian', 'surprised', 'Você ainda lembra?'],
        ['lys', 'neutral', 'Cada nota. Mas descobri que, cantada ao contrário, ela não faz dormir. Faz acordar.'],
        ['ilian', 'happy', 'Então ensina pra mim. Vamos usar a música deles contra eles.'],
      ),
      talk(
        ['ilian', 'happy', 'Terminei! A melodia do salmo ao contrário, com as palavras das orações do santuário.'],
        ['lys', 'happy', 'É a primeira oração nova em cem anos, Ilian.'],
        ['ilian', 'neutral', 'Precisa de um nome.'],
        ['lys', 'neutral', '"Canto do Despertar." Para todos que a Ordem mandou dormir.'],
        ['ilian', 'happy', 'Que o sol a ouça. E que ela chegue até a Capital.'],
      ),
    ],
  },
  {
    a: 'mira', b: 'sorrel',
    talks: [
      talk(
        ['sorrel', 'neutral', 'Pra ficar registrado: eram três moedas.'],
        ['mira', 'angry', 'Cinco. Duas de juros pela vez que você me deixou presa numa carroça de nabos.'],
        ['sorrel', 'happy', 'A carroça era o melhor esconderijo da cidade! Você saiu cheirando bem, até.'],
      ),
      talk(
        ['mira', 'neutral', 'Sorrel... naquela noite no pântano, quando os guardas cercaram a gente. Você podia ter fugido sozinha.'],
        ['sorrel', 'neutral', 'Podia.'],
        ['mira', 'surprised', 'Por que não fugiu?'],
        ['sorrel', 'sad', 'Porque você era a única pessoa do vale que não me olhava como ladra. Só como devedora.'],
        ['mira', 'happy', 'É quase a mesma coisa.'],
        ['sorrel', 'happy', 'Não é, não.'],
      ),
      talk(
        ['sorrel', 'neutral', 'Toma. Uma adaga de Vessaria. Vale bem mais que cinco moedas.'],
        ['mira', 'surprised', 'Você está... pagando uma dívida? Você está doente?'],
        ['sorrel', 'happy', 'Estou zerando a conta. Pra começar outra: agora você me deve um favor.'],
        ['mira', 'happy', 'Combinado, sócia. Mas nada de carroça de nabos.'],
      ),
    ],
  },
  {
    a: 'wren', b: 'corvin',
    talks: [
      talk(
        ['corvin', 'happy', 'Essas penas nas suas flechas! De que ave são? A curvatura é perfeita para a estabilidade do voo!'],
        ['wren', 'neutral', '...Gavião.'],
        ['corvin', 'happy', 'Fascinante! Posso medir? Posso pesar? Posso...'],
        ['wren', 'angry', 'Não.'],
      ),
      talk(
        ['corvin', 'happy', 'Tive uma ideia: uma ponta oca com pó de brasa. A flecha acerta e... bum!'],
        ['wren', 'surprised', 'Bum?'],
        ['corvin', 'sad', 'Um bum pequeno. Na maioria das vezes. Testei três ontem e só uma explodiu na minha mão.'],
        ['wren', 'happy', '...Me dá uma. Eu atiro. Você fica longe.'],
      ),
      talk(
        ['wren', 'sad', 'Minha família virou Esvaída quando a névoa subiu. Eu vi. Não pude fazer nada.'],
        ['corvin', 'sad', 'Wren... eu sinto muito.'],
        ['wren', 'neutral', 'Você estuda tudo. Acha que tem volta? Pra quem o Cinzento levou?'],
        ['corvin', 'neutral', 'Não sei. Mas a mão do Aren queimou a névoa. Se a luz desfaz, talvez a luz também devolva.'],
        ['corvin', 'happy', 'Eu prometo procurar. Com todo o cuidado. E sem nenhum bum.'],
        ['wren', 'happy', '...Obrigada, Corvin.'],
      ),
    ],
  },
  {
    a: 'kaira', b: 'corvin',
    talks: [
      talk(
        ['kaira', 'angry', 'Corvin! Por que a minha bigorna de campanha está verde e fumegando?'],
        ['corvin', 'surprised', 'Ah. Isso. Era o único metal frio o bastante para o meu experimento.'],
        ['kaira', 'angry', 'Encosta de novo na minha bigorna e o experimento vai ser você.'],
      ),
      talk(
        ['corvin', 'neutral', 'Kaira, e se você temperasse o aço com sal de brasa em vez de água?'],
        ['kaira', 'neutral', 'Sal de brasa? ...O aço ficaria mais duro. E mais quebradiço, se errar a dose.'],
        ['corvin', 'happy', 'Eu acerto a dose. Você acerta o martelo.'],
        ['kaira', 'happy', 'Tá bom, alquimista. Mas se explodir, você limpa.'],
      ),
      talk(
        ['kaira', 'surprised', 'Olha isso. Não lascou. Nem com o machado inteiro em cima.'],
        ['corvin', 'happy', 'Aço de brasa! O primeiro em séculos! Precisamos de um nome melhor. "Liga Ash-Forjaluz"?'],
        ['kaira', 'happy', '"Aço Forjaluz-Ash." Eu bati mais.'],
        ['corvin', 'happy', 'Justo. Sócios?'],
        ['kaira', 'happy', 'Sócios. Mas a bigorna continua sendo minha.'],
      ),
    ],
  },
  {
    a: 'iara', b: 'sorrel',
    talks: [
      talk(
        ['iara', 'angry', 'Eu conheço essa cara. Você vendia sal molhado como se fosse sal de primeira no cais de Salgema.'],
        ['sorrel', 'surprised', 'Molhado? Era "sal com umidade natural do litoral". Tem diferença.'],
        ['iara', 'angry', 'A diferença foi a peixaria da minha tia apodrecer em uma semana.'],
        ['sorrel', 'sad', '...Eu devo um barril pra sua tia, né?'],
      ),
      talk(
        ['sorrel', 'neutral', 'Ei, arpoadora. Os corsários escondem a carga nas grutas do dique, não escondem?'],
        ['iara', 'neutral', 'Nas três grutas da maré baixa. Como você sabe?'],
        ['sorrel', 'happy', 'Porque é onde eu esconderia. Contrabandista reconhece contrabandista.'],
        ['iara', 'happy', 'Então hoje você vai contrabandear pro lado certo. Me ajuda a esvaziar as grutas.'],
      ),
      talk(
        ['iara', 'happy', 'Minha tia mandou dizer que a dívida do sal está paga. Você devolveu três barris de pólvora da Ordem pra ela.'],
        ['sorrel', 'surprised', 'Ela vendeu?'],
        ['iara', 'happy', 'Explodiu um barco corsário com eles. Disse que foi o melhor negócio da vida dela.'],
        ['sorrel', 'happy', 'Gosto dessa senhora. Acho que achei uma sócia.'],
        ['iara', 'neutral', 'Achou uma família, Sorrel. Mas se vender sal molhado de novo, eu te jogo no mar.'],
      ),
    ],
  },
  {
    a: 'hadric', b: 'iara',
    talks: [
      talk(
        ['hadric', 'neutral', 'Você segura o arpão como lança de cerco. Quem te ensinou?'],
        ['iara', 'neutral', 'Meu avô. Ele dizia que tinha servido num farol de pescadores, ao norte, antes da guerra.'],
        ['hadric', 'surprised', 'Um farol de pescadores... Como era o nome dele?'],
        ['iara', 'neutral', 'Tobias Salmar. Por quê?'],
      ),
      talk(
        ['hadric', 'sad', 'Tobias Salmar segurou a escada do Farol de Brasalva comigo, na noite em que a Ordem veio pela primeira vez.'],
        ['iara', 'surprised', 'Então o senhor é o "cavaleiro teimoso" das histórias dele!'],
        ['hadric', 'happy', 'Teimoso? Ele contava isso?'],
        ['iara', 'happy', 'Contava que o senhor caiu da escada duas vezes e subiu três.'],
      ),
      talk(
        ['iara', 'sad', 'Meu avô morreu acreditando que os Faróis nunca mais iam acender.'],
        ['hadric', 'neutral', 'Ele estava errado. Três já brilham. E o quarto é o da casa dele.'],
        ['iara', 'neutral', 'Então eu subo a escada do Farol das Marés por ele.'],
        ['hadric', 'happy', 'Suba. E se cair, suba de novo. É o jeito Salmar.'],
        ['iara', 'happy', 'É o jeito Salmar.'],
      ),
    ],
  },
  // --- Capítulo 5: laços novos com o Corvin (um deles o traz de volta no Cap. 7) e com a guia Runa ---
  {
    a: 'aren', b: 'corvin',
    talks: [
      talk(
        ['corvin', 'happy', 'Aren! Fica parado. Só um minuto. Quero ver se a Crista esquenta mais perto do fogo ou longe dele.'],
        ['aren', 'surprised', 'Você trouxe uma balança, um termômetro e... isso é uma colher?'],
        ['corvin', 'neutral', 'A colher é para a sopa. O resto é para a ciência.'],
        ['aren', 'happy', 'Tá bom. Um minuto. Mas a sopa é minha.'],
      ),
      talk(
        ['aren', 'neutral', 'Você nunca dorme perto da fogueira. Fica sempre na beirada, olhando o escuro.'],
        ['corvin', 'sad', 'No inverno em que eu nasci, o sol quase não subiu. Minha aldeia queimou os móveis, depois as portas, depois os livros.'],
        ['corvin', 'sad', 'Minha mãe guardou um só: um tratado sobre o fogo. Eu aprendi a ler nele. Tenho medo do frio desde então.'],
        ['aren', 'neutral', 'Então senta mais perto. A fogueira é de todo mundo.'],
      ),
      talk(
        ['corvin', 'neutral', 'Aren, se um dia eu fizer uma conta errada... uma das grandes... você me avisa?'],
        ['aren', 'neutral', 'Eu aviso. E se você não ouvir, eu vou atrás de você.'],
        ['corvin', 'surprised', 'Até onde?'],
        ['aren', 'happy', 'Até onde precisar. Você me ensinou que todo problema tem solução. Inclusive você.'],
        ['corvin', 'happy', 'Isso foi quase um elogio. Vou anotar.'],
      ),
    ],
  },
  {
    a: 'lys', b: 'corvin',
    talks: [
      talk(
        ['lys', 'angry', 'Mostra as mãos. De novo queimadas, Corvin?'],
        ['corvin', 'happy', 'Queimaduras de primeiro grau! Quase de segundo! Foi por uma boa causa.'],
        ['lys', 'neutral', 'Toda causa sua é boa até explodir. Fica quieto que eu passo o unguento.'],
      ),
      talk(
        ['corvin', 'neutral', 'Lys, o Salmo do Sono... o que ele prometia, exatamente?'],
        ['lys', 'sad', 'Que o frio ia acabar. A fome, a dor, o medo. Tudo. Bastava parar de lutar e dormir.'],
        ['corvin', 'sad', 'Às vezes isso não me parece tão ruim.'],
        ['lys', 'angry', 'Parece bom porque é mentira. O Sono não acaba com a dor. Acaba com quem sente.'],
      ),
      talk(
        ['lys', 'neutral', 'Corvin. Promete uma coisa.'],
        ['corvin', 'neutral', 'Depende. Envolve parar de fazer experimentos?'],
        ['lys', 'neutral', 'Se um dia você ouvir uma voz prometendo o fim do frio sem custo nenhum, me chama. Eu conheço essa voz.'],
        ['corvin', 'sad', 'E se eu não conseguir chamar?'],
        ['lys', 'happy', 'Então eu vou te achar e cantar mais alto que ela. Eu canto mal. Funciona.'],
      ),
    ],
  },
  {
    a: 'wren', b: 'runa',
    talks: [
      talk(
        ['runa', 'neutral', 'Você pisa como caçadora de bosque. Na neve, isso deixa rastro de urso.'],
        ['wren', 'angry', 'Na neve, a sua flecha cai antes do alvo. Eu vi.'],
        ['runa', 'happy', 'Vento do norte. Ele empurra para a esquerda. Mira dois dedos à direita.'],
        ['wren', 'neutral', '...Funcionou. Ensina mais.'],
      ),
      talk(
        ['wren', 'sad', 'Minha mestra virou Esvaída. Eu tive que... no Bosque dos Sussurros.'],
        ['runa', 'sad', 'Os lobos da minha aldeia também. A Ordem pôs o cinza nos olhos deles, e eles não me reconheceram mais.'],
        ['wren', 'neutral', 'Dói menos com o tempo?'],
        ['runa', 'neutral', 'Não. Mas a gente aprende a carregar. Igual aljava cheia.'],
      ),
      talk(
        ['runa', 'happy', 'Quando isso acabar, vem caçar comigo no Passo da Geada. Só nós duas e o vento.'],
        ['wren', 'happy', 'Só se eu puder ensinar você a andar em silêncio no bosque.'],
        ['runa', 'happy', 'Trato feito, caçadora.'],
        ['wren', 'happy', 'Trato feito, guia.'],
      ),
    ],
  },
  {
    a: 'brielle', b: 'runa',
    talks: [
      talk(
        ['brielle', 'angry', 'Minha égua afunda até o joelho nessa neve. Como vocês viajam por aqui?'],
        ['runa', 'neutral', 'A pé. E devagar. Cavalo é coisa de quem tem estrada.'],
        ['brielle', 'neutral', 'Então me ensina o caminho mais firme. Eu não vou deixar a Estrela para trás.'],
      ),
      talk(
        ['runa', 'neutral', 'Os cavaleiros de Solmarch nunca subiram o Passo. Nem quando a Ordem chegou.'],
        ['brielle', 'sad', 'Eu sei. O rei achava que o norte não valia a viagem. Desculpa, Runa.'],
        ['runa', 'surprised', 'Uma cavaleira pedindo desculpa? Isso nunca aconteceu aqui em cima.'],
        ['brielle', 'neutral', 'Então que seja a primeira vez de muitas coisas.'],
      ),
      talk(
        ['brielle', 'happy', 'Olha só: a Estrela aprendeu a andar no gelo. Escorregou só três vezes hoje.'],
        ['runa', 'happy', 'Três! Quando eu cheguei aqui, eu escorregava dez.'],
        ['brielle', 'neutral', 'Quando a guerra acabar, Solmarch vai abrir uma estrada até o Passo. Eu prometo.'],
        ['runa', 'happy', 'Então eu guio o primeiro cavalo. E aviso onde a neve é funda.'],
      ),
    ],
  },
  // --- Cap. 6: a Guardiã Vela ---
  {
    a: 'wren', b: 'vela_guardian',
    talks: [
      talk(
        ['wren', 'neutral', 'Você segura o arco igualzinho. O polegar por fora.'],
        ['vela_guardian', 'happy', 'E você ainda fecha o olho esquerdo. Eu falei mil vezes pra não fechar.'],
        ['wren', 'sad', 'Eu fechei por seis anos. Achando que você tinha morrido.'],
        ['vela_guardian', 'sad', 'Eu também achava. A névoa é boa nisso.'],
      ),
      talk(
        ['vela_guardian', 'sad', 'No santuário, você parou na minha frente sem arma. Por quê?'],
        ['wren', 'neutral', 'Porque você me ensinou: quem atira sem olhar o alvo acerta o que não devia.'],
        ['vela_guardian', 'happy', 'Eu ensinei isso? Eu era melhor professora do que lembrava.'],
      ),
      talk(
        ['wren', 'happy', 'Quando tudo acabar, a gente volta pro bosque. Planta as árvores que queimaram.'],
        ['vela_guardian', 'neutral', 'Árvore demora. Cinquenta anos pra fazer sombra.'],
        ['wren', 'happy', 'Então a gente começa amanhã cedo.'],
        ['vela_guardian', 'happy', 'Sem fechar o olho esquerdo.'],
      ),
    ],
  },
  {
    a: 'hadric', b: 'vela_guardian',
    talks: [
      talk(
        ['hadric', 'neutral', 'Guardiã do Bosque. Eu guardei o Farol de Brasalva por trinta anos.'],
        ['vela_guardian', 'sad', 'Então o senhor sabe. A vigília pesa mais à noite.'],
        ['hadric', 'sad', 'Pesa. E pesa mais quando a gente falha.'],
      ),
      talk(
        ['vela_guardian', 'sad', 'Eu deixei a névoa entrar no bosque. Abri o portão, achando que era gente pedindo abrigo.'],
        ['hadric', 'neutral', 'E eu dormi na noite da Chuva de Brasas. Cada guardião tem a sua noite.'],
        ['vela_guardian', 'neutral', 'O que o senhor fez depois?'],
        ['hadric', 'happy', 'Acordei. E fiquei acordado. É o que dá pra fazer.'],
      ),
      talk(
        ['hadric', 'happy', 'Quando acenderem os sete, os Faróis vão precisar de guardiões de novo.'],
        ['vela_guardian', 'surprised', 'O senhor está me oferecendo um posto?'],
        ['hadric', 'neutral', 'Estou oferecendo companhia na vigília. O posto vem junto.'],
      ),
    ],
  },
];
