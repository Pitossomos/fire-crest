import type { GlossaryEntry } from './types';

/**
 * Termos do glossário (os terrenos são gerados dos dados de terreno).
 * Marcadores entre chaves são trocados pelos números das regras do jogo
 * (`src/core/codex.ts`), para o texto nunca ficar desatualizado.
 */
export const GLOSSARY: GlossaryEntry[] = [
  {
    id: 'triangle', title: 'Triângulo de armas', topic: 'combate',
    text: [
      'Espada vence machado, machado vence lança, lança vence espada.',
      'Quem leva vantagem ganha +{TRIANGLE_HIT} de acerto e +{TRIANGLE_DAMAGE} de dano; quem está em desvantagem perde o mesmo.',
      'Arcos, tomos e cajados ficam fora do triângulo.',
    ],
  },
  {
    id: 'effective', title: 'Armas eficazes', topic: 'combate',
    text: [
      'Algumas armas foram feitas contra um tipo de inimigo. A luz dos tomos de Aurora, por exemplo, fere os servos da Penumbra.',
      'Contra o alvo certo, o poder da arma é multiplicado por {EFFECTIVE_MULTIPLIER}.',
    ],
  },
  {
    id: 'stats', title: 'Atributos', topic: 'atributos',
    text: [
      'HP: vida. FOR: dano de armas físicas. MAG: dano de tomos e força das curas. HAB: acerto e crítico. VEL: esquiva e ataque duplo. SOR: um pouco de tudo, e evita críticos. DEF: reduz dano físico. RES: reduz dano mágico.',
      'Acerto = acerto da arma + HAB × 2 + SOR ÷ 2. Esquiva = VEL × 2 + SOR + bônus do terreno. A chance final é o acerto menos a esquiva do alvo.',
    ],
  },
  {
    id: 'crit', title: 'Golpe crítico', topic: 'combate',
    text: [
      'Chance de crítico = crítico da arma + HAB ÷ 2 − SOR do alvo.',
      'Um crítico causa {CRIT_MULTIPLIER} vezes o dano.',
    ],
  },
  {
    id: 'double', title: 'Ataque duplo', topic: 'combate',
    text: [
      'Quem tem pelo menos {DOUBLE_ATTACK_SPEED} de VEL a mais que o oponente ataca duas vezes no mesmo combate.',
      'Vale para o contra-ataque também: um inimigo rápido pode golpear duas vezes quando é atacado.',
    ],
  },
  {
    id: 'danger', title: 'Zona de perigo', topic: 'combate',
    text: [
      'A tecla Q, ou "Zona de perigo" no menu do mapa, pinta tudo o que os inimigos conseguem atacar no próximo turno.',
      'Inimigos parados só contam a partir de onde estão.',
    ],
  },
  {
    id: 'bonds', title: 'Laços', topic: 'campanha',
    text: [
      'Pares de heróis ganham pontos de laço lutando lado a lado: ao fim de cada fase do jogador, ao combater perto do parceiro ou ao curá-lo.',
      'Com {BOND_C}, {BOND_B} e {BOND_A} pontos, abrem-se as conversas C, B e A no acampamento. Cada conversa vista dá bônus de acerto e esquiva (e crítico, no nível A) quando o par está junto.',
    ],
  },
  {
    id: 'promotion', title: 'Promoção', topic: 'campanha',
    text: [
      'A partir do nível {PROMOTION_LEVEL}, um herói pode ser promovido na tela do time: troca de classe, ganha atributos e volta ao nível 1 da classe nova.',
      'Na segunda promoção, alguns heróis escolhem entre dois caminhos.',
    ],
  },
  {
    id: 'investigate', title: 'Investigar e baú', topic: 'campanha',
    text: [
      'Casas, fortalezas e ruínas podem ser investigadas. Algumas guardam itens, armas ou armaduras.',
      'Cada herói carrega até {MAX_ITEMS} itens; o que não cabe vai para o baú do grupo. Os achados só ficam se a fase for vencida.',
    ],
  },
  {
    id: 'modes', title: 'Modos de jogo', topic: 'campanha',
    text: [
      'Clássico: quem cai não volta mais.',
      'Casual: os caídos voltam ao fim da fase.',
      'Nos dois modos, se Aren cair, a Crista se apaga e é fim de jogo.',
    ],
  },
  {
    id: 'suspend', title: 'Suspender batalha', topic: 'campanha',
    text: [
      'A batalha é gravada sozinha na sua vez. Ao fechar o jogo, "Continuar batalha" no título volta ao mesmo ponto, com a mesma sorte.',
    ],
  },
];
