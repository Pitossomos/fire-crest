# Design de jogo

RPG tático por turnos em **grade quadrada** (4 direções), no estilo Fire Emblem / Battle for Wesnoth. São **2 capítulos de 5 fases**, com **10 heróis** e **10 classes jogáveis**, cada uma com uma versão avançada.

## Modos

- **Clássico** — permadeath: uma unidade que cai não volta.
- **Casual** — as unidades caídas voltam ao fim da fase.
- Nos dois modos, se **Aren** cair, é game over.

### Dificuldade

Escolhida no título, logo depois do modo (e do capítulo, em "Começar num capítulo"). Vale para a campanha toda e para as escaramuças, e fica no save (`SaveData.difficulty`; saves antigos jogam no Normal).

- **Normal** — as fases como foram desenhadas.
- **Difícil** — só os inimigos mudam (`src/core/difficulty.ts`):
  - comuns: **+2 níveis**; os genéricos ganham os atributos do nível novo, os nomeados o crescimento médio;
  - comuns em `guard` passam a `aggressive` e vão atrás do time;
  - chefes: **+1 nível**, com a IA da fase (a sala do chefe continua de pé);
  - `stationary` continua parado (arqueiros de posto, defesas);
  - reforços que surgem no meio da fase seguem a mesma regra.

Relatório da simulação (8 sementes, fases vencidas e turnos médios): `SIM_REPORT=1 npx vitest run tests/sim-report.test.ts --silent=false -t Normal`.

### Novo Jogo+

No fim do jogo (último capítulo vencido, o Cap. 7), a tela do final e o título oferecem o **Novo Jogo+** (`newGamePlus` em `src/core/campaign.ts`):

- a jornada recomeça no Cap. 1, Fase 1, e `SaveData.cycle` sobe (1 no NG+1, 2 no NG+2...; saves antigos são a primeira volta);
- ficam o time (níveis, classes, armas, armaduras, itens), o baú, os laços, o bestiário, as estatísticas, o modo e a dificuldade; no Clássico, os caídos continuam caídos;
- quem a fase traria como NPC ou recruta e já está no time entra como herói do jogador naquela posição, e a conversa de recrutamento some (`activeEvents` em `src/core/events.ts`); quem chega por evento (Corvin) volta com os dados do roster; os caídos não aparecem;
- só é escalado quem tem lugar na fase, como na primeira volta;
- os inimigos sobem até o **piso** (`enemyFloor` em `src/core/ngplus.ts`): o nível efetivo médio dos heróis escalados (cada promoção conta 5 níveis) **menos 2**, nunca abaixo do nível da fase. Vale para os reforços e para a batalha suspensa, e o Difícil soma por cima. As escaramuças já escalam pelo time e não usam o piso.

O "Continuar" do título mostra "Difícil" e "NG+N" ao lado do modo. Relatório de uma volta de NG+ no Cap. 1 com o time do Cap. 7: `-t NG` no mesmo comando. Com o time do Cap. 7, o piso fica em 15–16 e o NG+ fecha o Cap. 1 em 8 de 8 sementes no Normal e no Difícil.

## Classes

| Classe | Mov | Arma | Papel |
|---|---|---|---|
| Portador (Aren) | 5 | Espada | Lorde equilibrado |
| Espadachim | 5 | Espada | Alta velocidade e evasão |
| Lanceiro | 4 | Lança | Alta defesa, baixa resistência |
| Guerreira (Kaira) | 5 | Machado | Muito HP e FOR, pouca HAB/VEL; vence os lanceiros inimigos |
| Arqueiro | 5 | Arco (alcance 2) | Dano à distância, fraco no corpo a corpo |
| Clérigo | 5 | Cajado | Cura aliados adjacentes; não ataca |
| Piromante | 5 | Tomo de fogo (alcance 1–2) | Dano mágico (usa MAG contra RES) |
| Mago de Luz (Ilian) | 5 | Tomo da Aurora (alcance 1–2) | Magia **eficaz** contra Esvaídos, Monges do Ocaso e Inquisidores |
| *Inimigos:* Bandido (machado), Esvaído (garras, muito HP), Monge do Ocaso (tomo sombrio, 1–2), Inquisidor (chefe) | | | |

Os valores ficam em `src/data/classes.ts`, `src/data/weapons.ts` e `src/data/characters.ts`.

## Capítulo 2: promoção, montaria e mapas grandes

- **Promoção por nível (sem selos):** quando um herói chega ao **nível 5**, a tela de resultado da vitória destaca **"Promover heróis ✦ (N prontos)"**. O jogador escolhe quem promover, ou "agora não" (a promoção continua disponível depois, em *Gerenciar time*). O herói muda de classe, soma um bônus de atributos e volta ao nível 1 da classe nova. Cada tier conta como +10 níveis no cálculo de EXP.
- **Árvore de classes:** tier 1 → um tier 2 → **dois caminhos de tier 3**, à escolha do jogador. A tela mostra uma prévia de cada caminho: bônus, movimento e tipos de arma. Vários caminhos ganham um segundo tipo de arma. O tier 3 aparece com capa e diadema dourados e ★★ no painel.

| Tier 1 | Tier 2 | Caminho A | Caminho B |
|---|---|---|---|
| Portador | Lorde Solar | Rei Solar (espada/lança) | Avatar da Crista (espada/luz) |
| Espadachim | Mestre de Lâminas | Santo da Espada | Dançarina das Lâminas |
| Lanceiro | Baluarte | Muralha Viva (lança/machado) | Grão-Paladino (lança/espada) |
| Guerreira | Berserker | Senhora da Guerra (machado/espada) | Fúria Rubra |
| Arqueiro | Atiradora | Olho de Falcão | Guarda-Florestal (arco/espada) |
| Clérigo | Sacerdotisa | Oráculo (cajado/luz) | Santa da Aurora |
| Piromante | Arquimago | Senhor das Chamas | Sábio Arcano (tomo/luz) |
| Mago de Luz | Arauto da Aurora | Lâmina da Alvorada (luz/espada) | Profeta Solar (luz/cajado) |
| Cavaleira | Paladina | Cavaleira Celeste (lança/espada) | Valquíria Solar (lança/luz) |
| Batedora | Lâmina Sombria | Assassina | Andarilha (espada/arco) |

- **Tipos de movimento:** *a pé*, *montado* (Cavaleira, Cavaleiro do Ocaso) e *blindado* (Sentinela Cinzenta). Cada terreno pode ter custos próprios por tipo. O painel lateral mostra esses custos.
- **Mapas maiores** (até 24×16): a câmera rola para acompanhar o cursor, as unidades da IA, os reforços e os alvos. Painel, menus e previsão ficam fixos na tela.
- **Continuidade:** o save do Capítulo 1 segue para o Capítulo 2 com níveis, itens e mortos (no Clássico). O título também oferece começar direto no Capítulo 2 com um time pronto.

## Investigar, baú e gerenciar o time

- **Investigar:** toda **Casa**, **Fortaleza** e **Ruína** pode ser investigada uma vez por fase. Basta parar a unidade em cima e escolher *Investigar*, o que gasta a ação. Algumas escondem itens, armas ou **armaduras** (definidos em `caches` de cada fase); as outras rendem só uma fala.
  - Cada fase tem de 4 a 8 esconderijos, e o equipamento fica mais forte com o avanço: couro e malha no Capítulo 1; aço, prata e mantos no Capítulo 2. No fim estão a **Égide da Aurora** e a lendária **Lâmina do Sol** (C2 F5).
  - Armas que se acham assim: Machadinha; Espada, Lança, Machado e Arco de Aço; Espada, Lança, Machado e Arco de Prata; Tomo das Labaredas, do Sol Poente, Radiante e da Alvorada; Cajado Solar; Lâmina do Sol.
- **Armaduras:** **um espaço por herói**, com bônus somados aos atributos na batalha. O roster guarda os atributos de base, então o crescimento por nível não muda. As **pesadas** só servem para as linhas do Lanceiro e da Guerreira (`ClassDef.heavyArmor`).

| Armadura | Bônus |
|---|---|
| Couraça de Couro | +1 DEF |
| Cota de Malha | +2 DEF, −1 VEL |
| Manto Rúnico | +3 RES |
| Armadura de Placas | +4 DEF, +2 HP, −2 VEL (pesada) |
| Manto do Ocaso | +2 DEF, +3 RES |
| Armadura do Baluarte | +6 DEF, +3 HP, −3 VEL (pesada) |
| Égide da Aurora | +3 DEF, +3 RES, +3 HP |

- **Inventário:** cada herói carrega até **5 itens**. O que não cabe, e toda arma ou armadura achada, vai para o **baú do grupo**. Os achados só entram no save se a fase for vencida.
- **Gerenciar time** (na tela de resultado, após cada vitória), passo a passo à esquerda e detalhes à direita:
  - dar um item a outro herói;
  - guardar ou pegar itens do baú;
  - equipar uma arma do baú (só se a classe usar aquele tipo; a arma antiga volta ao baú);
  - vestir ou tirar uma armadura (a antiga volta ao baú);
  - promover (nível 5+), escolhendo o caminho no tier 3.
- **Aliados ao alcance:** Wren (C1 F3) e Brielle (C2 F1) entram no time logo no início, com uma cena de apresentação. Ilian (C1 F2), Lys (C1 F4) e Sorrel (C2 F2) continuam recrutáveis por conversa, mas começam parados a até 3 tiles do grupo e fora do alcance de qualquer inimigo no turno 1. Um teste garante isso.

## Terreno

| Terreno | Custo | DEF | EVA | Especial |
|---|---|---|---|---|
| Planície / Estrada / Ponte / Casa | 1 | 0 | 0 (Casa: 10) | — |
| Floresta | 2 | +1 | +20 | — |
| Colina | 3 | +1 | +30 | — |
| Fortaleza | 2 | +2 | +20 | Cura 10%/turno |
| Portão | 1 | +3 | +30 | Cura 10%/turno |
| Rio / Muralha | — | — | — | Intransponível |
| Pântano | 2 | 0 | −10 | Montados e blindados: 4 |
| Pilar | 2 | +1 | +20 | Cobertura em interiores |
| Ruínas | 1 | +1 | +15 | Investigável |

Na floresta, montados e blindados pagam 3; na colina, 5.

Os mapas são texto em `src/data/chapter1/stageN.ts`, com a legenda definida em `src/data/terrain.ts`.

## Combate (marco M2)

- Atributos: HP, FOR, MAG, HAB, VEL, SOR, DEF, RES, MOV.
- **Dano** = (FOR ou MAG + poder da arma) − (DEF ou RES do alvo + bônus do terreno).
- **Acerto** = precisão + HAB×2 + SOR/2 − (VEL×2 + SOR + evasão do terreno do alvo).
- **Crítico** = crítico da arma + HAB/2 − SOR do alvo → dano ×3.
- **Ataque duplo** se VEL ≥ VEL do alvo + 4.
- **Triângulo de armas:** Espada > Machado > Lança > Espada (+15 de acerto e +1 de dano para quem leva vantagem).
- **Contra-ataque** se o alvo alcançar o atacante.
- **Eficácia:** armas com `effective` dobram o poder contra as classes listadas (ex.: Tomo da Aurora contra Esvaídos e servos do Ocaso). O painel lateral mostra a lista.
- **EXP:** 100 = +1 nível; crescimento por taxas (%) por personagem; nível máximo 10 no capítulo.
- RNG com seed (`src/core/rng.ts`) para os testes serem reproduzíveis.

## Turno

Fase do Jogador → Fase Inimiga → Fase Aliada (só quando há NPCs) → próximo turno.
Menu da unidade: Mover → Atacar / Curar / Conversar / Item / Esperar. Antes de confirmar um ataque, o jogo mostra a **previsão de combate**.

**Suspender batalha:** fechar o jogo no meio de uma fase não perde nada.
- Na vez do jogador, sempre que a cena fica ociosa (início da fase e depois de cada ação), a batalha é gravada em `fire-crest-suspend-v1`.
- O que entra no snapshot (`SuspendData` em `src/data/types.ts`, montado por `src/core/suspend.ts`): unidades completas, turno, fase, estado do RNG, eventos já disparados, tiles investigados, achados e pontos de laço.
- No título, "Continuar batalha — Cap. X, Fase Y, turno N" retoma do mesmo ponto, sem repetir a abertura. O RNG continua a mesma sequência, então não dá para refazer uma ação para mudar a sorte.
- Só vale para a fase que o save vai jogar (mesmo capítulo, fase e modo). Vitória, derrota e jogo novo apagam o snapshot, e batalhas abertas pelo atalho `?stage=` não gravam.
- Um snapshot que não pode mais ser reconstruído (`canRestore`: por exemplo, a fase mudou numa atualização do jogo) é descartado no título, que volta ao "Continuar" normal.
- **Limitação conhecida:** o snapshot é gravado quando a cena volta a ficar ociosa, depois das animações. Quem fecha o jogo durante a animação de um ataque volta para antes dele. Repetir a ação dá o mesmo resultado (o RNG é o mesmo), mas dá para escolher outra.

**Slots de save** (`src/save/save.ts`, `src/save/slots.ts`):
- **3 slots.** O slot 1 usa as chaves de antes (`fire-crest-save-v1` e `fire-crest-suspend-v1`), então o save de quem já jogava aparece nele, sem migração. Os slots 2 e 3 acrescentam `-2` e `-3` às mesmas chaves. Cada slot tem a sua batalha suspensa.
- `fire-crest-slot` guarda o último slot jogado. `loadSave`, `writeSave` e as funções da suspensão recebem o slot e, sem ele, usam o último jogado: o acampamento, a batalha e o resultado gravam no slot certo sem saber dele. "Continuar" usa esse slot.
- **Resumo** (`saveSummary` em `src/core/save-summary.ts`): "Cap. 2, Fase 3 · Clássico · Difícil · NG+1". Capítulo vencido mostra o início do próximo, e o jogo vencido, "Jogo concluído". O "Continuar" do título usa o mesmo texto.
- **Título → "Saves":** a lista dos 3 slots com o resumo. Num slot: Carregar (vira o último slot e continua), Exportar, Importar e Apagar (com confirmação, que começa no "Não"). O novo jogo pergunta o slot depois da dificuldade e confirma antes de sobrescrever um slot ocupado.
- **Exportar** baixa `fire-crest-slot-N.json` (o próprio save). **Importar** abre o seletor de arquivo e lê com `parseSave`, a mesma função do `loadSave`: aplica a migração v1–v3 → v4 e recusa JSON quebrado, versão futura e campos faltando. Um arquivo inválido mostra um aviso e não grava nada; importar num slot ocupado pede confirmação.

## IA inimiga (marco M3)

- `aggressive` — vai atrás do alvo mais vantajoso que consegue alcançar.
- `guard` — só age quando alguém entra na sua área de ameaça.
- `stationary` — nunca se move (chefes e arqueiros em muralhas).

Pontuação de cada alvo: dano esperado + chance de matar − dano recebido.

## Controles

| Ação | Teclado | Mouse |
|---|---|---|
| Mover o cursor | Setas / WASD | Mover o mouse |
| Confirmar / selecionar | Z / Enter / Espaço | Clique esquerdo |
| Cancelar / voltar | X / Esc / Backspace | Clique direito |
| Encerrar o turno | E | Clicar num tile vazio → "Encerrar turno" |
| Ver o alcance de um inimigo | Selecionar o inimigo | Clicar no inimigo |
| Zona de perigo (tudo que os inimigos alcançam no próximo turno) | Q | Clicar num tile vazio → "Zona de perigo" |
| Ligar/desligar o som (música e efeitos) | M | — |
| Pular diálogo | Esc | — |
| Acelerar a fase inimiga (turbo) | Z/Enter/Espaço ou clique | ✓ |
| Opções de tela | O | Botão ⚙ (canto superior esquerdo) |
| Zoom do mapa | + / − | Opções de tela |

**Menus:** a linha inteira de cada opção é clicável, inclusive no celular e com a câmera rolada. Clicar na borda do menu não faz nada; clicar fora dele cancela.

**Celular:** em aparelhos de toque aparecem botões virtuais flutuantes.
- **À esquerda:** um direcional (▲◀▼▶ = W/A/S/D); segurar repete o movimento do cursor.
- **À direita:** **✓** (Enter) e **✕** (Esc, para voltar ou cancelar).

Os botões simulam as teclas, então funcionam em todas as telas: título, batalha, menus, diálogos e resultado. Tocar no mapa continua funcionando. `?touch=1` na URL força os botões no desktop; `?touch=0` esconde no celular.

## Tela: resolução por orientação

A resolução do jogo acompanha a orientação do aparelho (`src/render/layout.ts`, `src/render/screen.ts`):

| Modo | Resolução | Organização |
|---|---|---|
| Paisagem (desktop) | 960×540 | Mapa 720×480, painel à direita, ajuda embaixo. |
| Paisagem de toque | 1100–1280 × 540, pela proporção da tela | Margens laterais só para os botões (direcional à esquerda; ✓ e ✕ empilhados à direita), sem cobrir o mapa nem o painel. |
| Retrato | 540 × 900–1170, pela proporção da tela | Mapa na largura toda em cima, painel em duas colunas embaixo. Na batalha, os botões flutuam sobre a parte de baixo do mapa; nas telas de menu, ficam numa faixa no pé da tela. |

- **Opções de tela** (botão ⚙, tecla O ou o item no título):
  - **Tela:** Automática (girar o celular troca sozinho), Paisagem ou Retrato fixos;
  - **Zoom do mapa:** tiles de 32, 48 ou 64 px;
  - **Tela cheia:** onde o navegador permite; o iPhone não deixa páginas usarem tela cheia;
  - **Música e efeitos:** volumes de 0 a 10;
  - **Animações:** completas ou reduzidas.
  - **Velocidade da batalha:** normal ou rápida (2×). Na fase inimiga, Z/Enter/clique ou ✓ liga o turbo (4×, sem faixa de crítico nem balões de fala) até a vez do jogador. A escala vale para todos os tweens e temporizadores da cena (`timeScaleFor` em `src/render/motion.ts`).

  As escolhas ficam salvas no aparelho (`fire-crest-view`), separadas do save da campanha.
- **Textos:** no toque, as fontes de painéis, menus, diálogos e previsão ficam 20% maiores (`fs()`/`fsize()`), e a ajuda da batalha troca as teclas pelos botões.
- **Troca no meio do jogo:**
  - a batalha recria mapa, unidades e painéis a partir do estado, que não muda; seleções abertas são desfeitas como no ✕;
  - durante animações e turnos inimigos, a troca espera a cena ficar ociosa ou um diálogo abrir;
  - título, resultado, time e diálogo se redesenham no tamanho novo, sem perder o progresso.

## Instalar como app (PWA)

- `public/manifest.webmanifest`: nome, tela cheia, qualquer orientação, `start_url: './'` (funciona no subcaminho do GitHub Pages).
- **Ícones** em `public/icons/`: a crista de fogo em pixel-art, comum e *maskable*, mais o ícone do iPhone. São gerados por `npm run icons` (`scripts/icons.ts`, com um codificador PNG mínimo sobre o `zlib` do Node, sem dependências).
- **Service worker:** gerado no build por um plugin do Vite (`scripts/pwa/sw.ts` → `dist/sw.js`).
  - O cache leva a versão do build, e a ativação apaga os caches antigos.
  - A instalação guarda o app shell (página, JS, manifest e ícones).
  - A página vem da rede primeiro, para pegar atualizações, com o cache como reserva offline. Os arquivos com hash vêm do cache primeiro.
  - Só é registrado em produção (`src/ui/pwa.ts`).
- **Botão "Instalar app"** no painel ⚙: aparece quando o navegador oferece a instalação (`beforeinstallprompt`, no Chrome e no Edge). No iPhone e no iPad, o painel mostra a dica "Compartilhar → Adicionar à Tela de Início" (`installMode` em `src/ui/pwa.ts`). Com o jogo já instalado, não aparece nada.

## Música

Trilha chiptune sintetizada no navegador (`src/render/music.ts`), sem arquivos de áudio. As partituras ficam em texto em `src/data/music.ts`, na notação descrita em `src/render/music-score.ts`: colcheias, `[...]*n` para repetir e canais lead, harmonia, baixo e bateria.

| Faixa | Onde toca |
|---|---|
| `title` (Ré menor, épica) | Título |
| `player` (Dó maior, marcha) | Fase do jogador |
| `enemy` (Lá menor, tensa) | Fase inimiga e aliada |
| `boss` (Mi menor, rápida) | Fase inimiga enquanto houver um chefe vivo |
| `camp` (Fá maior, calma) | Depois da vitória (resultado, time) |
| `journey` (Sol maior, aventura) | Reservada para o mapa da jornada |
| `victory` / `defeat` | Vinhetas no fim da batalha |

- Um agendador com antecedência marca as notas ~150 ms à frente, e a troca de faixa tem fade de 0,4 s.
- O som começa no primeiro toque ou tecla (regra de autoplay dos navegadores).
- Volumes de música e efeitos (0 a 10) ficam nas Opções de tela, salvos no aparelho. M silencia tudo.

## Impacto e falas de batalha

**Golpes** (`src/render/impact.ts`):
- **Acerto:** faíscas na cor da arma (aço, fogo, luz, trevas), pausa curta, tremor leve, recuo do alvo e número de dano que salta.
- **Crítico:** antes do golpe, o fundo escurece e entra uma faixa diagonal com o nome do atacante e a fala de crítico do herói; depois, tremor forte e flash branco.
- **Queda:** a unidade se desfaz em pixels nas próprias cores. Heróis dizem uma última fala na caixa de diálogo. No modo Casual, em que os caídos voltam, a fala é de recuo; Aren sempre usa a fala de queda, porque perdê-lo é derrota.
- **Cura e nível:** brilhos verdes ao curar; coluna de luz dourada ao subir de nível.
- **Passos:** poeira a cada tile.
- **Animações reduzidas** (Opções): sem tremor, faixa, dissolução nem poeira; ficam o flash e os números.

**Falas** (`src/data/quotes.ts`, `src/data/boss-talks.ts`, regra em `src/core/quotes.ts`):

| Momento | Onde aparece |
|---|---|
| Crítico | Na faixa do crítico |
| Atacar um chefe | Balão sobre o herói |
| Subir de nível | Balão depois do painel de atributos |
| HP baixo (≤ 30%) | Balão, uma vez por batalha por herói |
| Queda / recuo | Caixa de diálogo, antes da dissolução |
| Primeiro combate com um inimigo nomeado | Caixa de diálogo: o diálogo do par (ex.: Brielle × Draven, Lys × Seraphine) ou, se não houver, o genérico do inimigo (uma vez por batalha) |

As falas são escolhidas em ordem, sem sorteio, para não mexer no RNG do combate.

## Mapa vivo e retratos

**Mapa** (`src/render/MapView.ts`, `src/render/Ambience.ts`):
- **Terreno animado:** água e pontes ondulam em diagonal (3 quadros); copas das florestas balançam fora de compasso; o pântano borbulha.
- **Unidades respiram:** sobem 1 pixel da arte de vez em quando; quem já agiu fica cinza e parado.
- **Hora do dia** (`StageDef.timeOfDay`): uma cor multiplicada sobre mapa e unidades.

  | Fase | Hora |
  |---|---|
  | c1s1 A Vila em Chamas, c1s5 O Farol Apagado, c2s4 Os Becos Apagados | Noite: janelas acesas piscando, vinheta e vaga-lumes |
  | c1s2 A Ponte de Thornmere, c2s2 O Pântano de Vessa | Aurora: tom rosado e poeira dourada |
  | c1s4 Cinzaforte, c2s5 A Catedral do Ocaso | Entardecer: tom alaranjado e poeira dourada |
  | Demais | Dia: folhas caindo onde há floresta |

- **Sombras de nuvens** atravessam o mapa (exceto à noite), e as chaminés soltam fumaça.
- Com **animações reduzidas**, fica só a cor da hora do dia e as luzes paradas.

**Retratos** (`src/render/portrait-art.ts`):
- Busto 40×40 desenhado em camadas a partir de `CharacterDef.look`: estilo de cabelo, pele, olhos, roupa e acessórios (barba, cicatriz, bandana, tiara, óculos, pena, véu, capuz, hábito do Grande Esquema, elmo, mitra, ombreiras). Os 18 personagens têm aparência própria.
- **Expressões** por fala (`DialogueLine.mood`): neutra, feliz, brava, triste e surpresa. As falas dos dois capítulos e os diálogos com chefes estão marcados.
- No diálogo, a boca mexe enquanto o texto é escrito e o retrato pisca a cada 3–5 s.
- A tela do time mostra o retrato do herói selecionado (feliz quando pode ser promovido).

**Atalhos de desenvolvimento** (URL): `?stage=c1s4` abre a fase direto (roster novo, modo Casual); `?seed=42` fixa o RNG.

## Laços, acampamento e jornada

**Fluxo entre as fases:** Resultado (vitória) → "Acampar e seguir" → Acampamento → "Seguir viagem" → Mapa da jornada → Batalha. O novo jogo começa pelo mapa da jornada. "Continuar" abre o acampamento quando o time já existe. O atalho `?stage=` continua indo direto para a batalha.

**Laços** (`src/core/bonds.ts`, conteúdo em `src/data/bonds.ts`):
- 8 pares: Aren–Mira, Aren–Hadric, Aren–Kaira, Hadric–Brielle, Lys–Ilian, Mira–Sorrel, Wren–Corvin e Kaira–Corvin. Cada par tem três conversas: C, B e A.
- **Pontos:** +1 por par lado a lado ao fim da fase do jogador; +1 ao lutar (atacar ou ser atacado) com o parceiro adjacente; +1 ao curar o parceiro. Os pontos só vão para o save na vitória.
- Com 8, 20 e 36 pontos, a próxima conversa é liberada e um coração sobe na batalha ("Laço Aren ♥ Mira pronto!"). O nível só sobe quando a conversa é vista no acampamento.
- **Bônus** quando o par está lado a lado (vale o melhor parceiro, sem somar):

  | Nível | Acerto | Esquiva | Crítico |
  |---|---|---|---|
  | C | +5 | +5 | — |
  | B | +10 | +10 | — |
  | A | +10 | +10 | +5 |

  A previsão de combate mostra "♥+N" ao lado da arma. Inimigos não têm laços.
- O save guarda `bonds: { "aren+mira": { points, rank } }`. É opcional: saves antigos carregam sem laços.
- **Balanceamento:** o relatório de simulação ficou idêntico, porque a simulação não passa pelo acampamento e o bônus só vale com a conversa vista. Na campanha, o bônus é parecido com o dos apoios clássicos do gênero e premia manter os pares juntos.

**Acampamento** (`src/scenes/CampScene.ts`):
- Noite estrelada com lua, fogueira com chamas e faíscas e os heróis vivos sentados em volta.
- **Conversar ao pé do fogo:** cada herói tem uma fala por trecho da campanha (`src/data/camp-talks.ts`). Os trechos são começo e fim de cada capítulo: até 2 fases vencidas, ou mais.
- **Laços ♥:** lista as conversas liberadas, com retratos. Ver uma sobe o nível e grava o save.
- **Time e comboio:** a mesma tela de gerenciar o time, que volta ao acampamento.

**Mapa da jornada** (`src/scenes/JourneyScene.ts`, pontos em `src/data/journey.ts`):
- Pergaminho desenhado na hora, com costa, mar, montanhas, rio, florestas, pântano e rosa dos ventos.
- Trilha pontilhada pelas fases. As vencidas ficam acesas, e o Aren caminha da última até a próxima.
- Um cartão mostra "Capítulo X · Fase Y" e o nome da fase. A batalha começa sozinha em ~2 s, ou com Enter/toque.
- A Capital de Solmarch aparece a oeste, ainda como mistério.

## Balanceamento

- `tests/stages.test.ts` valida cada fase (mapa 15×10, posições, alcançabilidade do objetivo, referências de eventos e falas) e simula o capítulo inteiro com a IA jogando dos dois lados, com o roster passando de fase em fase.
- `SIM_REPORT=1 npx vitest run tests/sim-report.test.ts --silent=false` imprime um relatório por fase (resultado, turno, quem caiu, níveis). O "jogador" simulado é bem mais ingênuo que um humano, então serve como piso, não como meta.
- **Kaira** (Guerreira, desde a Fase 1) entrou para aliviar a dificuldade. Na simulação, a Fase 2 passou de 2 para 6 vitórias em 8, e a Fase 3 é vencida em todas as tentativas.
- Ajustes feitos com base na simulação: dano dos inimigos reduzido (Bandido FOR 5, Machado de Ferro 7, Lanceiro FOR 6, Esvaído FOR 6, Salmo do Sono 5), Aren com HP 22 e DEF 6, Mira com HP 20 e DEF 4, bandido da ponte da Fase 2 parado, e alas da Fase 4 em `guard`.
- **Jogador simulado mais esperto (C12):** a Fase 4 era perdida no 1º–2º turno em todas as sementes, sempre com o Aren morto. A culpa era do simulador, que só olhava o contra-ataque do alvo e levava o lorde até a sala do chefe. Agora ele:
  - usa `threatAt` (`src/core/danger.ts`) para medir o dano que pode levar na fase inimiga e recua para o tile menos ameaçado;
  - só ataca com o lorde se o contra-ataque (pior caso, dobrado quando o alvo sobrevive) e o dano esperado da fase inimiga não o matarem, contando a chance real de derrubar o alvo;
  - avança com o lorde rumo ao objetivo quando só sobram inimigos parados (o chefe no trono), e só por tiles seguros;
  - recruta pelas conversas, como o jogador faria (Lys na Fase 2).
  - Resultado (8 sementes, Casual): a Fase 4 foi de 0 para 6 vitórias, sem lorde morto no turno 1, e a Fase 2 foi de 2 para 1 estouro de tempo. As fases não mudaram. `tests/balance.test.ts` trava essas metas.
  - Pendente na época: a Fase 5 ainda estourava o tempo na maioria das sementes (resolvido no C26).
- **Caps. 1 a 3 com metas travadas (C26).** O diagnóstico mostrou de novo que a maior parte da culpa era do simulador. Ele passou a jogar mais perto de um humano:
  - **Acampamento entre as fases** (`campStep` em `tests/simulate.ts`): promove quem pode, troca a arma pela mais forte do baú que a classe usa e veste as armaduras do baú. Antes, o time chegava ao fim do Cap. 2 com armas de ferro e sem promoção, e o Arquidiácono Malachar (DEF 9 / RES 13 numa fortaleza) levava no máximo 6 de dano por golpe.
  - **Esconderijos:** se dá para chegar a um ainda fechado sem risco de morrer, a unidade vai lá e investiga.
  - **Melhor ataque seguro:** quem não é o lorde escolhe, entre todos os tiles e alvos ao alcance, o ataque que não é suicida (derrubar > dano esperado > menos contra-ataque), em vez de só seguir o plano da IA inimiga.
  - **Quando só sobram inimigos parados ou de guarda,** o time avança rumo ao objetivo por tiles que não matam, em vez de esperar para sempre. Ao tomar um tile, o lorde não encosta em inimigos (o tile ao lado do chefe é de quem vai atacá-lo) e os outros deixam livre o tile a tomar.
  - O lorde só espera por inimigos `aggressive`; os de guarda (`guard`) nunca vêm até o grupo.
  - A curandeira cura o mais ferido que ela alcança, sem ficar presa a quem está longe.
- **Um ajuste de dados:** na Fase 5 do Cap. 1, a Seraphine fica atrás do portão (12,4), não em cima dele. O portão (DEF +3, esquiva +30, cura 10%) na única entrada da sala deixava a chefe quase intocável; agora ele é o tile de quem ataca. Baixar o portão para todos piorava a c2s4, por isso a mudança ficou só nessa fase.
- **Resultado** (8 sementes, Casual, vitórias por fase):

  | | Antes | Depois |
  |---|---|---|
  | Cap. 1 | 8 · 7 · 7 · 6 · 0 | 8 · 8 · 8 · 8 · 7 |
  | Cap. 2 (pré-montado) | 8 · 8 · 5 · 1 · 0 | 8 · 8 · 6 · 6 · 6 |
  | Cap. 3 (pré-montado) | 5 · 5 · 5 · 3 · 3 | 7 · 7 · 7 · 7 · 7 |

  `tests/balance.test.ts` trava: toda fase dos Caps. 1 e 2 em pelo menos 6 de 8, toda fase dos Caps. 3 a 7 em pelo menos 5 de 8, e o Aren nunca cai no turno 1. O Difícil e o NG+ seguem só no relatório: o NG+ fecha o Cap. 1 em 8 de 8 no Normal e no Difícil.
- **Fechamento dos Caps. 5 a 7 (C37).** Todas as fases já passavam de 5 de 8 com o time pré-montado, mas o Sir Hadric morria no portão do Farol do Sol (c7s3) em quase toda semente. De novo, a culpa era do simulador: quem não é o lorde e não tem alvo seguia o plano da IA até um tile ao alcance do Corvin (Chama Fria, 28 de dano duas vezes contra RES 6) e da escolta.
  - Agora, sem alvo, ele não avança para um tile onde o dano esperado da fase inimiga o mata: segura a linha no tile seguro mais perto dos inimigos, ou recua se não houver nenhum.
  - Mortes de heróis em 8 sementes, antes → depois: c7s3 16 → 5, c6s5 12 → 3, c7s5 16 → 8 (7 de 8 vitórias, antes 8). Nas outras fases, as vitórias quase não mudaram; a c4s5 foi de 8 para 7.
  - `tests/balance.test.ts` passa a travar também quem precisa sobreviver: o Hadric vivo ao fim da c7s3 em pelo menos 5 de 8 sementes vencidas.

## Capítulo 4: a Costa das Marés

Depois da Capital, o time segue para o quarto dos Sete Faróis, o Farol das Marés, numa ilha diante do porto de Salgema. A frota da Ordem, sob a Almirante Teodora Vass tomou o porto e prendeu os pescadores no dique.

- **Fases:**
  - c4s1, *A Estrada do Sal*: derrotar todos. Emboscada corsária nas salinas, com botes desembarcando no turno 3. A Iara entra no time no começo da fase, num morro do lado leste.
  - c4s2, *O Porto de Salgema*: derrotar o Capitão Brann Mordaz, que guarda o píer central. Botes trazem reforços nos turnos 3 e 5.
  - c4s3, *O Dique da Maré Baixa*: o Aren toma o Portão da Ilha, no alto do dique. O caminho é estreito, entre bancos de areia, e botes desembarcam nos dois flancos nos turnos 2 e 4.
  - c4s4, *A Maré Cheia*: resistir 8 turnos na ilha até a maré cobrir o dique. Botes chegam pelos quatro cais, e a Seraphine, que seguia o time desde a Capital (os passos que a Wren ouvia), aparece no turno 3. Desta vez ela cai de vez.
  - c4s5, *O Farol das Marés*: abordar a nau capitânia pelo píer e derrotar a Almirante Teodora Vass no convés. O Farol acende, e o capítulo e o primeiro arco terminam.
- **Dados novos:**
  - **Corsário** (inimigo, machado, mov. 5).
  - **Arpão**: lança de alcance 1–2, mais fraca que a Lança de Aço.
  - **Arpoadora** (tier 2, da lanceira, promove para Grão-Paladino ou Muralha Viva).
  - **Terrenos:** Areia (custo 2; 3 para montados e blindados; esquiva −5) e Cais (custo 1).
  - **Almirante** (classe da chefe, espada e machado) e **Sabre das Marés** (espada de alcance 1–2).
- **Trilha do chefe:** o `finalBoss` virou `bossTheme` (a trilha que toca nas duas vezes enquanto o chefe vive). A Catedral Solar usa a `final`; o Farol das Marés, a `tide`, uma canção de marujo em ré menor.
- **Fim do arco:** o Cap. 3 aponta para o Cap. 4 (`nextChapterId`), e o encerramento do arco e o Novo Jogo+ passam para o fim do Cap. 4. No mapa da jornada, um capítulo vencido já aponta para a primeira fase do próximo.
- **Iara Salmar**, a recruta: pescadora de Salgema e neta de Tobias Salmar, que lutou ao lado do Hadric no Farol de Brasalva.
  - Laços com o Sorrel (a dívida do sal molhado) e com o Hadric (o avô).
  - Conversas de acampamento em todos os trechos, porque no NG+ ela já vem no time desde o Cap. 1.
- **Acampamento:** novos trechos c4a e c4b, para todos os heróis. O `campSegment` passa a ir até o Cap. 4.
- **Jornada:** a Baía de Salgema, desenhada no canto noroeste do pergaminho, com as fases na costa e na ilha. "Os outros Faróis" passam para o norte.
- **Título:** a lista de capítulos sai em duas linhas, com dois capítulos por linha, para caber entre o subtítulo e o menu.
- **Balanceamento** (8 sementes, Casual, time pré-montado): 8 · 8 · 8 · 8 · 8, com baixas reais na c4s2 e na c4s5.
  - A primeira versão da Almirante (FOR 20) vencia em só 5 de 8 e derrubava o Aren em 3. Com FOR 18 e o resto um ponto abaixo, ficou 8 de 8, ainda com 1 a 3 heróis caídos por semente.
  - A c4s4 ganhou mais botes nas últimas ondas para não ser um passeio. `tests/balance.test.ts` trava cada fase em pelo menos 5 de 8. Na primeira versão do dique, os botes desembarcavam em cais cercados de água e nunca chegavam à luta; a simulação pegou o erro, e os cais agora se ligam ao dique por bancos de areia.

## Glossário e bestiário

Tela **Consulta** (`GlossaryScene`), aberta pelo título e pelo acampamento, com cinco abas (←/→ ou clique; no retrato, em duas linhas):
- **Termos** (`src/data/glossary.ts`): triângulo de armas, acerto, dano, crítico, ataque duplo, alcance, zona de perigo, atributos, laços, promoção, baú e modos. Um termo por terreno, gerado de `TERRAIN`. `tests/codex.test.ts` confere os números do texto com as constantes do jogo.
- **Classes:** todas, com tier, movimento, armas, atributos-base, armas eficazes contra ela e caminhos de promoção.
- **Bestiário:** só o que já foi enfrentado. A vitória grava em `SaveData.seen` as classes inimigas e os inimigos nomeados da fase. Saves antigos, sem `seen`, carregam com o bestiário vazio. Os chefes e inimigos nomeados aparecem com o retrato ao lado do título.
- **Heróis:** a ficha de cada herói do time, com classe, nível e estatísticas (veja abaixo).
- **Apoios:** as conversas de laço já vistas (`supportLog`, em `src/core/bonds.ts`), na ordem dos laços e, em cada um, C, B, A. Enter ou toque reabre a conversa, e fechar volta à mesma linha da aba. Saves sem `bonds` mostram a aba vazia, com aviso.

## Estatísticas e destaque da fase

- Durante a batalha, `BattleState.tally` (`src/core/records.ts`) conta, para cada herói do jogador, abates, dano causado e sofrido (o HP que cada lado perdeu) e cura. O abate vai para quem derrubou, também no contra-ataque. Inimigos e aliados não entram.
- **Destaque da fase** (`stageMvp`): mais abates, depois mais dano causado, depois menos dano sofrido. Aparece na tela de resultado.
- A vitória soma tudo em `SaveData.records` (`mergeRecords`, em `applyVictory`, também nas escaramuças): batalhas, números, quedas e destaques. Saves antigos, sem `records`, começam zerados.
- A contagem vai no snapshot da batalha suspensa. Snapshots antigos, sem ela, recomeçam a contagem zerada.

## Escaramuças (treino)

"Escaramuça (treino)" no acampamento abre uma batalha num mapa gerado (`src/core/skirmish.ts`):
- **Mapa 15×10** por ruído com semente: planície, floresta, colinas, um rio no miolo, uma estrada de ponta a ponta (ponte sobre o rio), uma fortaleza e duas casas ou ruínas. Bolsões isolados viram água, então todo tile transponível fica conectado. A mesma semente gera sempre a mesma fase, e `tests/skirmish.test.ts` passa cada mapa pelo validador das fases (`tests/stage-checks.ts`).
- **Heróis:** o lorde e os vivos de nível mais alto, até 6. **Inimigos:** um a mais que os heróis, das classes já vistas no bestiário (Bandido se ainda não houver nenhuma), no nível médio do time ±1. O nível conta as promoções (cada tier soma 5).
- **Vitória:** grava EXP, níveis, laços e achados, sem avançar a fase. Os caídos sempre voltam, mesmo no Clássico. A derrota não muda nada. O resultado volta ao acampamento e a batalha não é suspensa.

## Névoa do Cinzento

Nas fases com `fog: true` (a partir do Cap. 5), a névoa esconde os inimigos que os heróis não veem. A lógica é pura, em `src/core/fog.ts`:
- **Visão:** cada herói e aliado NPC ilumina 3 casas em volta (`DEFAULT_VISION`, distância em casas como o movimento, sem bloqueio por paredes). Arqueiros e batedores (e as classes promovidas deles) enxergam 4 (`ClassDef.vision`).
- **Luz:** terrenos com `light` iluminam a área deles: o Braseiro (`*`, raio 3, transponível) e o Farol aceso (`L`, raio 5, intransponível). Os dois brilham no mapa a qualquer hora (`src/render/Ambience.ts`).
- **Quem luta aparece:** atacante e alvo ficam revelados, com 1 casa de luz em volta, até o fim da próxima fase do jogador (`BattleState.revealed`, guardado na batalha suspensa). Quem ataca da névoa aparece antes do golpe.
- **Na tela:** os inimigos escondidos somem do mapa, do painel do cursor, da lista de alvos e da zona de perigo. Os tiles fora da visão escurecem, com uma penumbra na borda; a troca é um esmaecimento curto (instantânea com animações reduzidas). Um inimigo escondido que anda não levanta poeira nem puxa a câmera.
- **A IA inimiga vê tudo.** O jogador simulado (`tests/simulate.ts`) não: só mira e só teme os inimigos à vista e avança rumo aos últimos vistos.
- **Treino:** uma em cada três escaramuças é na névoa (`skirmishFog`), com dois braseiros no miolo.
- **Atalho de desenvolvimento:** `?fog=1` junto de `?stage=` abre a fase na névoa.
- **Simplificação:** um inimigo escondido ainda bloqueia o caminho, então o alcance de movimento mostra um buraco onde ele está (não há emboscada que interrompa o movimento).

## Roadmap

| Marco | Conteúdo | Status |
|---|---|---|
| M0 | Setup (Vite, TS, Phaser, Vitest), diagramas automáticos, CI, Pages | ✅ |
| M1 | Mapa, cursor, seleção, alcance de movimento e ataque, mover/desfazer/esperar, fases | ✅ |
| M2 | Combate: previsão, resolução, contra-ataque, morte, EXP/level-up | ✅ |
| M3 | IA inimiga e condições de vitória/derrota | ✅ |
| M4 | Fase 1 completa com diálogos (DialogueScene) e motor de eventos (antecipado do M5) | ✅ |
| M5 | Conversar, curar, itens (Poção/Elixir), tomar, fase aliada | ✅ |
| M6 | Fases 2–5 (mapas, eventos, diálogos), validação automática das fases e simulação de balanceamento | ✅ |
| M7 | Campanha com save, título (Clássico/Casual/Continuar), tela de resultado, efeitos sonoros sintetizados, transições | ✅ |
| C2 | Capítulo 2: 5 fases em mapas grandes com câmera, Cavaleira e Batedora, Cavaleiros do Ocaso e Sentinelas, promoção, movimento montado/blindado, continuidade do save | ✅ |
| C3 | Investigar construções, baú e gerenciar o time | ✅ |
| C4 | Promoção por nível sem selos, tier 3 bifurcado (20 classes), armaduras, ruínas, mais esconderijos com armas de prata, aliados seguros | ✅ |
| C5 | Celular: resolução por orientação (retrato e paisagem de toque), botões fora do mapa na paisagem, textos maiores, zoom do mapa, tela cheia e opções de tela | ✅ |
| C6 | Encanto 1: trilha sonora sintetizada (título, fases, chefe, acampamento, jornada, vinhetas) e volumes | ✅ |
| C7 | Encanto 2: golpes com impacto (faíscas, tremor, faixa de crítico, dissolução), falas de batalha, diálogos com chefes e animações reduzidas | ✅ |
| C8 | Encanto 3: mapa vivo (terreno animado, unidades respirando, nuvens, fumaça, hora do dia) e retratos expressivos com piscada e fala | ✅ |
| C9 | Encanto 4: laços entre heróis (conversas C/B/A e bônus lado a lado), acampamento entre fases e mapa da jornada | ✅ |
| C10 | Processo: issues, PRs com template e code review automatizado (Claude Code Action) | ✅ |
| C11 | Zona de perigo: alcance somado dos inimigos (Q ou menu do mapa), sempre atualizado | ✅ |
| C12 | Balanceamento do Cap. 1: jogador simulado ciente da zona de perigo; metas da Fase 4 e 2 em `tests/balance.test.ts` | ✅ |
| C13 | Animações rápidas: velocidade normal/rápida no painel ⚙ e turbo da fase inimiga (Enter/✓) | ✅ |
| C14 | Suspender batalha: snapshot automático na vez do jogador e "Continuar batalha" no título | ✅ |
| C15 | Instalar como app (PWA): manifest, ícones em pixel-art, service worker offline e botão "Instalar app" no painel ⚙ | ✅ |
| C16 | Glossário e bestiário: termos (terrenos gerados dos dados), todas as classes e inimigos já enfrentados, pelo título e pelo acampamento | ✅ |
| C17 | Escaramuças: treino no acampamento, em mapa 15×10 gerado pela semente, contra classes já vistas no nível do time | ✅ |
| C18 | Capítulo 3, parte 1: Portões da Capital, Mercado em Cinzas e Aquedutos; Ysolde, Ancel e Oswin; acampamento c3a/c3b; jornada a oeste; time pré-montado promovido e menu "Começar num capítulo" | ✅ |
| C19 | Capítulo 3, parte 2: Torre dos Sinos (Madre Cassia) e Catedral Solar (Grão-Hierofante), trilha do chefe final e tela de encerramento do arco | ✅ |
| C20 | e2e na CI: o smoke test com Playwright roda em todo PR, com as capturas como artefato | ✅ |
| C21 | Estatísticas dos heróis: abates, dano, cura, quedas e destaque da fase, na tela de resultado e na aba Heróis da consulta | ✅ |
| C22 | Registro de apoios: aba Apoios na consulta, para reler as conversas de laço já vistas | ✅ |
| C23 | Dificuldade Difícil: inimigos comuns +2 níveis e caçando o time, chefes +1, escolhida no título | ✅ |
| C24 | Novo Jogo+: o time recomeça o Cap. 1, recrutas já no time entram como heróis, inimigos no nível do time − 2 | ✅ |
| C25 | Acabamento: o e2e reprova texto que vaza da tela em qualquer captura (paisagem, celular e retrato); subtítulo da tela de resultado quebra a linha no retrato; PRs com "Closes #n" | ✅ |
| C26 | Balanceamento dos Caps. 1 a 3: jogador simulado com acampamento, esconderijos e ataque seguro; Seraphine atrás do portão na c1s5; metas de cada fase em `tests/balance.test.ts` | ✅ |
| C27 | Slots de save: 3 slots (o 1 lê o save antigo), suspensão por slot, último slot lembrado, resumo de cada slot, exportar e importar arquivo | ✅ |
| C28 | Capítulo 4, parte 1: Estrada do Sal, Porto de Salgema (Capitão Brann Mordaz) e Dique da Maré Baixa; corsários, areia e cais; Iara Salmar, a Arpoadora; acampamento c4a/c4b; Baía de Salgema na jornada; time pré-montado com as classes mestras | ✅ |
| C29 | Capítulo 4, parte 2: A Maré Cheia (a volta e a queda da Seraphine) e O Farol das Marés (Almirante Teodora Vass, trilha própria); o Cap. 3 segue para o Cap. 4, e o fim do arco e o Novo Jogo+ vão para o fim do Cap. 4 | ✅ |
| C30 | Névoa do Cinzento: visão por herói (arqueiros e batedores enxergam mais), braseiros e Faróis acesos iluminam, quem luta aparece, inimigos escondidos fora do mapa, do painel e da zona de perigo, simulador que joga na névoa, escaramuças na névoa e `?fog=1` | ✅ |
| C31 | Capítulo 5, parte 1: As Montanhas do Norte — O Passo Nevado (a guia Runa entra no time), A Aldeia Sitiada (sobreviver) e A Ponte de Gelo (a primeira névoa; Vargo, o Mestre da Matilha); terrenos Neve e Gelo, Lobo da Geada, laços novos com o Corvin (Aren e Lys) e da Runa, acampamento c5a/c5b com os sinais da crise do Corvin e o título que escolhe o capítulo e depois o modo | ✅ |
| C32 | Capítulo 5, parte 2: As Ruínas dos Portadores (névoa; o Corvin lê os registros) e O Farol da Geada (Isarn, o guardião tomado pela névoa); a traição: `leavesOnClear` tira o Corvin do time (roster `away`, arma, armadura e itens no baú), fim alternativo com o Corvin Esvaído no Clássico (`postDialogueFallen`), o NG+ o devolve; o Cap. 4 segue para o Cap. 5, e o fim do arco e o NG+ vão para o fim do Cap. 5 | ✅ |
| C33 | Capítulo 6, parte 1: A Entrada do Vale (tomar o braseiro), A Aldeia dos Esvaídos (sobreviver) e O Santuário da Vela (a conversa da Wren traz de volta a Vela curada, `vela_guardian`), todas na névoa; o Corvin luta do outro lado com os dados do roster (`awayUnit`: classe, nível e atributos que o jogador deu a ele) e o tomo Chama Fria, ou como Corvin Esvaído no Clássico; inimigo novo Arauto Cinzento; acampamento c6a/c6b e jornada do vale | ✅ |
| C34 | Capítulo 6, parte 2: A Travessia da Névoa (de braseiro em braseiro até o portão) e O Farol da Névoa (chefe: o Corvin do roster, com trilha própria `herald`; derrotado, foge ferido e segue ausente, também no Clássico); aberturas e fins alternativos para o Corvin Esvaído (`preDialogueFallen`/`postDialogueFallen`, também para quem luta do outro lado); o Cap. 5 segue para o Cap. 6, e o fim do arco e o NG+ vão para o fim do Cap. 6 | ✅ |
| C35 | Capítulo 7, parte 1: A Planície de Cinzas (névoa), O Campo das Brasas Caídas (sobreviver) e O Portão do Farol do Sol (tomar o portão); a volta do Corvin: conversa `talk` com `rejoinId` e `minBond` (nível do laço pelos pontos, B = 20+), checada em `activeEvents` com os laços do save; de volta, o baú devolve a arma dele; sem laço forte, derrubado na fase com `lostOnDefeat`, ele fica perdido no Cinzento (`lost`) e o NG+ o traz de volta; time pré-montado com laço B Aren–Corvin semeado (`premadeBonds`); acampamento c7a/c7b | ✅ |
| C36 | Capítulo 7, parte 2, e o final do jogo: A Escada do Sol (a segunda chance do Corvin com laço B; sem laço, cai e se perde; no Clássico, a conversa vira despedida com `farewellId` e o Esvaído descansa) e O Coração do Sol (chefe final: o avatar do Cinzento, classe e arma próprias, trilha `avatar`); falas por destino de um herói (`dialogueVariants`: o Corvin de volta, ausente ou perdido); `EndingScene` com os Sete Faróis acendendo, um epílogo por herói pelo destino (`src/core/ending.ts`, dados em `src/data/epilogues.ts`), cenas dos laços no nível A, créditos e Novo Jogo+; o Cap. 6 segue para o Cap. 7 e o jogo termina no fim do Cap. 7; o horizonte da jornada some | ✅ |
| C37 | Fechamento da rodada 4: Caps. 5 a 7 travados em pelo menos 5 de 8 sementes com o time pré-montado, o Hadric sobrevivendo ao portão do Farol do Sol, simulador que segura a linha sem alvo em vez de avançar para um tile mortal, relatório do NG+ com o time do Cap. 7, `docs/LORE.md` com os Caps. 4 a 7 e o resumo do save "Jogo concluído" | ✅ |

### Desvios do plano original

- **Arte:** pixel-art procedural feita para o projeto (`src/render/art.ts`), porque o download dos pacotes CC0 da Kenney estava bloqueado no ambiente de desenvolvimento. Os sprites podem ser trocados por assets sem mudar a lógica.
- **Mapas:** texto (um caractere por terreno) em vez de Tiled. São mais simples de revisar em diffs e de validar em testes.
- **Mapas 15×10 no Capítulo 1:** todas as fases cabem na tela. O Capítulo 2 trouxe a câmera e mapas de até 24×16.
- **Sons e música:** sintetizados com WebAudio (`src/render/sfx.ts`, `src/render/music.ts`), sem arquivos externos. A tecla M liga e desliga o som.
- **Tela de preparação:** cortada (era opcional). Os itens iniciais vêm dos personagens e o roster passa de fase em fase.
- **UIScene:** dividida em componentes de `render/` (painel, menus, previsão, efeitos) usados pela `BattleScene`.
- **Novo Jogo+:** o plano previa inimigos no nível do time − 1. A simulação (`-t NG`) mostrou o Aren caindo no 1º turno da Fase 4 em metade das sementes, porque o piso nivela os capangas fracos da fase com os líderes. Com − 2, o NG+ fecha o Cap. 1 no Normal em 8 de 8 sementes e no Difícil em 6 de 8.
- **Cap. 5 antes de ligar:** na parte 1 (C31), o Cap. 4 ainda fechava o arco, e o Cap. 5 só abria pelo título. A jornada põe um capítulo solto depois do último ligado. Na parte 2 (C32), os dois capítulos se ligam.
- **Fim do arco provisório:** do Cap. 3 ao Cap. 6, o arco jogável terminava no último capítulo ligado, com o texto do fim contando os Faróis acesos pelo número do capítulo. Com a C36, o jogo termina no fim do Cap. 7, com o final completo (`EndingScene`).
- **Cap. 6 em duas partes:** a parte 1 (C33) entrava pelo título com o time pré-montado, e o Cap. 5 ainda fechava o arco. A parte 2 (C34) liga os dois capítulos e põe o fim do arco no Farol da Névoa.
- **A volta do Corvin já no portão:** o plano punha o gancho na Fase 3 e a conversa principal na Fase 4. A conversa já vale no portão (C35), para quem tem o laço; a Fase 4 (#49) é a segunda chance de quem passou pelo portão sem derrubá-lo nem conversar.
- **Pontos, não conversas vistas:** o `minBond` conta o nível liberado pelos pontos do laço, não as conversas de apoio vistas no acampamento. O que vale é ter lutado ao lado dele.
- **Arauto Cinzento como classe básica:** ele usa o desenho do monge do crepúsculo, desbotado pela névoa. Não é tier 2, porque aí entraria na árvore de promoção, que exige dois caminhos mestres para cada classe promovida.
- **A Vela vaga perto da entrada:** as conversas de recrutamento pedem uma aliada parada ao alcance do time e fora do ataque inimigo no 1º turno. Por isso a Vela começa meio desperta perto da entrada, e não no altar.
- **Avatar do Cinzento em uma fase só:** o plano sugeria, se coubesse, duas fases de luta (ao cair pela metade, a névoa cobre o mapa e ele chama reforços). Ficou uma fase, com névoa desde o início e reforços nos turnos 3 e 5; a segunda fase da luta fica para depois.
- **Ausente até o fim conta como perdido:** quem passa pela Escada do Sol sem conversar com o Corvin nem derrubá-lo termina o jogo com ele ainda do outro lado. O epílogo trata esse caso como perdido no Cinzento.
- **Quem fala com o Corvin caído:** os diálogos não escondem falas de heróis caídos no Clássico (como nas fases anteriores). Só as fases em que a história depende dele têm versão própria: o fim do Farol da Geada, a abertura da Aldeia dos Esvaídos e a abertura e o fim do Farol da Névoa. As falas de eventos no meio da Aldeia ainda são as do Corvin vivo.
- **Runa na Fase 1:** a guia começava no canto nordeste, cercada pela matilha, e o simulador a perdia em quase todas as sementes. Ela agora desce o passo ao encontro do time (na mata, perto dele).
- **Ordem:** o motor de eventos foi antecipado para o M4 (dicas de tutorial), e a campanha/save para o M6 (simulação de balanceamento).
