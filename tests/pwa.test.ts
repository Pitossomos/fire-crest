import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { encodePng, pngSize } from '../scripts/pwa/png';
import { buildServiceWorker } from '../scripts/pwa/sw';
import { createInstallPrompt, installMode, registerServiceWorker } from '../src/ui/pwa';

const root = join(__dirname, '..');
const pub = (p: string) => join(root, 'public', p);

interface ManifestIcon { src: string; sizes: string; type: string; purpose?: string }

describe('instalar como app (PWA)', () => {
  const manifest = JSON.parse(readFileSync(pub('manifest.webmanifest'), 'utf8')) as {
    name: string; short_name: string; start_url: string; display: string; background_color: string; theme_color: string; icons: ManifestIcon[];
  };

  it('manifest com nome, início relativo (Pages), tela cheia e cores', () => {
    expect(manifest.name).toContain('Fire Crest');
    expect(manifest.short_name.length).toBeLessThanOrEqual(12);
    expect(manifest.start_url).toBe('./');
    expect(manifest.display).toBe('fullscreen');
    expect(manifest.background_color).toMatch(/^#[0-9a-f]{6}$/i);
    expect(manifest.theme_color).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('ícones existem, são PNG e têm o tamanho declarado (192, 512 e maskable)', () => {
    const sizes = manifest.icons.map((i) => i.sizes);
    expect(sizes).toContain('192x192');
    expect(sizes).toContain('512x512');
    expect(manifest.icons.some((i) => i.purpose === 'maskable')).toBe(true);
    for (const icon of manifest.icons) {
      expect(icon.type).toBe('image/png');
      expect(existsSync(pub(icon.src)), icon.src).toBe(true);
      const { width, height } = pngSize(readFileSync(pub(icon.src)));
      expect(`${width}x${height}`).toBe(icon.sizes);
    }
    expect(pngSize(readFileSync(pub('icons/apple-touch-icon.png')))).toEqual({ width: 180, height: 180 });
  });

  it('index.html liga o manifest, o ícone do iPhone e a cor do tema', () => {
    const html = readFileSync(join(root, 'index.html'), 'utf8');
    expect(html).toMatch(/<link rel="manifest" href="\.\/manifest\.webmanifest"/);
    expect(html).toMatch(/<link rel="apple-touch-icon" href="\.\/icons\/apple-touch-icon\.png"/);
    expect(html).toMatch(/<meta name="theme-color" content="#[0-9a-f]{6}"/i);
  });

  it('codificador PNG: cabeçalho certo e tamanho lido de volta', () => {
    const rgba = new Uint8Array(3 * 2 * 4).fill(255);
    const png = encodePng(3, 2, rgba);
    expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    expect(pngSize(png)).toEqual({ width: 3, height: 2 });
    expect(() => encodePng(3, 2, new Uint8Array(5))).toThrow();
  });

  it('service worker: versão por build e app shell no cache', () => {
    const sw = buildServiceWorker('abc123', ['./', 'assets/index-xyz.js']);
    expect(sw).toContain('fire-crest-abc123');
    expect(sw).toContain('"assets/index-xyz.js"');
    expect(sw).toMatch(/addEventListener\('fetch'/);
    expect(sw).toMatch(/addEventListener\('activate'/);
    // Respostas de erro nunca vão para o cache (nem a página, nem os arquivos).
    expect(sw.match(/if \(res\.ok\)/g)?.length).toBe(2);
  });

  it('como instalar: botão quando o navegador convida; dica no iPhone/iPad; nada já instalado', () => {
    const iphone = { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Safari/604.1', maxTouchPoints: 5 };
    const ipad = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15', maxTouchPoints: 5 };
    const mac = { userAgent: ipad.userAgent, maxTouchPoints: 0 };
    const android = { userAgent: 'Mozilla/5.0 (Linux; Android 15) Chrome/131.0 Mobile Safari/537.36', maxTouchPoints: 5 };
    expect(installMode(android, false, true)).toBe('button');
    expect(installMode(android, false, false)).toBe('none');
    expect(installMode(iphone, false, false)).toBe('ios');
    expect(installMode(ipad, false, false)).toBe('ios');
    expect(installMode(mac, false, false)).toBe('none');
    expect(installMode(iphone, true, false)).toBe('none');
  });

  it('registra o service worker só em produção e se o navegador suporta', () => {
    const register = vi.fn(() => Promise.resolve({}));
    expect(registerServiceWorker({ serviceWorker: { register } }, false)).toBe(false);
    expect(registerServiceWorker({}, true)).toBe(false);
    expect(registerServiceWorker({ serviceWorker: { register } }, true)).toBe(true);
    expect(register).toHaveBeenCalledWith('./sw.js');
  });

  it('botão instalar: disponível só depois do convite do navegador; usa o convite uma vez', async () => {
    const win = new EventTarget();
    const install = createInstallPrompt(win);
    const changes: boolean[] = [];
    install.onChange((ok) => changes.push(ok));
    expect(install.available).toBe(false);
    expect(await install.prompt()).toBe(false);

    const prompt = vi.fn(() => Promise.resolve());
    const ev = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
      prompt, userChoice: Promise.resolve({ outcome: 'accepted' as const }),
    });
    win.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true); // o jogo decide quando mostrar
    expect(install.available).toBe(true);
    expect(await install.prompt()).toBe(true);
    expect(prompt).toHaveBeenCalledOnce();
    expect(install.available).toBe(false);
    win.dispatchEvent(new Event('appinstalled'));
    expect(changes).toEqual([true, false, false]);
  });
});
