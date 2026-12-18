# Lore — A Crista de Fogo

## O mundo: Aldrenn, sob o Longo Crepúsculo

Há 300 anos o sol começou a enfraquecer. Os dias ficaram curtos e frios — a era chamada **Longo Crepúsculo**. Na noite em que o sol "sangrou", caiu a **Chuva de Brasas**: fragmentos de luz solar que se fundiram ao sangue de algumas pessoas, marcando-as com a **Crista de Fogo** — um brasão de chamas vivas na pele que concede poder e mantém a luz acesa ao redor.

Os primeiros portadores fundaram o **Reino de Solmarch** e acenderam os **Sete Faróis**, torres que guardam as fronteiras contra **o Cinzento**: uma névoa fria que apaga o fogo, a memória e a vontade. Quem é tocado vira um **Esvaído** — um corpo que anda, mas sem lembranças.

## O conflito

- **A Ordem do Ocaso** (antagonistas): uma igreja que prega que o sol *deve* morrer e que o Cinzento é o "Sono Sagrado", que acabará com todo o sofrimento. Seus inquisidores caçam os portadores da Crista e extraem as brasas para **apagar os Faróis**, um a um.
- **Solmarch está em ruínas**: o último rei-portador morreu há 20 anos. Os nobres disputam o trono e o povo esqueceu os Faróis. A Ordem cresceu nesse vácuo.
- **O segredo** (revelado aos poucos, no Cap. 5, e resolvido no Cap. 7): a Crista não é um dom — é o sol se *dividindo* para sobreviver. Se todas as brasas forem reunidas, o sol pode reacender… ou ser consumido por quem as reunir. É exatamente isso que o Grão-Hierofante da Ordem quer.

## Personagens jogáveis (Capítulo 1)

| Personagem | Classe | Gancho |
|---|---|---|
| **Aren Valdris** | Portador (lorde) | Jovem vigia da vila fronteiriça de Brasalva. A Crista desperta em sua mão quando a vila é atacada. Não sabe que é filho bastardo do último rei. |
| **Mira Tolven** | Espadachim | Amiga de infância, mercenária endividada, sarcástica e leal. |
| **Sir Hadric Moor** | Lanceiro | O último cavaleiro do Farol de Brasalva. Sabe quem Aren é e esconde isso. |
| **Kaira Forjaluz** | Guerreira (machado) | Ferreira de Brasalva, braços largos e pavio curto. Protege Aren como a um irmão mais novo e jura que foi ela quem amolou a Lâmina de Brasa. Está no time desde a Fase 1. |
| **Ilian Solvarr** | Mago de Luz | Último guardião de um santuário do sol à beira da ponte de Thornmere. Seu Tomo da Aurora queima os Esvaídos e os servos do Ocaso. Entra na Fase 2, quando Aren conversa com ele. |
| **Wren** | Arqueira | Caçadora órfã do Bosque dos Sussurros; perdeu a família para os Esvaídos. Entra no time no início da Fase 3. |
| **Irmã Lys** | Clériga | Noviça que desertou da Ordem do Ocaso ao ver o que fazem com os portadores. Entra na Fase 4 (conversa com Aren). |
| **Corvin Ash** | Piromante | Estudioso excêntrico que tenta replicar a Crista com alquimia. Entra na Fase 4. |

**Cabelos:** cada herói tem uma cor que o identifica no mapa e nos retratos. Aren tem cabelo azul, Mira roxo, Hadric branco, Kaira verde e Ilian dourado. Wren tem verde-musgo, Lys azul-claro e Corvin roxo-escuro.

## Antagonistas (Capítulo 1)

- **Brom, o Capanga** — braço direito de Grull, que lidera os batedores na Fase 1.
- **Grull, o Rasga-Cercas** — chefe bandido contratado pela Ordem (Fase 2).
- **Abade Morvane** — carcereiro de Cinzaforte, monge do Ocaso (Fase 4).
- **Vela Mortiça** — uma Esvaída que já foi a guardiã do bosque (Fase 3).
- **Inquisidora Seraphine Vael** — caçadora de portadores da Ordem e chefe final do capítulo. No fim, foge e promete voltar.

## Visual da Ordem do Ocaso — inspirado no Grande Esquema

O hábito da Ordem, e em especial o de Seraphine, se inspira no hábito dos monges do **Grande Esquema** (*Megaloschema*), da tradição ortodoxa do Leste Europeu:

- **Capuz pontudo** (estilo *koukoulion*) preto, cobrindo cabeça e ombros e caindo em painéis pelas costas.
- **Escapulário longo** (estilo *analavos*) na frente e atrás, bordado com **caveiras e ossos cruzados**, uma **cruz-escada sobre um monte** (o "Calvário") e **inscrições em letras cirílicas estilizadas** — na lore, uma escrita litúrgica da Ordem com versos sobre o "Sono Sagrado".
- Paleta: **preto absoluto** com bordados **vermelho-sangue e branco-osso**. O único "fogo" no visual são velas apagadas e fumaça.
- **Seraphine** se destaca dos monges comuns: escapulário mais ornamentado, um rosário de contas de cinza (*chotki*) no pulso como arma ritual e um **sol eclipsado** bordado no centro da cruz.
- Os **Monges do Ocaso** (inimigos genéricos) usam uma versão simplificada do mesmo hábito.

> No jogo, os sprites de monge e inquisidora já seguem essa paleta (`src/render/art.ts`). Retratos próprios para os diálogos virão no marco de polimento (M7).

## Capítulo 1 — Brasas no Vale

| # | Fase | Objetivo | Novidade | Recrutamento |
|---|---|---|---|---|
| 1 | **A Vila em Chamas** | Derrotar todos os inimigos | Tutorial: mover, atacar, terreno, fim de turno | Aren, Mira, Hadric, Kaira |
| 2 | **A Ponte de Thornmere** | Tomar o portão do outro lado da ponte | Triângulo de armas, gargalo, chefe Grull, conversa | Ilian (conversa com Aren) |
| 3 | **O Bosque dos Sussurros** | Sobreviver 8 turnos | Floresta, reforços, Esvaídos | Wren (entra no time no início) |
| 4 | **A Fortaleza de Cinzaforte** | Derrotar o chefe | Conversar, curar, portas | Lys (conversa com Aren), Corvin (libertado da cela) |
| 5 | **O Farol Apagado** | Derrotar a Inquisidora Seraphine | Mapa maior, chefe em terreno fortificado | — |

**Final do capítulo:** Seraphine foge. Aren reacende o Farol de Brasalva com sua Crista — o primeiro Farol reaceso em 20 anos. Hadric revela a verdadeira origem de Aren. Gancho: a Ordem já apagou três dos Sete Faróis.

---

# Capítulo 2 — O Caminho dos Faróis

Com o Farol de Brasalva aceso de novo, o grupo descobre que a Ordem do Ocaso já apagou três dos Sete Faróis. O mais próximo é o **Farol de Vessa**, ao sul. A cidade de **Vessaria** é governada pelo **Arquidiácono Malachar**, que transformou a antiga Catedral do Sol em templo do Ocaso. A pira de Brasalva aviva a brasa de cada herói: quem luta o bastante pode **evoluir** para uma classe avançada e, mais tarde, escolher um entre dois caminhos de mestre.

## Novos aliados

| Personagem | Classe | Gancho |
|---|---|---|
| **Ser Brielle Ventor** | Cavaleira (montada, lança) | Última cavaleira de uma patrulha de Solmarch e filha de Gerold Ventor, velho camarada de Hadric. Cabelo vermelho. Chega fugindo dos Cavaleiros do Ocaso e entra no time logo no início da Fase 1, ao reconhecer Hadric. |
| **Sorrel** | Batedora (espada, muito rápida) | Contrabandista do Pântano de Vessa e velha amiga (e credora) da Mira. Cabelo rosa. Na Fase 2, espera perto do grupo e entra quando **Mira** conversa com ela. |

## Novos inimigos

- **Cavaleiros do Ocaso** — montados, de armadura negra e lança. Correm longe na estrada, mas sofrem na floresta, nas colinas e no pântano.
- **Sentinelas Cinzentas** — antigas armaduras da guarda dos Faróis, animadas pelo Cinzento. Lentas e com muita defesa, mas quase sem resistência à magia.
- **Comandante Draven** — ex-cavaleiro de Solmarch e líder dos Cavaleiros do Ocaso.
- **Guardião Afogado** — a armadura do antigo guardião do Farol de Vessa, presa no pântano.
- **Arquidiácono Malachar** — senhor de Vessaria, com o Tomo do Eclipse.
- **Seraphine** volta na Fase 4. Ao ser derrotada, foge mais uma vez, agora em dúvida.

## Fases

| # | Fase | Objetivo | Novidade | Recrutamento |
|---|---|---|---|---|
| 1 | **A Estrada do Rei** | Derrotar todos | Cavaleiros montados, reforços pelo leste | Brielle (entra no início) |
| 2 | **O Pântano de Vessa** | Derrotar o Guardião Afogado | Pântano (movimento lento), Sentinelas | Sorrel (conversa com Mira) |
| 3 | **As Muralhas de Vessaria** | Tomar o portão | Pontes guardadas, Comandante Draven | — |
| 4 | **Os Becos Apagados** | Chegar ao Farol de Vessa | Cidade em quarteirões, Seraphine na praça (opcional) | — |
| 5 | **A Catedral do Ocaso** | Derrotar Malachar | Nave com pilares, capelas laterais | — |

**Final do capítulo:** Aren reacende o Farol de Vessa, e dois dos Sete Faróis voltam a brilhar. Nas cartas de Malachar, o grupo descobre que o **Grão-Hierofante** reúne as brasas roubadas na Capital de Solmarch para fundi-las e devorar o sol (o "Eclipse Eterno"). Gancho: a estrada leva à Capital, ao trono do pai de Aren.

## Tesouros escondidos

Nas casas, fortalezas e ruínas de Aldrenn ainda há o que a Ordem não confiscou:
- **armas de aço e de prata** de antigos arsenais de Solmarch;
- **armaduras**: couraças, cotas de malha, mantos rúnicos e as placas dos antigos guardiões dos Faróis;
- o **Tomo Radiante** e o **Tomo da Alvorada**, que a Ordem tentou esconder em Vessaria;
- a **Égide da Aurora**, numa capela esquecida da Catedral;
- a **Lâmina do Sol**, presa em correntes negras no altar de Malachar.

---

# Capítulo 3 — A Capital de Solmarch

As cartas de Malachar levam o grupo à **Capital de Solmarch**, cidade de sete colinas onde o pai de Aren reinou. A Ordem do Ocaso fechou os portões, queimou o Mercado do Sol e desviou a água do povo para as cisternas da cidadela. É ali que o **Grão-Hierofante** reúne as brasas roubadas. O time chega já promovido pela pira de Vessa.

## Novos antagonistas

- **Capitã Ysolde Grael** — capitã da guarda e ex-cadete de Hadric. Fecha o Portão do Leste por ordem do Hierofante, "para a cidade parar de sangrar".
- **Prior Ancel** — pregador do Sono Sagrado, que ensinou Lys a ler no convento. Mandou queimar o Mercado do Sol.
- **Mestre Oswin** — engenheiro real que construiu os aquedutos. Virou Esvaído nas cisternas e repete a última ordem: "a comporta fica fechada".
- **Madre Cassia, a Voz dos Sinos** — guarda a Torre dos Sinos. Cada badalada manda a cidade dormir mais cedo. Cantou no mesmo coro que Lys.
- **Grão-Hierofante Ozren** — líder da Ordem do Ocaso. Na Catedral Solar, funde as brasas roubadas numa esfera para devorar o sol (o "Eclipse Eterno").

## Fases

| # | Fase | Objetivo | Novidade |
|---|---|---|---|
| 1 | **Os Portões da Capital** | Tomar o Portão do Leste | Arqueiros no alto da muralha, Sentinelas guardando o portão |
| 2 | **O Mercado em Cinzas** | Resistir 7 turnos na praça | Milícia aliada para proteger, ondas de inimigos pelas ruas, Ancel opcional |
| 3 | **Os Aquedutos** | Chegar à grande comporta | Canais com pontes estreitas, Esvaídos subindo pela água |
| 4 | **A Torre dos Sinos** | Derrotar Madre Cassia | Três andares com portas estreitas, fiéis chamados pelos sinos |
| 5 | **A Catedral Solar** | Derrotar o Grão-Hierofante | A fusão das brasas chama Esvaídos; trilha do chefe final |

Com a água de volta às fontes, os sinos da Torre tocam alarme: a Ordem sabe que o filho do rei está na cidade. Do alto da Torre, Aren vê a luz vermelha da fusão na Catedral Solar.

**Final do capítulo:** a esfera se parte, e as brasas voltam sozinhas para os Faróis de onde vieram. O Farol da Capital acende: três dos Sete Faróis brilham outra vez. Aren recusa o trono vazio ("o povo precisa de água, pão e luz") e a estrada segue rumo aos quatro Faróis que faltam.

---

# Capítulo 4 — A Costa das Marés

Ao sul da Capital, o mar. A frota real de Solmarch, que apodrecia nos estaleiros, foi vendida à Ordem do Ocaso pela própria almirante. A frota fechou o porto de **Salgema**, prendeu os pescadores no dique e apagou o **Farol das Marés**, numa ilha que só se alcança na maré baixa.

## Nova aliada

| Personagem | Classe | Gancho |
|---|---|---|
| **Iara Salmar** | Arpoadora (arpão, ataca de perto e de longe) | Pescadora de Salgema que caça peixe-espada desde menina e conhece as marés do dique de cor. Quando a frota tomou o porto, foi para as dunas afundar barcos à noite. Cabelo verde-mar. Entra no time na Fase 1. |

## Novos inimigos

- **Corsários** — marinheiros da frota do Ocaso: rápidos na areia e no cais, com sabre e arpão.
- **Capitão Brann Mordaz, o Vira-Casaca do Cais** — pescador de Salgema que entregou o porto em troca de um chapéu de capitão. Cobra pedágio até das gaivotas.
- **Seraphine** volta pela última vez. Sem a Ordem, que caiu com o Hierofante, persegue Aren por conta própria. Cai numa praia, ao pôr do sol.
- **Almirante Teodora Vass, Senhora da Frota do Ocaso** — comandou a frota real no tempo do avô de Aren. Cansada de ver os navios apodrecerem, vendeu a esquadra à Ordem e tomou a costa para si. Tem trilha própria.

## Fases

| # | Fase | Objetivo | Novidade |
|---|---|---|---|
| 1 | **A Estrada do Sal** | Derrotar todos os corsários | Areia e dunas; a Iara entra no time |
| 2 | **O Porto de Salgema** | Derrotar o Capitão Brann | Cais (terreno), barcos e armazéns |
| 3 | **O Dique da Maré Baixa** | Tomar o Portão da Ilha | Caminho estreito no alto do dique |
| 4 | **A Maré Cheia** | Resistir 8 turnos na ilha | Desembarques pelos flancos; a última luta da Seraphine |
| 5 | **O Farol das Marés** | Derrotar a Almirante | O convés da nau capitânia; trilha própria |

**Final do capítulo:** a Almirante cai, e o Farol das Marés acende: quatro dos Sete Faróis brilham. Os pescadores voltam ao mar. Os três Faróis que faltam ficam além das montanhas do norte, onde o mapa termina.

---

# Capítulo 5 — As Montanhas do Norte

Os passos nevados do norte levam ao **Farol da Geada**. É ali que o **Cinzento**, até agora só uma névoa no caminho, fala pela primeira vez. É também ali que o Corvin, lendo os registros dos primeiros portadores, descobre o segredo da Crista.

## Nova aliada

| Personagem | Classe | Gancho |
|---|---|---|
| **Runa Geadal** | Guia (arco, anda bem na neve) | Guia dos Passos do Norte, criada numa aldeia de caçadores no alto do Passo da Geada. Lê a neve como um livro e fala com os lobos — os que ainda são lobos. Entra no time na Fase 1. |

## Novos inimigos e terrenos

- **Neve** (anda devagar, pior para montados e armaduras) e **Gelo** (escorrega: menos esquiva).
- **Lobos da Geada** — os lobos da montanha, com o cinza nos olhos.
- **Vargo Brancalva, o Mestre da Matilha** — caçador que vendeu os lobos à Ordem. Obedece a uma voz que vem da névoa.
- **Isarn, o Guardião da Geada** — guardião do Farol, que descia à aldeia todo inverno com sal e lenha, até o ano em que a névoa subiu a montanha e ele não desceu mais.

## A Névoa do Cinzento

A partir da Ponte de Gelo, algumas fases ficam na **névoa**: cada herói só enxerga um raio em volta de si (arqueiros e batedores, um pouco mais). Braseiros e Faróis acesos abrem clarões, e quem luta aparece por um instante. Os inimigos, não: a névoa é deles.

## Fases

| # | Fase | Objetivo | Novidade |
|---|---|---|---|
| 1 | **O Passo Nevado** | Derrotar a matilha | Neve, lobos; a Runa entra no time |
| 2 | **A Aldeia Sitiada** | Resistir 8 turnos | Defender a aldeia dos caçadores até o amanhecer |
| 3 | **A Ponte de Gelo** | Tomar a saída da ponte | A primeira névoa; Vargo |
| 4 | **As Ruínas dos Portadores** | Limpar as ruínas | Na névoa; o Corvin lê os registros dos primeiros portadores |
| 5 | **O Farol da Geada** | Derrotar Isarn | O guardião tomado pela névoa |

**O segredo revelado:** nas ruínas, o Corvin lê o que os primeiros portadores escreveram. A Crista é o sol se partindo para não morrer. Juntas, as brasas podem reacender o sol, ou consumi-lo. O Cinzento sussurra para ele: *reúna as brasas, e o frio acaba*.

**Final do capítulo — a traição:** o Farol da Geada acende, cinco dos Sete Faróis brilham. Mas, antes que o time desça a escada, o Corvin rouba a brasa e some na névoa. Deixa para trás as armas e os itens. No Clássico, se o Corvin já tinha caído, o fim muda: o Cinzento ergue o corpo dele como **Corvin Esvaído**.

---

# Capítulo 6 — O Vale Cinzento

Atrás das montanhas, o **Vale Cinzento**: o lugar de onde a névoa vem. Quase todas as fases são na névoa. O Corvin aparece do outro lado como **Arauto do Cinzento**, com os atributos que o jogador deu a ele, comandando Esvaídos e acendendo fogos frios.

## Nova aliada

| Personagem | Classe | Gancho |
|---|---|---|
| **Vela** | Guardiã (magia da aurora) | A Vela Mortiça do Cap. 1, mestra da Wren no arco. A luz da Crista e a voz da Wren a trazem de volta, com o nome e quase todas as lembranças. Entra no time na Fase 3, pela conversa da Wren. |

## Novos inimigos

- **Arautos Cinzentos** — monges desbotados pela névoa, com o Tomo do Eclipse.
- **O Corvin, Arauto do Cinzento** — com a **Chama Fria**, um tomo que queima sem calor. No Clássico com o Corvin caído, o Corvin Esvaído. Chefe do Farol da Névoa, com trilha própria: derrotado, não morre, foge ferido.

## Fases

| # | Fase | Objetivo | Novidade |
|---|---|---|---|
| 1 | **A Entrada do Vale** | Acender o grande braseiro | Na névoa; o braseiro aceso ilumina a área |
| 2 | **A Aldeia dos Esvaídos** | Resistir 7 turnos | Esperar a luz do braseiro chegar |
| 3 | **O Santuário da Vela** | Limpar o santuário | A conversa da Wren traz a Vela de volta |
| 4 | **A Travessia da Névoa** | Chegar ao portão do Farol | De braseiro em braseiro, na névoa densa |
| 5 | **O Farol da Névoa** | Derrotar o Corvin | O fogo frio no alto da torre; o Corvin foge ferido |

**Final do capítulo:** o Corvin cai de joelhos, a Chama Fria se apaga, e a névoa o leva escada abaixo. Ele deixa a brasa para trás — de propósito, acha a Kaira. O Farol da Névoa acende: seis dos Sete Faróis brilham. Falta um: o **Farol do Sol**, no fim do mapa, de onde a Chuva de Brasas caiu.

---

# Capítulo 7 — O Último Farol

No fim do mapa, na **planície de cinzas**, fica o sétimo Farol: o **Farol do Sol**. Foi de lá que a Chuva de Brasas caiu, há trezentos anos. Lá em cima, o Cinzento espera a última brasa — a que está na mão do Aren.

## A volta do Corvin

O Corvin guarda o portão do Farol e, se ainda estiver do outro lado, a escada. Só volta ao time quem é chamado por alguém que lutou ao lado dele: um herói com **laço de nível B ou mais** com o Corvin (Aren, Wren, Kaira ou Lys) pode conversar com ele, cada um com a própria fala.

- **Com laço forte:** a Chama Fria fica dourada, o cinza escorre da capa, e o Corvin volta com tudo o que o jogador deu a ele; o baú devolve a arma que era dele.
- **Sem laço forte:** ele luta até cair e se perde no Cinzento. Não volta mais nesta volta do jogo — o Novo Jogo+ é a segunda chance.
- **No Clássico, com o Corvin Esvaído:** não há volta. Quem o conhecia pode se despedir, e ele descansa.

## O avatar do Cinzento

No coração do Farol do Sol, o Cinzento veste uma forma de gente feita de cinza, com o rosto de todos que levou. É o chefe final, com classe, arma (o **Fim Cinzento**) e trilha próprias, e fala com quem tem contas a acertar com ele: o Aren, o Corvin, a Wren, a Vela, o Hadric e a Lys.

## Fases

| # | Fase | Objetivo | Novidade |
|---|---|---|---|
| 1 | **A Planície de Cinzas** | Derrotar os servos do Cinzento | Na névoa, a céu aberto |
| 2 | **O Campo das Brasas Caídas** | Resistir 6 turnos | Segurar o círculo de pedras enquanto as brasas são lidas |
| 3 | **O Portão do Farol do Sol** | Acender o braseiro do portão | O Corvin no portão: a primeira chance de trazê-lo de volta |
| 4 | **A Escada do Sol** | Chegar ao alto da escada | A espiral até o coração do Farol; a última chance (ou a despedida) |
| 5 | **O Coração do Sol** | Derrotar o avatar do Cinzento | Chefe final, na névoa; trilha própria |

## O final

A Crista na mão do Aren se abre como uma flor de fogo. As sete brasas sobem juntas e se fundem no alto do Farol do Sol, e pela primeira vez desde a Chuva de Brasas o sol nasce inteiro sobre Aldrenn. Lá embaixo, os Esvaídos lembram o próprio nome. A Crista, afinal, não consumia o sol: só precisava de gente o bastante segurando.

Os **Sete Faróis** acendem no mapa — Brasalva, Vessa, Capital, Marés, Geada, Névoa e Sol — e cada herói ganha um **epílogo** pelo destino dele: vivo, caído no Clássico, perdido no Cinzento ou Esvaído. Os laços que chegaram ao **nível A** ganham uma cena a mais. Depois dos créditos, o **Novo Jogo+** recomeça a jornada no Cap. 1 com o mesmo time, inclusive o Corvin, mesmo perdido.

