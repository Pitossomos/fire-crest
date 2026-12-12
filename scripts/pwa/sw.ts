/**
 * Gera o service worker do build (`sw.js`): o cache tem a versão do build, o
 * app shell vai para o cache na instalação, a página usa a rede primeiro (para
 * pegar atualizações) e os arquivos com hash usam o cache primeiro.
 */
export function buildServiceWorker(version: string, files: string[]): string {
  return `// Gerado no build (scripts/pwa/sw.ts). Não edite à mão.
const CACHE = 'fire-crest-${version}';
const SHELL = ${JSON.stringify(files)};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('fire-crest-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    // Página: rede primeiro (atualizações), cache se estiver offline.
    event.respondWith(
      fetch(req)
        .then((res) => {
          // Só uma página boa substitui a reserva offline (nunca um 404/5xx).
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put('./', copy));
          }
          return res;
        })
        .catch(() => caches.match('./')),
    );
    return;
  }
  // Arquivos com hash no nome: cache primeiro.
  event.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy));
      }
      return res;
    })),
  );
});
`;
}
