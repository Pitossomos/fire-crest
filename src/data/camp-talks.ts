import type { CampSegment, CampTalk, DialogueLine, Mood } from './types';

/** Atalho: falas de um herói (todas à esquerda) para um trecho da campanha. */
function camp(characterId: string, segment: CampSegment, ...lines: [Mood, string][]): CampTalk {
  return {
    characterId,
    segment,
    lines: lines.map(([mood, text]): DialogueLine => ({ speakerId: characterId, side: 'left', text, mood })),
  };
}

/**
 * Conversas à beira da fogueira. Os trechos são: c1a (começo do Capítulo 1),
 * c1b (fim do Capítulo 1), c2a (começo do Capítulo 2), c2b (fim do Capítulo 2),
 * c3a (chegada à Capital), c3b (depois do mercado e dos aquedutos),
 * c4a (chegada à Costa das Marés) e c4b (diante do dique).
 */
export const CAMP_TALKS: CampTalk[] = [
  camp('aren', 'c1a', ['sad', 'Ainda sinto o cheiro de fumaça de Brasalva na roupa.'], ['neutral', 'Mas a Crista... quando eu fecho a mão, ela fica quentinha. Como se dissesse "continua".']),
  camp('aren', 'c1b', ['neutral', 'Um farol aceso. Faltam seis.'], ['happy', 'Engraçado: quanto mais longe de casa, mais gente eu chamo de casa.']),
  camp('aren', 'c2a', ['neutral', 'A estrada do rei. Do meu... pai. Ainda é estranho dizer isso.'], ['happy', 'Mas eu durmo melhor sabendo que vocês estão por perto.']),
  camp('aren', 'c2b', ['angry', 'O Grão-Hierofante quer fundir as brasas. Não vou deixar.'], ['happy', 'E quando tudo acabar, a gente volta pra Brasalva e come as maçãs do Hadric. Todas.']),
  camp('aren', 'c3a', ['sad', 'Cresci ouvindo que a Capital era a cidade mais clara do mundo.'], ['angry', 'Agora só tem fumaça. Isso não fica assim.']),
  camp('aren', 'c3b', ['neutral', 'O povo cantou o hino dos Faróis na praça.'], ['happy', 'Não cantaram pra mim. Cantaram pra eles mesmos. Melhor assim.']),
  camp('aren', 'c4a', ['neutral', 'O mar. Nunca tinha visto o mar.'], ['happy', 'É do tamanho da coragem que a gente vai precisar.']),
  camp('aren', 'c4b', ['angry', 'Uma almirante da Ordem prende um povo inteiro com a maré.'], ['neutral', 'Amanhã a maré baixa. E a gente atravessa.']),

  camp('mira', 'c1a', ['happy', 'Dorme, herói. Eu fico de vigia. Alguém aqui precisa ter juízo.']),
  camp('mira', 'c1b', ['neutral', 'Nunca pensei que fosse sentir falta da vila.'], ['happy', 'Mentira. Sinto falta da cama. A vila pode esperar.']),
  camp('mira', 'c2a', ['angry', 'Sorrel me deve cinco moedas e ainda quer dividir a fogueira.'], ['happy', 'Tá bom, pode ficar. Mas o lado quente é meu.']),
  camp('mira', 'c2b', ['neutral', 'A Capital, hein? Lá tem muito ouro. E muita gente cobrando dívida.'], ['happy', 'Sorte que eu ando com um rei agora.']),
  camp('mira', 'c3a', ['surprised', 'Olha o tamanho dessas muralhas! Quantas dívidas cabem lá dentro?'], ['happy', 'Brincadeira. Quase.']),
  camp('mira', 'c3b', ['neutral', 'Uma velha do mercado me deu pão e não quis moeda.'], ['sad', 'Fazia tempo que ninguém me dava nada de graça.']),
  camp('mira', 'c4a', ['angry', 'Areia na bota, areia na espada, areia no pão.'], ['happy', 'Pelo menos o sal conserva a gente. Dizem.']),
  camp('mira', 'c4b', ['neutral', 'Os pescadores me ensinaram um nó que não solta.'], ['happy', 'Vou usar na bolsa do Sorrel.']),

  camp('hadric', 'c1a', ['neutral', 'Durma com a bota no pé, rapaz. Bandido não espera ninguém se calçar.']),
  camp('hadric', 'c1b', ['sad', 'Contei a verdade ao Aren. Esperei a vida inteira por esse dia e ainda assim não estava pronto.']),
  camp('hadric', 'c2a', ['happy', 'A filha do Gerold, lutando ao meu lado. O velho ia rir até perder o fôlego.']),
  camp('hadric', 'c2b', ['neutral', 'Já vi o trono de Solmarch de perto. É só uma cadeira dura.'], ['neutral', 'O que importa é quem senta nela. E por quê.']),
  camp('hadric', 'c3a', ['sad', 'Ysolde era a melhor cadete que eu já treinei.'], ['neutral', 'Às vezes a gente ensina a lança e esquece de ensinar o porquê.']),
  camp('hadric', 'c3b', ['neutral', 'Os aquedutos foram ideia do seu avô, Aren.'], ['happy', 'Ele dizia que um rei se mede pela água que chega na casa mais pobre.']),
  camp('hadric', 'c4a', ['sad', 'Lutei nesta costa há vinte anos. As dunas andaram, mas as cruzes continuam.']),
  camp('hadric', 'c4b', ['neutral', 'O Farol das Marés não se acende com fogo só. Precisa da maré certa.'], ['happy', 'Tobias sabia. A neta dele também.']),

  camp('kaira', 'c1a', ['angry', 'Se eu pego o Grull, eu faço dele uma ferradura.'], ['happy', 'Mas primeiro: quem quer pão tostado na brasa?']),
  camp('kaira', 'c1b', ['neutral', 'Arrumei uma bigorna de campanha. Pequena, mas bate certo.'], ['happy', 'Tragam as armas de vocês. A Kaira conserta tudo, menos coração partido.']),
  camp('kaira', 'c2a', ['surprised', 'Cavalo de cavaleira come mais que eu! E olha que eu como bem.']),
  camp('kaira', 'c2b', ['happy', 'Quando a gente chegar na Capital, eu quero ver a forja real. Dizem que é do tamanho de uma casa.']),
  camp('kaira', 'c3a', ['angry', 'A forja real está fria. Fria! Que tipo de gente apaga uma forja?']),
  camp('kaira', 'c3b', ['happy', 'Consertei as lanças da milícia. Agora eles batem certo.'], ['neutral', 'Um deles me pediu aula. Vou cobrar em pão.']),
  camp('kaira', 'c4a', ['angry', 'Maresia enferruja tudo! Vou passar a noite oleando lâmina.']),
  camp('kaira', 'c4b', ['happy', 'Forjei pontas novas pros arpões da vila. Pesadas, do jeito certo.'], ['neutral', 'Peixe-espada que se cuide. Corsário também.']),

  camp('ilian', 'c1a', ['neutral', 'Meu mestre dizia que cada fogueira é um pedacinho do sol que alguém guardou.'], ['happy', 'Esta aqui está bem guardada.']),
  camp('ilian', 'c1b', ['sad', 'Rezo pelos que a Ordem apagou. Até pelos monges. Eles também foram enganados.']),
  camp('ilian', 'c2a', ['happy', 'O pântano tem vaga-lumes! Parecem orações que aprenderam a voar.']),
  camp('ilian', 'c2b', ['neutral', 'A catedral de Vessaria era do sol. Um dia ela vai ser de novo. Eu prometo.']),
  camp('ilian', 'c3a', ['neutral', 'A Catedral Solar fica no alto da cidade. É de lá que o sol era saudado toda manhã.'], ['sad', 'Hoje ninguém sobe aquelas escadas.']),
  camp('ilian', 'c3b', ['sad', 'Mestre Oswin sorriu no fim. Acho que ele só queria ver a água correr.']),
  camp('ilian', 'c4a', ['neutral', 'Em Salgema rezam pra lua, não pro sol. Por causa das marés.'], ['happy', 'Acho bonito. Luz é luz.']),
  camp('ilian', 'c4b', ['sad', 'Os feridos do porto não tinham nada além de água salgada para os cortes.'], ['neutral', 'Arde, mas limpa. Como a verdade.']),

  camp('wren', 'c1a', ['neutral', '...Silêncio. Dá pra ouvir a floresta daqui.']),
  camp('wren', 'c1b', ['sad', 'Vela me ensinou a caçar. Agora ela descansa.'], ['neutral', 'Eu caço por ela também.']),
  camp('wren', 'c2a', ['neutral', 'Os rastros no pântano são velhos. A Ordem não passa por aqui faz tempo.'], ['happy', 'Durmam tranquilos. Eu vigio.']),
  camp('wren', 'c2b', ['neutral', 'Cidade grande faz barulho demais.'], ['happy', 'Mas vocês fazem um barulho bom.']),
  camp('wren', 'c3a', ['neutral', 'Muito telhado. Pouco céu.'], ['happy', 'Mas os pombos daqui são gordos.']),
  camp('wren', 'c3b', ['neutral', 'Lá embaixo, nos canais, ouvi passos que não eram nossos.'], ['angry', 'Alguém está vigiando a gente.']),
  camp('wren', 'c4a', ['happy', 'Gaivota rouba peixe da mão. Gostei delas.'], ['neutral', 'O vento daqui empurra a flecha. Preciso de uns dias.']),
  camp('wren', 'c4b', ['neutral', 'Os passos que eu ouvia na Capital... ouvi de novo no cais.'], ['angry', 'Alguém veio atrás da gente até aqui.']),

  camp('lys', 'c1a', ['neutral', 'Deixem eu ver esses cortes. Não, Kaira, "é só um arranhão" não é diagnóstico.']),
  camp('lys', 'c1b', ['sad', 'Às vezes ainda acordo cantando o Salmo do Sono.'], ['happy', 'Mas agora tem alguém por perto pra me acordar de volta.']),
  camp('lys', 'c2a', ['neutral', 'As ervas do pântano curam febre. Vou colher umas antes de partirmos.']),
  camp('lys', 'c2b', ['angry', 'As cartas de Malachar... o Hierofante sabe de tudo. Precisamos ser mais rápidos que ele.']),
  camp('lys', 'c3a', ['sad', 'Ancel me ensinou a ler. Usando o livro do Sono, mas me ensinou.'], ['angry', 'Não vou deixar ele queimar mais nada.']),
  camp('lys', 'c3b', ['neutral', 'Tratei de doze queimados hoje.'], ['happy', 'Nenhum pediu o Sono. Todos pediram água. É um bom sinal.']),
  camp('lys', 'c4a', ['neutral', 'As crianças do porto nunca ouviram falar do Sono.'], ['happy', 'Que continue assim.']),
  camp('lys', 'c4b', ['sad', 'Os presos do dique são pescadores. Só pescadores.'], ['angry', 'Teodora Vass vai responder por cada um.']),

  camp('corvin', 'c1a', ['happy', 'Alguém viu meu caderno? Tem uma fórmula nova! Ou um mapa. Ou uma receita de sopa.']),
  camp('corvin', 'c1b', ['surprised', 'Medi a Crista do Aren enquanto ele dormia. Ela pulsa no ritmo do coração dele!'], ['sad', 'Ele não gostou de acordar com um termômetro na mão.']),
  camp('corvin', 'c2a', ['happy', 'A pira de Brasalva deixou todo mundo mais forte. Minha teoria: o sol gosta de vocês.']),
  camp('corvin', 'c2b', ['neutral', 'Fundir todas as brasas numa só... é a ideia mais brilhante e mais horrível que já ouvi.']),
  camp('corvin', 'c3a', ['happy', 'A biblioteca real! Dizem que tem um tratado sobre a Chuva de Brasas!'], ['surprised', 'Se ainda existir. Se não estiver em cinzas. Se não estiver vigiado. Detalhes.']),
  camp('corvin', 'c3b', ['happy', 'Calculei a pressão da comporta de cabeça!'], ['neutral', 'Errei por pouco. Mas a água subiu, então foi um erro elegante.']),
  camp('corvin', 'c4a', ['happy', 'Maré é a lua puxando o mar! Matemática pura!'], ['surprised', 'Por que vocês estão olhando assim? É fascinante!']),
  camp('corvin', 'c4b', ['neutral', 'Calculei a próxima maré baixa. Quatro horas e meia.'], ['happy', 'A Iara disse quatro e quarenta. Ela acertou. Vou fingir que eu também.']),

  camp('brielle', 'c1a', ['neutral', 'Uma cavaleira dorme com a lança ao lado. Nunca se sabe.']),
  camp('brielle', 'c1b', ['neutral', 'Ouvi histórias do Farol de Brasalva desde pequena. Nunca pensei que veria aceso.']),
  camp('brielle', 'c2a', ['sad', 'Minha patrulha inteira caiu na estrada. Eu ainda conto os nomes antes de dormir.'], ['happy', 'Agora eu conto os de vocês também. Vivos.']),
  camp('brielle', 'c2b', ['angry', 'Draven usava a mesma capa que meu pai.'], ['neutral', 'Eu vou honrá-la melhor do que ele.']),
  camp('brielle', 'c3a', ['neutral', 'Meu pai jurou a bandeira na cidadela. Eu nunca a vi.'], ['happy', 'Amanhã eu vejo. Com vocês.']),
  camp('brielle', 'c3b', ['angry', 'Os sinos tocaram alarme. A Ordem vai mandar tudo o que tem.'], ['neutral', 'Ótimo. Assim a gente não precisa procurar.']),
  camp('brielle', 'c4a', ['neutral', 'Cavalo não gosta de areia funda. Nem eu.'], ['happy', 'Mas a praia ao amanhecer... vale a lama.']),
  camp('brielle', 'c4b', ['angry', 'A frota da Almirante bloqueia a enseada inteira.'], ['neutral', 'Meu pai dizia: cerco se quebra pelo lado que ninguém vigia.']),

  camp('sorrel', 'c1a', ['happy', 'Fogueira, comida e ninguém me cobrando nada? Isso aqui é um sonho.']),
  camp('sorrel', 'c1b', ['neutral', 'Dizem que os Faróis voltaram a acender no norte. Bom pros negócios.']),
  camp('sorrel', 'c2a', ['happy', 'Conheço um atalho por baixo das muralhas de Vessaria. Molhado, mas discreto.']),
  camp('sorrel', 'c2b', ['neutral', 'Nunca fiquei tanto tempo com o mesmo grupo.'], ['happy', 'Não espalhem, mas acho que gosto de vocês.']),
  camp('sorrel', 'c3a', ['happy', 'Conheço três jeitos de entrar na Capital sem passar pelo portão.'], ['neutral', 'Os três estão fechados. A Ordem aprende rápido.']),
  camp('sorrel', 'c3b', ['neutral', 'Os contrabandistas da cidade baixa querem ajudar.'], ['happy', 'De graça. Eu também não acreditei.']),
  camp('sorrel', 'c4a', ['happy', 'Salgema! Vendi muito sal aqui. Uns secos, outros... nem tanto.'], ['sad', 'Melhor não falar meu nome no cais.']),
  camp('sorrel', 'c4b', ['neutral', 'Os corsários pagam bem por mapa do dique.'], ['happy', 'Vendi um. Errado. Com muito orgulho.']),

  camp('iara', 'c1a', ['neutral', 'Longe do mar eu durmo mal. Falta o barulho das ondas.'], ['happy', 'Alguém aí ronca alto? Serve.']),
  camp('iara', 'c1b', ['happy', 'Meu avô dizia que os Faróis voltariam a acender. Eu ria dele.'], ['neutral', 'Hoje eu devo um pedido de desculpas a um túmulo.']),
  camp('iara', 'c2a', ['neutral', 'Rio também tem correnteza. Mais preguiçosa, mas tem.'], ['happy', 'Me deem um barco e eu levo vocês a qualquer lugar.']),
  camp('iara', 'c2b', ['sad', 'Tanta terra seca. Tanta gente sem peixe.'], ['neutral', 'Quando isso acabar, ensino a vila toda a pescar no rio.']),
  camp('iara', 'c3a', ['surprised', 'A Capital tem um porto de pedra! Com escada e tudo!'], ['angry', 'E nenhum barco. A Ordem afundou todos.']),
  camp('iara', 'c3b', ['neutral', 'Na Capital eles pagam o peixe com moeda furada.'], ['happy', 'Aceitei. Moeda furada amarra bem na linha.']),
  camp('iara', 'c4a', ['angry', 'Seis meses escondida nas dunas, afundando barco de corsário à noite.'], ['happy', 'Agora eu tenho um exército. Cuidado, Almirante.']),
  camp('iara', 'c4b', ['sad', 'Meu irmão está preso no dique. Ou estava, na última maré.'], ['neutral', 'Eu conheço cada pedra daquele caminho. Vou trazer ele de volta.']),
];
