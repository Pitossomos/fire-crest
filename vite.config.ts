import { defineConfig, type Plugin } from 'vitest/config';
import { buildServiceWorker } from './scripts/pwa/sw.ts';

/** Gera `sw.js` no build, com a versão do build e o app shell (todos os arquivos emitidos). */
function serviceWorker(): Plugin {
  return {
    name: 'fire-crest-sw',
    apply: 'build',
    generateBundle(_options, bundle) {
      const files = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', ...Object.keys(bundle)];
      const version = Date.now().toString(36);
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: buildServiceWorker(version, files) });
    },
  };
}

export default defineConfig({
  // Caminho relativo para funcionar no GitHub Pages (https://<user>.github.io/fire-crest/).
  base: './',
  plugins: [serviceWorker()],
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 2000,
  },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  },
});
