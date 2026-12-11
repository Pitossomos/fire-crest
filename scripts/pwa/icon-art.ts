/**
 * Arte do ícone: a crista de fogo em pixel-art (grade 16×16), centralizada
 * num fundo escuro. `safe` encolhe a arte para a área segura dos ícones
 * "maskable" (círculo de 80% do lado).
 */
const ART = [
  '.......f........',
  '......ff........',
  '......fyf.......',
  '.....fyyf...f...',
  '.....fyyyf.ff...',
  '..f.fyywyf.fyf..',
  '..ffyywwyyffyf..',
  '..fyyywwwyyyyf..',
  '.ffyywwwwwyyyff.',
  '.fyyywwwwwwyyyf.',
  '.fyyyywwwwyyyyf.',
  '.rfyyyywwyyyyfr.',
  '..rffyyyyyyffr..',
  '...rrffffffrr...',
  '....rrrrrrrr....',
  '................',
];

const COLORS: Record<string, [number, number, number]> = {
  f: [255, 138, 31], // laranja
  y: [255, 211, 77], // amarelo
  w: [255, 246, 214], // miolo claro
  r: [200, 67, 58], // brasa
};
const BG: [number, number, number] = [13, 11, 18];
const RING: [number, number, number] = [92, 70, 48];

export function iconPixels(size: number, safe = false): Uint8Array {
  const out = new Uint8Array(size * size * 4);
  const artSize = Math.floor(size * (safe ? 0.56 : 0.78));
  const cell = artSize / ART.length;
  const off = (size - cell * ART.length) / 2;
  const radius = size * 0.5;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      let c = BG;
      // Moldura discreta (só no ícone comum; o maskable é recortado pelo sistema).
      const d = Math.hypot(x + 0.5 - radius, y + 0.5 - radius);
      if (!safe && d > radius * 0.9 && d < radius * 0.95) c = RING;
      const ax = Math.floor((x - off) / cell);
      const ay = Math.floor((y - off) / cell);
      const ch = ART[ay]?.[ax];
      if (ch && COLORS[ch]) c = COLORS[ch];
      out[i] = c[0];
      out[i + 1] = c[1];
      out[i + 2] = c[2];
      out[i + 3] = 255;
    }
  }
  return out;
}
