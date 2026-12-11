/**
 * Retratos de busto 40×40 em pixel-art procedural, com expressões.
 * Módulo puro (sem Phaser) para poder ser testado.
 *
 * O rosto é montado em camadas: ombros e roupa, pescoço, cabeça, cabelo
 * (estilo), acessórios (barba, elmo, véu, capuz…) e, por fim, olhos,
 * sobrancelhas e boca conforme o humor. Os quadros `blink` (olhos fechados) e
 * `talk` (boca aberta) animam o retrato enquanto o texto é escrito.
 */
import type { Mood, PortraitLook } from '../data/types';
import { PixelCanvas } from './pixel-canvas';

export const PORTRAIT_SIZE = 40;
export const MOODS: Mood[] = ['neutral', 'happy', 'angry', 'sad', 'surprised'];
export type PortraitFrame = 'base' | 'blink' | 'talk';

const OUTLINE = '#1a1420';
const CX = 20;

/** Escurece (fator < 1) ou clareia (> 1) uma cor #rrggbb. */
export function shade(hex: string, factor: number): string {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(factor >= 1 ? v + (255 - v) * (factor - 1) : v * factor)));
  const r = ch((n >> 16) & 255);
  const g = ch((n >> 8) & 255);
  const b = ch(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/** Meia-largura do rosto em cada linha (y de 8 a 27). */
function faceHalf(y: number): number {
  if (y < 8 || y > 27) return -1;
  if (y === 8) return 5;
  if (y === 9) return 7;
  if (y <= 22) return 8;
  return [7, 6, 5, 4, 3][y - 23];
}

function ellipse(c: PixelCanvas, cx: number, cy: number, rx: number, ry: number, color: string): void {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx;
      const dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) c.set(x, y, color);
    }
  }
}

/** Contorna (1 px) tudo que for opaco, por fora. */
function outline(c: PixelCanvas): void {
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < c.width && y < c.height && !!c.get(x, y);
  const marks: [number, number][] = [];
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      if (solid(x, y)) continue;
      if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) marks.push([x, y]);
    }
  }
  for (const [x, y] of marks) c.set(x, y, OUTLINE);
}

interface Colors {
  skin: string;
  skinDark: string;
  hair: string;
  hairDark: string;
  eyes: string;
  outfit: string;
  outfitDark: string;
  lip: string;
}

function colorsOf(look: PortraitLook, hair: string | undefined): Colors {
  const skin = look.skin ?? '#f0c8a0';
  const h = look.hairColor ?? hair ?? '#8a4a2a';
  const outfit = look.outfit ?? '#3f6fd8';
  return {
    skin,
    skinDark: shade(skin, 0.82),
    hair: h,
    hairDark: shade(h, 0.7),
    eyes: look.eyes ?? '#3a2a20',
    outfit,
    outfitDark: shade(outfit, 0.68),
    lip: shade(skin, 0.7),
  };
}

function torso(c: PixelCanvas, k: Colors, look: PortraitLook): void {
  for (let y = 31; y < 40; y++) {
    const half = 12 + Math.min(6, y - 31);
    for (let x = CX - half; x < CX + half; x++) c.set(x, y, Math.abs(x + 0.5 - CX) > half - 3 ? k.outfitDark : k.outfit);
  }
  // Gola em V mostrando a pele (exceto com armadura ou hábito fechado).
  const closed = look.accessories?.some((a) => a === 'pauldrons' || a === 'schema' || a === 'veil');
  if (!closed) {
    for (let i = 0; i < 4; i++) c.rect(CX - 3 + i, 31 + i, 6 - i * 2, 1, k.skinDark);
  }
  if (look.accessories?.includes('pauldrons')) {
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? CX - 18 : CX + 9;
      c.rect(x0, 31, 9, 4, '#c9d1d9');
      c.rect(x0, 34, 9, 2, '#7d8894');
      c.rect(x0 + (side < 0 ? 1 : 4), 32, 4, 1, '#eef2f6');
    }
    c.rect(CX - 4, 31, 8, 8, '#9aa4ae');
    c.rect(CX - 1, 32, 2, 6, '#c9d1d9');
  }
  if (look.trim) c.rect(CX - 12, 37, 24, 1, look.trim);
}

function head(c: PixelCanvas, k: Colors): void {
  c.rect(CX - 3, 26, 6, 6, k.skinDark); // pescoço
  for (let y = 8; y <= 27; y++) {
    const half = faceHalf(y);
    for (let x = CX - half; x < CX + half; x++) c.set(x, y, k.skin);
  }
  // Orelhas e sombra lateral do rosto.
  for (const y of [16, 17, 18, 19]) {
    c.set(CX - 9, y, k.skin);
    c.set(CX + 8, y, k.skin);
  }
  c.set(CX - 9, 18, k.skinDark);
  c.set(CX + 8, 18, k.skinDark);
  for (let y = 12; y <= 24; y++) c.set(CX + faceHalf(y) - 1, y, k.skinDark);
  // Nariz.
  c.set(CX, 20, k.skinDark);
  c.set(CX - 1, 21, k.skinDark);
}

/** Cabelo por trás da cabeça (cabelo longo, rabo, trança). */
function hairBack(c: PixelCanvas, k: Colors, look: PortraitLook): void {
  const style = look.hairStyle;
  if (style === 'long') {
    for (let y = 10; y < 36; y++) {
      const spread = y < 14 ? 10 : 11;
      c.rect(CX - spread, y, 4, 1, y % 5 === 0 ? k.hairDark : k.hair);
      c.rect(CX + spread - 4, y, 4, 1, y % 5 === 2 ? k.hairDark : k.hair);
    }
  } else if (style === 'ponytail') {
    for (let y = 9; y < 28; y++) c.rect(CX + 8 + Math.floor((y - 9) / 7), y, 3, 1, y % 4 === 0 ? k.hairDark : k.hair);
  } else if (style === 'braid') {
    for (let y = 16; y < 36; y++) c.rect(CX - 11 + (y % 4 < 2 ? 0 : 1), y, 3, 1, y % 4 === 0 ? k.hairDark : k.hair);
  }
}

/** Topo do cabelo e franja, por cima da testa. */
function hairFront(c: PixelCanvas, k: Colors, look: PortraitLook): void {
  const style = look.hairStyle;
  if (style === 'bald') {
    c.set(CX - 3, 9, shade(k.skin, 1.15));
    c.set(CX - 2, 9, shade(k.skin, 1.15));
    return;
  }
  ellipse(c, CX, 11, 9.6, 6.2, k.hair);
  for (let x = CX - 8; x < CX + 8; x++) if ((x + 1) % 3 === 0) c.set(x, 6 + (x % 2), k.hairDark);
  // Franja irregular.
  const fringe = style === 'swept' ? [13, 13, 14, 14, 15, 15, 14, 13, 13, 12, 12, 12, 12, 12, 12, 12] : [13, 14, 13, 12, 13, 14, 13, 12, 13, 14, 13, 12, 13, 14, 13, 13];
  fringe.forEach((bottom, i) => {
    const x = CX - 8 + i;
    for (let y = 12; y <= bottom; y++) c.set(x, y, y === bottom ? k.hairDark : k.hair);
  });
  // Laterais (costeletas).
  for (let y = 12; y <= 18; y++) {
    c.set(CX - 9, y, k.hair);
    c.set(CX + 8, y, k.hair);
  }
  if (style === 'spiky') {
    for (const [x, h] of [[CX - 7, 3], [CX - 3, 5], [CX + 1, 4], [CX + 5, 5]]) {
      for (let i = 0; i < h; i++) c.rect(x + Math.floor(i / 2), 5 - i, Math.max(1, 3 - i), 1, k.hair);
    }
  } else if (style === 'bun') {
    ellipse(c, CX + 1, 4, 4, 3, k.hair);
    c.set(CX, 3, k.hairDark);
  }
}

function accessories(c: PixelCanvas, k: Colors, look: PortraitLook): void {
  const acc = new Set(look.accessories ?? []);
  if (acc.has('beard')) {
    const beard = look.beardColor ?? k.hair;
    const dark = shade(beard, 0.75);
    for (let y = 22; y <= 30; y++) {
      const half = y <= 27 ? faceHalf(y) : 4 - (y - 28);
      for (let x = CX - half; x < CX + half; x++) {
        if (y >= 23 && y <= 25 && x >= CX - 3 && x <= CX + 2) continue; // boca
        c.set(x, y, (x + y) % 4 === 0 ? dark : beard);
      }
    }
    c.rect(CX - 4, 23, 8, 1, beard); // bigode
  }
  if (acc.has('scar')) {
    for (let i = 0; i < 5; i++) c.set(CX - 6 + Math.floor(i / 2), 15 + i, '#b05a5a');
  }
  if (acc.has('bandana')) {
    const band = look.accent ?? '#b0302a';
    c.rect(CX - 9, 10, 18, 2, band);
    c.rect(CX - 9, 12, 18, 1, shade(band, 0.7));
    c.rect(CX + 8, 11, 3, 2, band);
    c.rect(CX + 10, 13, 2, 3, band);
  }
  if (acc.has('circlet')) {
    c.rect(CX - 8, 11, 16, 1, '#ffd34d');
    c.set(CX - 1, 10, '#ffd34d');
    c.set(CX, 10, '#ffd34d');
    c.set(CX - 1, 11, look.accent ?? '#e8443a');
    c.set(CX, 11, look.accent ?? '#e8443a');
  }
  if (acc.has('goggles')) {
    c.rect(CX - 9, 10, 18, 1, '#5b3a1e');
    for (const gx of [CX - 6, CX + 2]) {
      c.rect(gx, 8, 4, 3, '#5b3a1e');
      c.rect(gx + 1, 9, 2, 1, '#ffb347');
    }
  }
  if (acc.has('feather')) {
    for (let i = 0; i < 6; i++) c.set(CX + 7 + Math.floor(i / 2), 9 - i, i % 2 ? '#e9e2cc' : '#c8433a');
  }
  if (acc.has('veil') || acc.has('hood') || acc.has('schema')) {
    const cloth = acc.has('veil') ? '#e9e2cc' : acc.has('schema') ? '#141018' : (look.accent ?? k.outfitDark);
    const clothDark = shade(cloth, acc.has('schema') ? 1.4 : 0.8);
    // Pano em volta do rosto, caindo até os ombros.
    for (let y = acc.has('schema') ? 1 : 4; y < 34; y++) {
      const top = acc.has('schema') ? Math.max(0, 10 - y) : 0;
      const half = y < 6 ? 6 + (y - 2) * 1.2 - top : y < 30 ? 11 : 11 + (y - 30);
      for (let x = Math.round(CX - half); x < Math.round(CX + half); x++) {
        const inFace = y >= 9 && y <= 27 && Math.abs(x + 0.5 - CX) < faceHalf(y) - (y < 12 ? 1 : 0);
        if (inFace) continue;
        c.set(x, y, Math.abs(x + 0.5 - CX) > half - 2 ? clothDark : cloth);
      }
    }
    if (acc.has('veil')) c.rect(CX - 8, 9, 16, 1, '#3a4a6a');
    if (acc.has('schema')) {
      // Bordado do Grande Esquema: cruz vermelha e branco-osso na testa e no peito.
      c.rect(CX - 1, 3, 2, 5, '#b0182a');
      c.rect(CX - 3, 4, 6, 1, '#b0182a');
      c.rect(CX - 1, 31, 2, 7, '#e9e2cc');
      c.rect(CX - 3, 33, 6, 1, '#e9e2cc');
      c.set(CX - 7, 32, '#e9e2cc');
      c.set(CX + 6, 32, '#e9e2cc');
    }
  }
  if (acc.has('helm')) {
    const metal = look.accent ?? '#8e98a3';
    const dark = shade(metal, 0.65);
    ellipse(c, CX, 12, 10.5, 8, metal);
    c.rect(CX - 10, 12, 21, 3, metal);
    c.rect(CX - 10, 14, 21, 1, dark);
    for (let y = 15; y <= 24; y++) {
      c.set(CX - 9, y, metal);
      c.set(CX - 8, y, dark);
      c.set(CX + 7, y, dark);
      c.set(CX + 8, y, metal);
    }
    c.rect(CX - 1, 14, 2, 8, dark); // protetor do nariz
    c.rect(CX - 6, 7, 3, 1, shade(metal, 1.3));
  }
  if (acc.has('mitre')) {
    for (let y = 0; y < 11; y++) {
      const half = 3 + Math.floor(y / 1.6);
      c.rect(CX - half, y, half * 2, 1, y % 5 === 4 ? '#ffd34d' : '#e9e2cc');
    }
    c.rect(CX - 1, 1, 2, 9, '#ffd34d');
  }
}

function brows(c: PixelCanvas, k: Colors, mood: Mood, look: PortraitLook): void {
  const color = look.hairStyle === 'bald' || look.accessories?.includes('helm') ? shade(k.skin, 0.55) : k.hairDark;
  for (const side of [-1, 1]) {
    // x de dentro (perto do nariz) para fora.
    const inner = side < 0 ? CX - 3 : CX + 2;
    const xs = [0, 1, 2, 3].map((i) => inner + side * i);
    const ys = {
      neutral: [15, 15, 15, 15],
      happy: [14, 14, 14, 15],
      angry: [16, 16, 15, 14],
      sad: [14, 15, 15, 16],
      surprised: [13, 13, 13, 14],
    }[mood];
    xs.forEach((x, i) => c.set(x, ys[i], color));
  }
}

function eyes(c: PixelCanvas, k: Colors, mood: Mood, frame: PortraitFrame, look: PortraitLook): void {
  const hollow = !!look.hollow;
  for (const side of [-1, 1]) {
    const inner = side < 0 ? CX - 3 : CX + 2;
    const x0 = side < 0 ? inner - 2 : inner; // canto esquerdo do olho
    if (frame === 'blink' && !hollow) {
      c.rect(x0, 18, 3, 1, OUTLINE);
      continue;
    }
    if (hollow) {
      c.rect(x0, 17, 3, 2, look.eyes ?? '#d8f0ff');
      continue;
    }
    if (mood === 'happy') {
      // Olhos sorrindo (arcos).
      c.set(x0, 18, OUTLINE);
      c.set(x0 + 1, 17, OUTLINE);
      c.set(x0 + 2, 18, OUTLINE);
      continue;
    }
    const outer = side < 0 ? x0 : x0 + 2;
    const iris = side < 0 ? x0 + 1 : x0;
    c.rect(x0, mood === 'surprised' ? 16 : 17, 3, 1, OUTLINE);
    if (mood === 'angry') {
      c.rect(x0, 18, 3, 1, k.eyes);
      c.set(outer, 18, '#f4f0e8');
      continue;
    }
    const rows = mood === 'surprised' ? [17, 18] : [18];
    for (const y of rows) {
      c.set(outer, y, '#f4f0e8');
      c.set(iris, y, k.eyes);
      c.set(iris + 1, y, k.eyes);
    }
    if (mood === 'sad') c.set(outer, 19, k.skinDark);
  }
  if (mood === 'happy' && frame !== 'blink') {
    c.set(CX - 7, 21, '#e89a9a');
    c.set(CX + 6, 21, '#e89a9a');
  }
}

function mouth(c: PixelCanvas, k: Colors, mood: Mood, frame: PortraitFrame): void {
  const dark = '#5a1a20';
  if (frame === 'talk') {
    c.rect(CX - 2, 24, 4, 2, dark);
    c.rect(CX - 1, 24, 2, 1, '#f4f0e8');
    return;
  }
  switch (mood) {
    case 'happy':
      c.set(CX - 3, 23, k.lip);
      c.set(CX + 2, 23, k.lip);
      c.rect(CX - 2, 24, 4, 1, dark);
      break;
    case 'angry':
      c.rect(CX - 2, 24, 4, 1, k.lip);
      c.set(CX - 3, 25, k.lip);
      c.set(CX + 2, 25, k.lip);
      break;
    case 'sad':
      c.rect(CX - 1, 24, 2, 1, k.lip);
      c.set(CX - 2, 25, k.lip);
      c.set(CX + 1, 25, k.lip);
      break;
    case 'surprised':
      c.rect(CX - 1, 24, 2, 2, dark);
      break;
    default:
      c.rect(CX - 2, 24, 4, 1, k.lip);
  }
}

/** Desenha o retrato de um personagem com o humor e o quadro pedidos. */
export function drawPortrait(look: PortraitLook, hair: string | undefined, mood: Mood = 'neutral', frame: PortraitFrame = 'base'): PixelCanvas {
  const c = new PixelCanvas(PORTRAIT_SIZE, PORTRAIT_SIZE);
  const k = colorsOf(look, hair);
  hairBack(c, k, look);
  torso(c, k, look);
  head(c, k);
  const covered = look.accessories?.some((a) => a === 'veil' || a === 'hood' || a === 'schema' || a === 'helm' || a === 'mitre');
  if (!covered) hairFront(c, k, look);
  accessories(c, k, look);
  brows(c, k, mood, look);
  eyes(c, k, mood, frame, look);
  mouth(c, k, mood, frame);
  outline(c);
  return c;
}
