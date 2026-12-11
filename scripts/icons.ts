/** Gera os ícones do PWA em public/icons (rodar com `npm run icons`). */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { iconPixels } from './pwa/icon-art';
import { encodePng } from './pwa/png';

const dir = join(import.meta.dirname, '..', 'public', 'icons');
mkdirSync(dir, { recursive: true });
const icons: [string, number, boolean][] = [
  ['icon-192.png', 192, false],
  ['icon-512.png', 512, false],
  ['icon-maskable-512.png', 512, true],
  ['apple-touch-icon.png', 180, true],
];
for (const [name, size, safe] of icons) {
  writeFileSync(join(dir, name), encodePng(size, size, iconPixels(size, safe)));
  console.log(`public/icons/${name} (${size}×${size})`);
}
