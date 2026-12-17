import type { GlossaryTerm, MoveType, TerrainDef } from './types';
import { TERRAIN } from './terrain';

/**
 * Termos do glossário. Os números citados nos textos são conferidos com as
 * constantes do jogo em `tests/codex.test.ts` (o texto não pode ficar velho).
 */
const FIXED_TERMS: GlossaryTerm[] = [
  // --- Combate ---
  {
    id: 'triangle', topic: 'combat', term: 'Triângulo de armas',
    text: 'Espada vence machado, machado vence lança e lança vence espada. Quem leva vantagem ganha +15 de acerto e +1 de dano; quem está em desvantagem perde o mesmo. Arcos, tomos, luz, trevas e garras ficam fora do triângulo.',
  },
  {
    id: 'hit', topic: 'combat', term: 'Acerto e esquiva',
    text: 'Acerto = acerto da arma + HAB × 2 + metade da SOR. Esquiva = VEL × 2 + SOR + esquiva do terreno. A chance final é o acerto menos a esquiva do alvo, de 0 a 100%.',
  },
  {
    id: 'damage', topic: 'combat', term: 'Dano',
    text: 'Dano = FOR (ou MAG, com magia) + poder da arma − DEF (ou RES) do alvo − defesa do terreno. Armas eficazes contra a classe do alvo têm o poder dobrado.',
  },
  {
    id: 'crit', topic: 'combat', term: 'Crítico',
    text: 'Chance = crítico da arma + metade da HAB − SOR do alvo. O golpe crítico causa o triplo do dano.',
  },
  {
    id: 'double', topic: 'combat', term: 'Ataque duplo',
    text: 'Quem tiver VEL pelo menos 4 pontos maior que a do oponente ataca duas vezes no mesmo combate. Vale também para o contra-ataque.',
  },
  {
    id: 'range', topic: 'combat', term: 'Alcance e contra-ataque',
    text: 'Espadas, lanças, machados e garras atacam a 1 casa; arcos a 2; tomos e magias de 1 a 2. O alvo só contra-ataca se a arma dele alcançar o atacante. Cajados curam aliados e não atacam.',
  },
  {
    id: 'danger', topic: 'combat', term: 'Zona de perigo',
    text: 'Mostra, somadas, todas as casas que os inimigos alcançam para atacar no próximo turno deles. Bom para saber onde parar.',
  },
  {
    id: 'fog', topic: 'combat', term: 'Névoa do Cinzento',
    text: 'Em algumas fases, a névoa esconde os inimigos que os heróis não veem. Cada herói enxerga 3 casas em volta; arqueiros e batedores, 4. Braseiros e Faróis acesos iluminam a área deles, e quem luta fica à vista até o fim do próximo turno do jogador. A zona de perigo só mostra os inimigos à vista.',
  },
  // --- Atributos ---
  { id: 'stat-hp', topic: 'stats', term: 'HP', text: 'Pontos de vida. Em 0, a unidade cai.' },
  { id: 'stat-str', topic: 'stats', term: 'FOR (Força)', text: 'Soma ao dano das armas físicas.' },
  { id: 'stat-mag', topic: 'stats', term: 'MAG (Magia)', text: 'Soma ao dano de tomos, luz e trevas; metade dela soma à cura dos cajados.' },
  { id: 'stat-skl', topic: 'stats', term: 'HAB (Habilidade)', text: 'Aumenta o acerto (×2) e o crítico (metade).' },
  { id: 'stat-spd', topic: 'stats', term: 'VEL (Velocidade)', text: 'Aumenta a esquiva (×2) e decide o ataque duplo.' },
  { id: 'stat-lck', topic: 'stats', term: 'SOR (Sorte)', text: 'Um pouco de acerto e esquiva, e reduz o crítico sofrido.' },
  { id: 'stat-def', topic: 'stats', term: 'DEF (Defesa)', text: 'Reduz o dano físico recebido.' },
  { id: 'stat-res', topic: 'stats', term: 'RES (Resistência)', text: 'Reduz o dano mágico recebido.' },
  {
    id: 'movement', topic: 'stats', term: 'Movimento',
    text: 'Quantas casas a unidade anda por turno. Cavaleiros montados sofrem mais na floresta, nas colinas e no pântano; armaduras pesadas também.',
  },
  // --- Laços ---
  {
    id: 'bonds', topic: 'bonds', term: 'Laços',
    text: 'Heróis que lutam lado a lado ganham pontos de laço. Com 8, 20 e 36 pontos, uma conversa C, B e A fica pronta no acampamento.',
  },
  {
    id: 'bond-bonus', topic: 'bonds', term: 'Bônus de laço',
    text: 'Depois de ver a conversa, o herói ganha bônus quando o parceiro está numa casa vizinha: C dá +5 de acerto e esquiva, B dá +10, e A dá +10 e +5 de crítico.',
  },
  // --- Progresso ---
  {
    id: 'exp', topic: 'progress', term: 'Experiência',
    text: 'Combater, derrotar inimigos e curar dá EXP. A cada 100 pontos o herói sobe de nível, e cada atributo pode crescer conforme a taxa de crescimento.',
  },
  {
    id: 'promotion', topic: 'progress', term: 'Promoção',
    text: 'A partir do nível 5, ao fim de uma fase, o herói pode promover: troca de classe, ganha bônus de atributos e volta ao nível 1. A classe promovida escolhe depois entre dois caminhos de mestre.',
  },
  {
    id: 'convoy', topic: 'progress', term: 'Baú e investigar',
    text: 'Casas, fortalezas e ruínas podem ser investigadas uma vez. O que se acha vai para o baú, onde armas, armaduras e itens esperam entre as fases.',
  },
  // --- Modos ---
  {
    id: 'mode-classic', topic: 'modes', term: 'Modo Clássico',
    text: 'Quem cai em batalha não volta mais (permadeath). Se Aren cair, a fase é perdida.',
  },
  {
    id: 'mode-casual', topic: 'modes', term: 'Modo Casual',
    text: 'Quem cai em batalha se recupera e volta na fase seguinte. Se Aren cair, a fase é perdida.',
  },
  {
    id: 'difficulty', topic: 'modes', term: 'Dificuldade',
    text: 'Escolhida ao começar a campanha. No Difícil, os inimigos comuns vêm com +2 níveis e saem da guarda para caçar o time; os chefes, com +1 nível. Arqueiros de posto continuam parados.',
  },
  {
    id: 'ngplus', topic: 'modes', term: 'Novo Jogo+',
    text: 'No fim do arco, a jornada recomeça no Cap. 1 com o time de agora: níveis, classes, armas, baú, laços e estatísticas. Quem já está no time entra como herói em vez de NPC, e os inimigos sobem até o nível médio do time menos 2. No Clássico, os caídos continuam caídos.',
  },
  {
    id: 'suspend', topic: 'modes', term: 'Suspender batalha',
    text: 'Fechar o jogo no meio de uma fase guarda a batalha; "Continuar" no título volta ao mesmo turno.',
  },
];

const MOVE_NAME: Record<MoveType, string> = { foot: 'a pé', mounted: 'montados', armored: 'blindados' };

/** Texto de um terreno, montado a partir dos dados (custo, defesa, esquiva, cura). */
export function terrainText(t: TerrainDef): string {
  const lit = t.light ? ` Na névoa, ilumina ${t.light} casas em volta.` : '';
  if (t.moveCost === null) return `Intransponível.${lit}`;
  const parts = [`Custo de movimento ${t.moveCost}`];
  for (const [kind, cost] of Object.entries(t.costs ?? {}) as [MoveType, number | null][]) {
    parts.push(cost === null ? `intransponível para ${MOVE_NAME[kind]}` : `${cost} para ${MOVE_NAME[kind]}`);
  }
  const bonus: string[] = [];
  if (t.def) bonus.push(`${t.def > 0 ? '+' : ''}${t.def} de defesa`);
  if (t.avoid) bonus.push(`${t.avoid > 0 ? '+' : ''}${t.avoid} de esquiva`);
  if (t.heal) bonus.push(`cura ${t.heal}% do HP no início do turno`);
  if (t.searchable) bonus.push('pode ser investigado');
  return `${parts.join(', ')}.${bonus.length ? ` ${bonus.join(', ').replace(/^./, (c) => c.toUpperCase())}.` : ' Sem bônus.'}${lit}`;
}

/** Todos os termos: os fixos e um por terreno (gerado de `TERRAIN`). */
export const GLOSSARY: GlossaryTerm[] = [
  ...FIXED_TERMS.filter((t) => t.topic === 'combat'),
  ...Object.values(TERRAIN).map((t): GlossaryTerm => ({ id: `terrain-${t.id}`, topic: 'terrain', term: t.name, text: terrainText(t) })),
  ...FIXED_TERMS.filter((t) => t.topic !== 'combat'),
];
