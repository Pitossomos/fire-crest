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
