/**
 * Pixel-art procedural (placeholder até a chegada dos assets CC0 definitivos).
 * Módulo puro — não depende do Phaser — para poder ser testado.
 */
import type { Faction } from '../data/types';
import { PixelCanvas, hash2 } from './pixel-canvas';
import { BASE_TILE } from './layout';

const N = BASE_TILE;

// ---------------------------------------------------------------------------
// Paletas
// ---------------------------------------------------------------------------

export const FACTION_COLORS: Record<Faction, { c: string; d: string }> = {
  player: { c: '#3f6fd8', d: '#24418a' },
  enemy: { c: '#c8433a', d: '#7a2420' },
  ally: { c: '#3fa45b', d: '#226b37' },
};

const BASE_PALETTE: Record<string, string> = {
  o: '#1a1420', // contorno
  s: '#f0c8a0', // pele
  h: '#8a4a2a', // cabelo
  m: '#c9d1d9', // metal
  n: '#7d8894', // metal escuro
  w: '#8b5a2b', // madeira
  k: '#141018', // preto do hábito
  r: '#b0182a', // vermelho-sangue
  b: '#e9e2cc', // branco-osso
  f: '#ff8a1f', // fogo
  y: '#ffd34d', // ouro
  g: '#8e98a3', // cinza
  e: '#d8f0ff', // olhos vazios (Esvaído)
};

// ---------------------------------------------------------------------------
// Unidades: corpo base + camadas por classe
// ---------------------------------------------------------------------------

const BODY: readonly string[] = [
  '................',
  '................',
  '................',
  '......oooo......',
  '.....osssso.....',
  '.....osssso.....',
  '......osso......',
  '....oddccddo....',
  '...osdccccdso...',
  '...osdccccdso...',
  '....odccccdo....',
  '....oddddddo....',
  '....occoocco....',
  '....occoocco....',
  '....oooooooo....',
  '................',
];

/** Camadas sobrepostas ao corpo ('.' mantém o pixel de baixo). */
const LAYERS: Record<string, readonly string[]> = {
  // Aren: cabelo espetado e a Crista de Fogo brilhando na mão esquerda.
  bearer: [
    '................',
    '................',
    '......h..h......',
    '.....ohhhho.....',
    '.....hsssso.....',
    '................',
    '................',
    '................',
    '...f............',
    '..fyf...........',
    '...f............',
  ],
  // Mira: rabo de cavalo.
  swordfighter: [
    '................',
    '................',
    '................',
    '.....ohhhhoo....',
    '.....hsssshh....',
    '..........hh....',
    '...........h....',
  ],
  // Hadric: elmo, armadura pesada, costeletas e barba.
  lancer: [
    '................',
    '................',
    '......mmmm......',
    '.....mnnnnm.....',
    '.....mhsshm.....',
    '.....mhsshm.....',
    '......hhhh......',
    '....mmddddmm....',
    '...omdmmmmdmo...',
    '...omdmmmmdmo...',
    '....mdmmmmdm....',
  ],
  // Arqueiro: capuz na cor da facção, franja e mechas por baixo.
  archer: [
    '................',
    '................',
    '......dddd......',
    '.....dddddd.....',
    '.....dhhhhd.....',
    '.....dssssd.....',
    '.....dh..hd.....',
  ],
  // Clérigo: capuz branco com faixa dourada, franja e mechas por baixo.
  cleric: [
    '................',
    '................',
    '......bbbb......',
    '.....bbbbbb.....',
    '.....bhhhhb.....',
    '.....bssssb.....',
    '.....bh..hb.....',
    '................',
    '.......yy.......',
    '.......yy.......',
    '.......yy.......',
  ],
  // Piromante: chapéu pontudo com o cabelo escapando por baixo.
  pyromancer: [
    '........o.......',
    '.......odo......',
    '......occco.....',
    '....oddddddo....',
    '....hhsssshh....',
    '....h......h....',
  ],
  // Guerreira (Kaira): cabelo longo solto, faixa na testa na cor da facção.
  axefighter: [
    '................',
    '................',
    '.....hhhhhh.....',
    '....hddddddh....',
    '....hhsssshh....',
    '....hhsssshh....',
    '....hh....hh....',
    '...hh......hh...',
    '...h........h...',
  ],
  // Mago de Luz (Ilian): tiara dourada, cabelo nos ombros e um sol bordado no peito.
  lightmage: [
    '................',
    '................',
    '.....hhhhhh.....',
    '.....hyyyyh.....',
    '....hhsssshh....',
    '....h......h....',
    '................',
    '................',
    '.......yy.......',
    '......yyyy......',
    '.......yy.......',
  ],
  // Cap. 2 — Cavaleira (Brielle): rabo de cavalo ao vento.
  cavalier: [
    '................',
    '......hhhh......',
    '.....hsssshh....',
    '...........hh...',
    '............h...',
  ],
  // Cap. 2 — Batedora (Sorrel): cabelo curto bagunçado e cachecol.
  scout: [
    '................',
    '................',
    '................',
    '.....ohhhhoh....',
    '.....hsssshh....',
    '................',
    '.....dddddd.....',
    '......dddd......',
  ],
  // Cap. 2 — Cavaleiro do Ocaso: elmo negro com pluma vermelha.
  dusk_knight: [
    '.......r........',
    '......kkkk......',
    '.....kkkkkk.....',
    '.....kssssk.....',
    '......kkkk......',
    '....okkkkkko....',
    '...oskkrrkkso...',
    '....okkkkkko....',
  ],
  // Cap. 2 — Sentinela Cinzenta: armadura de pedra-cinza, olhos em brasa.
  ash_sentinel: [
    '................',
    '................',
    '......nnnn......',
    '.....nnnnnn.....',
    '.....nrnnrn.....',
    '.....nnnnnn.....',
    '......nnnn......',
    '....nnggggnn....',
    '...ongnnnngno...',
    '...ongnnnngno...',
    '....ngnnnngn....',
    '....nnnnnnnn....',
  ],
  // Bandido: bandana e barba.
  bandit: [
    '................',
    '................',
    '................',
    '.....odddddd....',
    '.....osssso.dd..',
    '.....hsssshd....',
    '......hhhh......',
  ],
  // Corsário: chapéu de três pontas, tapa-olho e camisa listrada.
  corsair: [
    '................',
    '......kkkk......',
    '....kkkkkkkk....',
    '......oooo......',
    '.....okssso.....',
    '.....osssso.....',
    '......osso......',
    '................',
    '....odbcbcdo....',
    '....odcbcbdo....',
  ],
  // Almirante: bicorne preto com debrum de ouro, casaca e dragonas.
  admiral: [
    '................',
    '....kkkkkkkk....',
    '...kyyyyyyyyk...',
    '......oooo......',
    '.....osssso.....',
    '.....osssso.....',
    '......osso......',
    '................',
    '...yodccccdoy...',
    '....odcyycdo....',
  ],
  // Esvaído: olhos vazios, roupa em farrapos.
  hollow: [
    '................',
    '................',
    '................',
    '......oooo......',
    '.....osssso.....',
    '.....oesseo.....',
    '......osso......',
    '................',
    '................',
    '................',
    '....odc.cddo....',
    '....od.dd.do....',
  ],
  // Monge do Ocaso — hábito do Grande Esquema: capuz pontudo (koukoulion)
  // e escapulário (analavos) com cruz-escada sobre o Calvário em osso e sangue.
  dusk_monk: [
    '.......k........',
    '......kkk.......',
    '.....kkkkkk.....',
    '.....kkkkkk.....',
    '....kkssssk.....',
    '....kkssssk.....',
    '....kkkkkkkk....',
    '....kkkbbkkk....',
    '...kskbbbbksk...',
    '...kskkbbkksk...',
    '....kkrbbrkk....',
    '....kkrrrrkk....',
    '....kkkkkkkk....',
    '....kkkkkkkk....',
    '....kkkkkkkk....',
  ],
  // Inquisidora Seraphine — Grande Esquema ornamentado: bordas vermelhas,
  // caveira de osso, sol eclipsado dourado e rosário de cinzas.
  inquisitor: [
    '.......k........',
    '......krk.......',
    '.....kkrkkk.....',
    '.....rkkkkr.....',
    '....kkssssk.....',
    '....kkssssk.....',
    '....rkkkkkkr....',
    '....rkbbbbkr....',
    '...kskbkkbksk...',
    '...kskbbbbksk...',
    '....rkkyykkr....',
    '....rkyrrykr....',
    '....rkkyykkr....',
    '....rkkkkkkr....',
    '....rrrrrrrr....',
  ],
};

/** Corpo montado: cavaleiro sobre o cavalo (Cavaleira, Paladina, Cavaleiro do Ocaso). */
const MOUNTED_BODY: readonly string[] = [
  '................',
  '......oooo......',
  '.....osssso.....',
  '.....osssso.....',
  '......osso......',
  '....oddccddo....',
  '...osdccccdso...',
  '.oo.odccccdo....',
  'oqqo.oddddo.....',
  'oqqqoqqqqqqqqo..',
  '.oqqqqqqqqqqqqo.',
  '..oqqqqqqqqqqqo.',
  '...oqQqqqqqQqo..',
  '...oq.o...oq.o..',
  '...oq.o...oq.o..',
  '...oo.o...oo.o..',
];

/** Ombreiras douradas das classes promovidas. */
const PROMOTED_OVERLAY: readonly string[] = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '...yy......yy...',
  '...y........y...',
];

/** Classes mestras (tier 3): diadema e capa dourada nas laterais. */
const MASTER_OVERLAY: readonly string[] = [
  '................',
  '................',
  '.....y....y.....',
  '......yyyy......',
  '................',
  '................',
  '................',
  '...yy......yy...',
  '..yy........yy..',
  '..y..........y..',
  '..y..........y..',
  '..y..........y..',
  '..yy........yy..',
];

/** Armas desenhadas na mão direita (lado direito do sprite). */
const WEAPON_LAYERS: Record<string, readonly string[]> = {
  sword: [
    '................',
    '................',
    '................',
    '.............m..',
    '.............m..',
    '.............m..',
    '.............m..',
    '.............m..',
    '............yyy.',
    '.............w..',
  ],
  lance: [
    '.............m..',
    '............mmm.',
    '.............w..',
    '.............w..',
    '.............w..',
    '.............w..',
    '.............w..',
    '.............w..',
    '.............w..',
    '.............w..',
    '.............w..',
    '.............w..',
    '.............w..',
  ],
  axe: [
    '................',
    '................',
    '................',
    '.............nmm',
    '.............wmm',
    '.............wnm',
    '.............w..',
    '.............w..',
    '.............w..',
    '.............w..',
  ],
  bow: [
    '................',
    '................',
    '................',
    '.............w..',
    '..............w.',
    '..............wb',
    '..............wb',
    '..............wb',
    '..............wb',
    '..............w.',
    '.............w..',
  ],
  tome: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '.............f..',
    '............fyf.',
    '.............f..',
    '................',
    '............rrr.',
    '............rbr.',
  ],
  // Tomo da Aurora: livro claro com um brilho solar.
  light: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '.............y..',
    '............yby.',
    '.............y..',
    '................',
    '............bbb.',
    '............byb.',
  ],
  staff: [
    '................',
    '.............y..',
    '............yby.',
    '.............y..',
    '.............w..',
    '.............w..',
    '.............w..',
    '.............w..',
    '.............w..',
    '.............w..',
    '.............w..',
    '.............w..',
    '.............w..',
  ],
  dark: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '............kkk.',
    '............krk.',
    '............kkk.',
  ],
  claw: [
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '..o..........o..',
    '.oo..........oo.',
  ],
};

/**
 * Lobo da Geada: corpo de quatro patas no lugar do corpo humano (sem camada
 * de arma). A coleira e a crina do dorso levam a cor da facção.
 */
const WOLF: readonly string[] = [
  '................',
  '................',
  '................',
  '.....oo...oo....',
  '....ogoooogo....',
  '....oggggggo....',
  '...ogeggggego...',
  '...oggggggggo...',
  '....oggknggo....',
  '..occcccccco....',
  '..oggggggggooo..',
  '..ogggddddgggo..',
  '..oggggggggggo..',
  '..ogo.ogo.ogo...',
  '..ogo.ogo.ogo...',
  '..oo..oo..oo....',
];
const WOLF_FUR = { g: '#dfe6ec', n: '#8a9aa8', k: '#141018', e: '#7fd4ff' };

/** Arma desenhada pela Inquisidora no lugar do tomo: rosário de contas de cinza. */
const ROSARY: readonly string[] = [
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '.............g..',
  '............g.g.',
  '............g.g.',
  '.............g..',
  '.............r..',
];

export interface UnitArtSpec {
  classId: string;
  weaponType: string;
  faction: Faction;
  /** Cor do cabelo do personagem (sobrescreve o castanho padrão). */
  hair?: string;
  /** Desenha sobre um cavalo. */
  mounted?: boolean;
  /** Classe promovida: ombreiras douradas. */
  promoted?: boolean;
  /** Classe mestra (tier 3): diadema e capa dourada. */
  master?: boolean;
  /** Camada de outra classe a usar (classes promovidas usam a da classe base). */
  layerOf?: string;
}

/** Monta o sprite 16×16 de uma unidade. */
export function drawUnit(spec: UnitArtSpec): PixelCanvas {
  const canvas = new PixelCanvas(N, N);
  const palette: Record<string, string> = { ...BASE_PALETTE, ...FACTION_COLORS[spec.faction] };
  if (spec.classId === 'hollow') {
    Object.assign(palette, { s: '#a7b0b8', c: '#5d6670', d: '#3e454d' });
  }
  if (spec.classId === 'dusk_monk' || spec.classId === 'inquisitor') {
    Object.assign(palette, { c: BASE_PALETTE.k, d: BASE_PALETTE.k });
  }
  if (spec.classId === 'ash_sentinel') Object.assign(palette, { c: '#5d6670', d: '#3e454d' });
  // Arauto Cinzento: o manto do monge, desbotado pela névoa, e a pele sem cor dos Esvaídos.
  if (spec.classId === 'grey_herald') Object.assign(palette, { s: '#a7b0b8', c: '#8d949c', d: '#5d6670' });
  // Avatar do Cinzento: o mesmo manto, quase branco, com a coroa e a capa dos mestres.
  if (spec.classId === 'grey_avatar') Object.assign(palette, { s: '#c8ccd0', c: '#d8dce0', d: '#8d949c' });
  palette.q = spec.classId === 'dusk_knight' ? '#2a2230' : '#8a5a32';
  palette.Q = spec.classId === 'dusk_knight' ? '#140f18' : '#5b3a1e';
  if (spec.hair) palette.h = spec.hair;
  if (spec.classId === 'frost_wolf') {
    canvas.stamp(WOLF, { ...palette, ...WOLF_FUR });
    return canvas;
  }
  canvas.stamp(spec.mounted ? MOUNTED_BODY : BODY, palette);
  const layer = LAYERS[spec.layerOf ?? spec.classId];
  if (layer) canvas.stamp(layer, palette);
  if (spec.promoted) canvas.stamp(PROMOTED_OVERLAY, palette);
  if (spec.master || spec.classId === 'grey_avatar') canvas.stamp(MASTER_OVERLAY, palette);
  const weapon = spec.classId === 'inquisitor' ? ROSARY : WEAPON_LAYERS[spec.weaponType];
  if (weapon) canvas.stamp(weapon, palette);
  return canvas;
}

/** Todas as camadas (para validação em testes). */
export const ALL_TEMPLATES: Record<string, readonly string[]> = {
  body: BODY,
  mounted: MOUNTED_BODY,
  promoted: PROMOTED_OVERLAY,
  master: MASTER_OVERLAY,
  rosary: ROSARY,
  wolf: WOLF,
  ...Object.fromEntries(Object.entries(LAYERS).map(([k, v]) => [`layer:${k}`, v])),
  ...Object.fromEntries(Object.entries(WEAPON_LAYERS).map(([k, v]) => [`weapon:${k}`, v])),
};

// ---------------------------------------------------------------------------
// Terrenos
// ---------------------------------------------------------------------------

const GRASS = ['#5a9e4b', '#64a854', '#4f9142'];
const WATER = ['#2f5f9e', '#3a6fb0', '#4a80c4'];

function grass(c: PixelCanvas, seed: number): void {
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const r = hash2(x, y, seed);
      c.set(x, y, r < 0.12 ? GRASS[2] : r > 0.9 ? GRASS[1] : GRASS[0]);
    }
  }
  // Florzinhas ocasionais.
  if (hash2(seed, 7) > 0.6) c.set(3 + Math.floor(hash2(seed, 1) * 10), 3 + Math.floor(hash2(seed, 2) * 10), '#f4e27a');
}

function water(c: PixelCanvas, seed: number, frame = 0): void {
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) c.set(x, y, WATER[1]);
  }
  // As ondas andam 2 px por quadro (com volta), dando o brilho da água.
  for (let i = 0; i < 4; i++) {
    const wx = (Math.floor(hash2(i, seed) * 12) + frame * 2) % 12;
    const wy = 2 + i * 4;
    c.rect(wx, wy, 4, 1, WATER[2]);
    c.set(wx + 4, wy + 1, WATER[0]);
  }
  if (frame === 1) c.set(Math.floor(hash2(seed, 9) * 14) + 1, Math.floor(hash2(9, seed) * 14) + 1, '#d8ecff');
}

function bricks(c: PixelCanvas, base: string, mortar: string, dark: string): void {
  c.fill(mortar);
  for (let row = 0; row < 4; row++) {
    const offset = row % 2 === 0 ? 0 : 4;
    for (let col = -1; col < 2; col++) {
      const x0 = col * 8 + offset;
      c.rect(x0 + 1, row * 4 + 1, 7, 3, base);
      c.rect(x0 + 1, row * 4 + 3, 7, 1, dark);
    }
  }
}

const TREE: readonly string[] = [
  '......aaaa......',
  '....aaabbaaa....',
  '...aabbbbbbaa...',
  '..aabbbbbbbbaa..',
  '..abbbcbbbbbba..',
  '.aabbbbbbcbbbaa.',
  '.abbcbbbbbbbbba.',
  '.aabbbbbbbbcbaa.',
  '..aabbbbbbbbaa..',
  '...aaabbbbaaa...',
  '.....aaaaaa.....',
  '.......tt.......',
  '.......tt.......',
  '......tttt......',
];
/** Linhas da copa (o resto é tronco). */
const TREE_CANOPY_ROWS = 9;
const TREE_PALETTE = { a: '#1f4d26', b: '#2f6b33', c: '#4c9a4a', t: '#5b3a1e' };

const HILL: readonly string[] = [
  '................',
  '................',
  '................',
  '................',
  '.......aa.......',
  '.....aabbaa.....',
  '....abbbbbba....',
  '...abbbcbbbba...',
  '..abbbbbbbcbba..',
  '.abbcbbbbbbbbba.',
  'aabbbbbbbbbbbbaa',
  'dddddddddddddddd',
];
const HILL_PALETTE = { a: '#6e5a3a', b: '#8c7448', c: '#a48c5c', d: '#4f9142' };

const HOUSE: readonly string[] = [
  '................',
  '.......rr.......',
  '......rrrr......',
  '.....rrRRrr.....',
  '....rrRRRRrr....',
  '...rrRRRRRRrr...',
  '..rrrrrrrrrrrr..',
  '...wwwwwwwwww...',
  '...wwWwwwwWww...',
  '...wwWwwwwWww...',
  '...wwwwddwwww...',
  '...wwwwddwwww...',
  '...wwwwddwwww...',
  '...oooooooooo...',
];
const HOUSE_PALETTE = { r: '#a8402e', R: '#c45a3c', w: '#d9c3a0', W: '#6fa0c8', d: '#6b4423', o: '#4a3a2a' };

const FORT: readonly string[] = [
  'ss.ss.ss.ss.ss.s',
  'ssssssssssssssss',
  'sSsssSsssSsssSss',
  'ssssssssssssssss',
  'ss.....ff.....ss',
  'sS.....fF.....sS',
  'ss.....f......ss',
  'sS............sS',
  'ss............ss',
  'sS............sS',
  'ssssssssssssssss',
  'sSsssSsssSsssSss',
  'ssssssssssssssss',
];
const FORT_PALETTE = { s: '#8a8a92', S: '#6a6a74', f: '#7a5a3a', F: '#ffb347' };

const GATE: readonly string[] = [
  'ssssssssssssssss',
  'sSsssSsssSsssSss',
  'ssssssssssssssss',
  'sssss......sssss',
  'ssss..dddd..ssss',
  'sss..dddddd..sss',
  'sss.dddddddd.sss',
  'sss.dwdwdwdd.sss',
  'sss.dwdwdwdd.sss',
  'sss.dwdwdwdd.sss',
  'sss.dddddddd.sss',
  'sss.dddddddd.sss',
  'ssssssssssssssss',
];
const GATE_PALETTE = { s: '#8a8a92', S: '#6a6a74', d: '#2a2028', w: '#5b3a1e' };

const RUINS: readonly string[] = [
  '..ss........ss..',
  '..sS........sS..',
  '..ss.....m..ss..',
  '..sS........ss..',
  '..ss..m.....sS..',
  '..ss........ss..',
  '..sS....r...ss..',
  '..ss...rr..sss..',
  '.sss..rrrr.sSs..',
  'ssSs.....m.ssss.',
  'ssss..rr...sSss.',
  '.....rrrr.......',
  'ssssssssssssssss',
  'sSsssSsssSsssSss',
];
const RUINS_PALETTE = { s: '#9a948a', S: '#76706a', r: '#b4aea2', m: '#5a7a3a' };

const BRAZIER: readonly string[] = [
  '................',
  '................',
  '................',
  '.......y........',
  '......yY........',
  '.....yYYy.......',
  '.....yYwYy......',
  '....yYwwYy......',
  '....iiiiiiii....',
  '....IiiiiiiI....',
  '.....IiiiiI.....',
  '......IiiI......',
  '.......ii.......',
  '......iiii......',
  '.....IIIIII.....',
];
const BRAZIER_PALETTE = { y: '#e8641e', Y: '#ffb02e', w: '#fff0a8', i: '#4a4450', I: '#2e2a34' };

const BEACON: readonly string[] = [
  '......wwww......',
  '.....wWWWWw.....',
  '.....wWyyWw.....',
  '....rrrrrrrr....',
  '.....ssssss.....',
  '.....sRRRRs.....',
  '.....ssssss.....',
  '....ssSsssss....',
  '....sRRRRRRs....',
  '....ssssssSs....',
  '...sssSsssssS...',
  '...sRRRRRRRRs...',
  '...ssssssssss...',
  '..ssSsssssSsss..',
  '..oooooooooooo..',
];
const BEACON_PALETTE = { w: '#ffd34d', W: '#fff0a8', y: '#ffffff', r: '#8a2a1e', s: '#d9d2c4', S: '#b0a898', R: '#a8402e', o: '#5a5a62' };

/** Quadros de animação por terreno (os demais são estáticos). */
export const TERRAIN_FRAMES: Record<string, number> = { water: 3, bridge: 3, forest: 2, swamp: 2, brazier: 2, beacon: 2 };

/** Desenha o tile 16×16 do terreno (com variação por `variant` e quadro de animação `frame`). */
export function drawTerrain(terrainId: string, variant: number, frame = 0): PixelCanvas {
  const c = new PixelCanvas(N, N);
  switch (terrainId) {
    case 'plain':
      grass(c, variant);
      break;
    case 'road':
      c.fill('#b89a6a');
      for (let i = 0; i < 10; i++) c.set(Math.floor(hash2(i, variant) * N), Math.floor(hash2(variant, i) * N), '#9c8054');
      for (let i = 0; i < 5; i++) c.set(Math.floor(hash2(i + 9, variant) * N), Math.floor(hash2(variant, i + 9) * N), '#d4b888');
      break;
    case 'forest':
      grass(c, variant);
      // A copa balança 1 px no segundo quadro; o tronco fica parado.
      c.stamp(TREE.slice(TREE_CANOPY_ROWS), TREE_PALETTE, 0, 1 + TREE_CANOPY_ROWS);
      c.stamp(TREE.slice(0, TREE_CANOPY_ROWS), TREE_PALETTE, frame === 1 ? 1 : 0, 1);
      break;
    case 'hill':
      grass(c, variant);
      c.stamp(HILL, HILL_PALETTE, 0, 3);
      break;
    case 'house':
      grass(c, variant);
      c.stamp(HOUSE, HOUSE_PALETTE, 0, 1);
      break;
    case 'ruins':
      grass(c, variant);
      c.stamp(RUINS, RUINS_PALETTE, 0, 1);
      break;
    case 'fort':
      c.fill('#9e9070');
      c.stamp(FORT, FORT_PALETTE, 0, 2);
      break;
    case 'gate':
      c.fill('#9e9070');
      c.stamp(GATE, GATE_PALETTE, 0, 2);
      break;
    case 'bridge':
      water(c, variant, frame);
      for (let y = 0; y < N; y++) {
        c.rect(2, y, 12, 1, y % 3 === 2 ? '#7a5030' : '#a07040');
      }
      c.rect(1, 0, 1, N, '#5b3a1e');
      c.rect(14, 0, 1, N, '#5b3a1e');
      break;
    case 'water':
      water(c, variant, frame);
      break;
    case 'sand':
      c.fill('#d8c08a');
      for (let i = 0; i < 12; i++) c.set(Math.floor(hash2(i, variant, 2) * N), Math.floor(hash2(variant, i, 6) * N), '#c4a870');
      for (let i = 0; i < 6; i++) c.set(Math.floor(hash2(i + 5, variant) * N), Math.floor(hash2(variant, i + 3) * N), '#ecd8a8');
      // Ondulação das dunas.
      c.rect(2 + (variant % 3), 5, 5, 1, '#c4a870');
      c.rect(8 - (variant % 2), 11, 6, 1, '#c4a870');
      break;
    case 'dock':
      c.fill('#5b3a1e');
      for (let y = 0; y < N; y += 4) {
        c.rect(0, y, N, 3, (y / 4 + variant) % 2 === 0 ? '#a07040' : '#946638');
        c.set(2 + ((y + variant) % 5) * 2, y + 1, '#7a5030');
      }
      break;
    case 'swamp':
      c.fill('#4a5a3a');
      for (let i = 0; i < 6; i++) {
        const sx = Math.floor(hash2(i, variant, 5) * 12);
        const sy = Math.floor(hash2(variant, i, 9) * 14);
        c.rect(sx, sy, 4, 2, '#3a4a5a');
        c.set(sx + 1 + (frame === 1 && i % 2 === 0 ? 2 : 0), sy, '#5a7a8a');
      }
      if (frame === 1) c.set(Math.floor(hash2(variant, 4) * 12) + 2, Math.floor(hash2(4, variant) * 12) + 2, '#8aa0a8');
      for (let i = 0; i < 5; i++) c.set(Math.floor(hash2(i + 3, variant) * N), Math.floor(hash2(variant, i + 7) * N), '#6a8a3a');
      break;
    case 'snow':
      c.fill('#e8eef4');
      for (let i = 0; i < 10; i++) c.set(Math.floor(hash2(i, variant, 12) * N), Math.floor(hash2(variant, i, 14) * N), '#cfd9e4');
      for (let i = 0; i < 5; i++) c.set(Math.floor(hash2(i + 4, variant, 2) * N), Math.floor(hash2(variant, i + 6, 3) * N), '#ffffff');
      // Montinhos de neve.
      c.rect(2 + (variant % 4), 10, 5, 1, '#cfd9e4');
      c.rect(9 - (variant % 3), 4, 4, 1, '#cfd9e4');
      break;
    case 'ice':
      c.fill('#a8d4ea');
      for (let i = 0; i < 4; i++) {
        const sx = Math.floor(hash2(i, variant, 6) * 12);
        const sy = Math.floor(hash2(variant, i, 5) * 14);
        c.rect(sx, sy, 4, 1, '#d8f0ff');
      }
      // Rachaduras do gelo.
      c.rect(3, 6 + (variant % 3), 1, 4, '#7ab4d4');
      c.rect(4, 9 + (variant % 3), 4, 1, '#7ab4d4');
      c.set(11, 3 + (variant % 4), '#7ab4d4');
      break;
    case 'brazier':
      c.fill('#6e6670');
      for (let i = 0; i < 6; i++) c.set(Math.floor(hash2(i, variant, 4) * N), Math.floor(hash2(variant, i, 8) * N), '#7a7280');
      // A chama tremula: no segundo quadro ela se inclina 1 px.
      c.stamp(BRAZIER.slice(0, 8), BRAZIER_PALETTE, frame === 1 ? 1 : 0, 1);
      c.stamp(BRAZIER.slice(8), BRAZIER_PALETTE, 0, 9);
      break;
    case 'beacon':
      c.fill('#3a5a7a');
      for (let i = 0; i < 8; i++) c.set(Math.floor(hash2(i, variant, 3) * N), Math.floor(hash2(variant, i, 7) * N), '#4a6e8e');
      c.stamp(BEACON, frame === 1 ? { ...BEACON_PALETTE, w: '#ffb02e', W: '#ffd34d' } : BEACON_PALETTE, 0, 1);
      break;
    case 'pillar':
      c.fill('#6e6670');
      c.rect(4, 1, 8, 14, '#9a94a0');
      c.rect(4, 1, 8, 2, '#b8b2be');
      c.rect(4, 13, 8, 2, '#5a525c');
      c.rect(6, 3, 1, 10, '#b0aab6');
      break;
    case 'floor':
      c.fill('#6e6670');
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 2; col++) {
          c.rect(col * 8 + 1, row * 8 + 1, 6, 6, (row + col + variant) % 2 === 0 ? '#857c88' : '#7a7280');
        }
      }
      if (hash2(variant, 3) > 0.5) c.set(4 + variant, 10, '#5a525c');
      break;
    case 'wall':
      bricks(c, '#6a6a76', '#3a3a44', '#55555f');
      break;
    default:
      c.fill('#ff00ff'); // terreno sem arte: magenta chama a atenção
  }
  return c;
}

/** Número de variações geradas por terreno. */
export const TERRAIN_VARIANTS = 4;
