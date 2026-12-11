/**
 * Instalar como app: registro do service worker e o convite de instalação do
 * navegador (`beforeinstallprompt`), mostrado só quando o jogador pede.
 */

/** Subconjunto de `Navigator` usado no registro (permite testar sem navegador). */
export interface SwNavigator {
  serviceWorker?: { register(url: string): Promise<unknown> };
}

/** Registra `sw.js` (só no build de produção e se o navegador suportar). Retorna se tentou. */
export function registerServiceWorker(nav: SwNavigator, production: boolean): boolean {
  if (!production || !nav.serviceWorker) return false;
  nav.serviceWorker.register('./sw.js').catch(() => undefined);
  return true;
}

/** Como oferecer a instalação: botão (convite do navegador), dica do iOS ou nada. */
export type InstallMode = 'button' | 'ios' | 'none';

/**
 * No Chrome/Edge, o botão usa o convite do navegador. No iPhone/iPad (o iPad
 * se apresenta como Mac, mas tem toque), não há convite: só a dica
 * "Compartilhar → Adicionar à Tela de Início". Já instalado, nada.
 */
export function installMode(
  nav: { userAgent: string; maxTouchPoints: number }, standalone: boolean, available: boolean,
): InstallMode {
  if (standalone) return 'none';
  if (available) return 'button';
  const ios = /iPhone|iPad|iPod/.test(nav.userAgent) || (/Macintosh/.test(nav.userAgent) && nav.maxTouchPoints > 1);
  return ios ? 'ios' : 'none';
}

interface InstallEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export interface InstallPrompt {
  /** O navegador ofereceu a instalação e ela ainda não foi usada. */
  readonly available: boolean;
  /** Mostra o convite do navegador. Retorna true se o jogador aceitou. */
  prompt(): Promise<boolean>;
  /** Avisa quando a disponibilidade muda (para mostrar/esconder o botão). */
  onChange(fn: (available: boolean) => void): void;
}

export function createInstallPrompt(win: EventTarget): InstallPrompt {
  let deferred: InstallEvent | undefined;
  const listeners: ((available: boolean) => void)[] = [];
  const emit = () => listeners.forEach((fn) => fn(deferred !== undefined));
  win.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault(); // o jogo mostra o botão no painel ⚙; o convite sai quando o jogador pedir
    deferred = ev as InstallEvent;
    emit();
  });
  win.addEventListener('appinstalled', () => {
    deferred = undefined;
    emit();
  });
  return {
    get available() {
      return deferred !== undefined;
    },
    async prompt() {
      const ev = deferred;
      if (!ev) return false;
      deferred = undefined; // o convite só pode ser usado uma vez
      emit();
      await ev.prompt();
      return (await ev.userChoice).outcome === 'accepted';
    },
    onChange(fn) {
      listeners.push(fn);
    },
  };
}
