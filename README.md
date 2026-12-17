# Fire Crest — A Crista de Fogo

RPG tático por turnos no estilo Fire Emblem / Battle for Wesnoth, feito em **TypeScript + Phaser 3**.

> Ano 300 do Longo Crepúsculo. O sol enfraquece, e a Ordem do Ocaso caça quem ainda carrega a Crista de Fogo.
> Aren, um vigia de vila, descobre a marca em chamas na própria mão na noite em que bandidos atacam Brasalva.

🎮 **Jogar online:** https://pitossomos.github.io/fire-crest/

- 📜 [Lore e roteiro do Capítulo 1](docs/LORE.md)
- 🎲 [Design de jogo e roadmap](docs/DESIGN.md)
- 🏗️ [Arquitetura e diagramas (gerados automaticamente)](docs/ARCHITECTURE.md)

## Rodando

```bash
npm install
```

```bash
npm run dev
```

Abra http://localhost:5173.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Checa tipos e gera `dist/` |
| `npm test` | Testes unitários (Vitest) |
| `npm run e2e` | Teste de fumaça no navegador (Playwright; requer `npm run dev` rodando). Também roda na CI, com as capturas no artefato `e2e-shots` |
| `npm run lint:arch` | Valida as regras de arquitetura |
| `npm run diagrams` | Regenera os diagramas em `docs/diagrams/` |
| `npm run diagrams:svg` | Também exporta SVGs (requer Chromium) |

## Estado atual

Os **Capítulos 1 (Brasas no Vale), 2 (O Caminho dos Faróis), 3 (A Capital de Solmarch), 4 (A Costa das Marés), 5 (As Montanhas do Norte) e 6 (O Vale Cinzento)** estão completos e jogáveis do início ao fim. O arco jogável termina com seis dos Sete Faróis acesos, o Corvin fugindo ferido para o fim do mapa e o Novo Jogo+. A primeira metade do **Capítulo 7 (O Último Farol)** já abre pelo título: no portão do Farol do Sol, quem tem laço forte com o Corvin pode trazê-lo de volta. O resto do Cap. 7 está em construção.

O que já existe:

- 5 fases com objetivos diferentes: derrotar todos, tomar o portão, sobreviver, derrotar o chefe;
- 12 personagens jogáveis (cada um com uma cor de cabelo), com recrutamento por conversa, por evento e por sobrevivência;
- combate com previsão, triângulo de armas, críticos, ataque duplo e contra-ataque;
- zona de perigo (tecla Q): mostra tudo que os inimigos alcançam no próximo turno;
- Névoa do Cinzento: em algumas fases, os inimigos fora da visão dos heróis ficam escondidos; braseiros e Faróis acesos iluminam a área;
- EXP e level-up, cura com cajado, poções, reforços e IA inimiga com três comportamentos;
- diálogos com retratos de busto expressivos (piscam e falam), falas de batalha de cada herói e diálogos com os chefes;
- mapa vivo: água e árvores animadas, unidades respirando, nuvens, fumaça e fases de aurora, entardecer e noite;
- golpes com peso: faíscas, tremor de tela, faixa de crítico e unidades que se desfazem em pixels;
- laços entre heróis: lutar lado a lado libera conversas de apoio (C, B, A), que podem ser relidas na consulta, e dá bônus em combate;
- estatísticas de cada herói (abates, dano, cura, quedas) e destaque da fase, na tela de resultado e na consulta;
- acampamento entre as fases, com fogueira, conversas e gerência do time, e um mapa da jornada em pergaminho mostrando o caminho percorrido;
- campanha com save automático entre fases e capítulos, nos modos **Clássico** (permadeath) e **Casual**, dificuldade **Normal** ou **Difícil**, **Novo Jogo+** no fim do arco (o time recomeça com os inimigos à altura) batalha suspensa (fechar o jogo no meio de uma fase e continuar do mesmo ponto) e **3 slots de save**, com exportar e importar arquivo para guardar a campanha ou levá-la a outro aparelho;
- promoção de classe no nível 5, com dois caminhos à escolha no tier 3 (20 classes mestras); unidades montadas e mapas grandes com câmera (Capítulo 2);
- investigar casas, fortalezas e ruínas em busca de itens, armas e armaduras, e gerenciar o time entre as fases (trocar itens, baú do grupo, equipar armas e armaduras, promover);
- trilha sonora chiptune e efeitos sonoros, ambos sintetizados no navegador (tecla M liga e desliga);
- no celular, botões virtuais (direcional, Confirmar e Voltar), resolução que acompanha a orientação (retrato ou paisagem), textos maiores e zoom do mapa;
- instalável como app (PWA): ícone na tela inicial, tela cheia e jogo offline depois da primeira visita;
- opções de tela (botão ⚙ ou tecla O): orientação automática ou fixa, zoom, volumes de música e efeitos, animações reduzidas, velocidade da batalha (normal ou rápida) e tela cheia; na fase inimiga, Enter ou ✓ acelera ainda mais.

Veja o [roadmap e os desvios do plano](docs/DESIGN.md#roadmap).

A arte atual é **pixel-art procedural** gerada em código (`src/render/art.ts`) e será substituída por assets CC0 — veja [`public/assets/CREDITS.md`](public/assets/CREDITS.md).
