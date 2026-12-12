/**
 * Painel "Opções de tela" (DOM puro, sem Phaser): orientação automática ou
 * fixa, zoom do mapa, volumes e tela cheia. Abre pelo botão ⚙, pela tecla O ou pelo
 * título; + e − mudam o zoom. As ações chegam ao jogo pelos `handlers`.
 */
import type { MotionPreference, ScreenPreference, SpeedPreference } from '../save/view-prefs';

export interface ViewOptionsState {
  screen: ScreenPreference;
  zoom: number;
  canZoomIn: boolean;
  canZoomOut: boolean;
  /** Volumes de 0 a 10. */
  music: number;
  sfx: number;
  motion: MotionPreference;
  speed: SpeedPreference;
}

export interface ViewOptionsHandlers {
  state(): ViewOptionsState;
  setScreen(pref: ScreenPreference): void;
  zoom(delta: 1 | -1): void;
  setVolume(kind: 'music' | 'sfx', value: number): void;
  setMotion(motion: MotionPreference): void;
  /** Instalar como app: botão (convite do navegador), dica do iOS ou nada. */
  installMode?(): 'button' | 'ios' | 'none';
  install?(): void;
  setSpeed(speed: SpeedPreference): void;
}

export interface ViewOptionsHandle {
  open(): void;
  close(): void;
  isOpen(): boolean;
  refresh(): void;
}

const STYLE = `
#view-options-toggle { position: fixed; z-index: 20; width: 34px; height: 34px; padding: 0; border-radius: 8px;
  left: calc(6px + env(safe-area-inset-left)); top: calc(6px + env(safe-area-inset-top));
  border: 1px solid rgba(255, 179, 71, 0.6); background: rgba(27, 22, 34, 0.6); color: #f2e6d0;
  font: 18px/1 system-ui, sans-serif; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }
#view-options { position: fixed; inset: 0; z-index: 30; display: none; align-items: center; justify-content: center;
  background: rgba(0, 0, 0, 0.5); font: 16px/1.3 system-ui, sans-serif; color: #f2e6d0; }
#view-options.open { display: flex; }
#view-options .box { background: #1b1622; border: 2px solid #5c4630; border-radius: 10px; padding: 16px 18px;
  min-width: 260px; max-width: calc(100vw - 32px); max-height: calc(100vh - 24px); overflow-y: auto;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.6); }
@media (max-height: 520px) {
  #view-options .box { padding: 10px 14px; display: grid; grid-template-columns: 1fr 1fr; column-gap: 18px; }
  #view-options h2, #view-options .close { grid-column: 1 / -1; }
  #view-options h2 { margin-bottom: 4px; font-size: 17px; }
  #view-options .row { margin: 5px 0; }
  #view-options button { min-height: 36px; }
}
#view-options h2 { margin: 0 0 12px; font: bold 20px Georgia, serif; color: #ffb347; }
#view-options .row { margin: 10px 0; }
#view-options .label { font-size: 13px; color: #a89c88; margin-bottom: 6px; }
#view-options .group { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
#view-options button { min-height: 40px; min-width: 44px; padding: 6px 12px; border-radius: 8px; cursor: pointer;
  border: 1px solid #5c4630; background: #2a2230; color: #f2e6d0; font: inherit; touch-action: manipulation; }
#view-options button[aria-pressed="true"] { background: #ffb347; color: #1a1420; border-color: #ffb347; font-weight: bold; }
#view-options button:disabled { opacity: 0.4; cursor: default; }
#view-options .zoom-value { min-width: 64px; text-align: center; }
#view-options .meter { min-width: 84px; text-align: center; letter-spacing: 1px; color: #ffb347; font-size: 13px; }
#view-options .close { width: 100%; margin-top: 8px; }
`;

const SCREEN_LABELS: [ScreenPreference, string][] = [['auto', 'Automática'], ['landscape', 'Paisagem'], ['portrait', 'Retrato']];
const ZOOM_LABEL: Record<number, string> = { 2: 'Pequeno', 3: 'Normal', 4: 'Grande' };

/** Pode alternar a tela cheia? (o iPhone não deixa páginas usarem a API). */
function fullscreenSupported(doc: Document): boolean {
  return !!doc.fullscreenEnabled && typeof doc.documentElement.requestFullscreen === 'function';
}

export function installViewOptions(handlers: ViewOptionsHandlers, win: Window = window): ViewOptionsHandle {
  const doc = win.document;
  const style = doc.createElement('style');
  style.textContent = STYLE;
  doc.head.appendChild(style);

  const toggle = doc.createElement('button');
  toggle.id = 'view-options-toggle';
  toggle.type = 'button';
  toggle.textContent = '⚙';
  toggle.title = 'Opções de tela (O)';
  toggle.setAttribute('aria-label', 'Opções de tela');

  const overlay = doc.createElement('div');
  overlay.id = 'view-options';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-label', 'Opções de tela');
  const box = doc.createElement('div');
  box.className = 'box';
  overlay.appendChild(box);

  const button = (label: string, onClick: () => void, attrs: Record<string, string> = {}) => {
    const b = doc.createElement('button');
    b.type = 'button';
    b.textContent = label;
    for (const [k, v] of Object.entries(attrs)) b.setAttribute(k, v);
    b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      onClick();
      refresh();
    });
    return b;
  };
  const row = (label: string, ...children: HTMLElement[]) => {
    const r = doc.createElement('div');
    r.className = 'row';
    const l = doc.createElement('div');
    l.className = 'label';
    l.textContent = label;
    const g = doc.createElement('div');
    g.className = 'group';
    g.append(...children);
    r.append(l, g);
    return r;
  };

  const title = doc.createElement('h2');
  title.textContent = 'Opções';
  const screenButtons = SCREEN_LABELS.map(([pref, label]) => button(label, () => handlers.setScreen(pref), { 'data-screen': pref }));
  const zoomOut = button('−', () => handlers.zoom(-1), { 'data-zoom': '-', 'aria-label': 'Diminuir zoom' });
  const zoomValue = doc.createElement('span');
  zoomValue.className = 'zoom-value';
  const zoomIn = button('+', () => handlers.zoom(1), { 'data-zoom': '+', 'aria-label': 'Aumentar zoom' });
  const volumeRow = (kind: 'music' | 'sfx', label: string) => {
    const meter = doc.createElement('span');
    meter.className = 'meter';
    meter.dataset.meter = kind;
    const current = () => handlers.state()[kind];
    const down = button('−', () => handlers.setVolume(kind, current() - 1), { 'data-volume': `${kind}-`, 'aria-label': `Diminuir ${label}` });
    const up = button('+', () => handlers.setVolume(kind, current() + 1), { 'data-volume': `${kind}+`, 'aria-label': `Aumentar ${label}` });
    volumeMeters.push({ kind, meter, down, up });
    return row(label, down, meter, up);
  };
  const motionButtons = ([['full', 'Completas'], ['reduced', 'Reduzidas']] as [MotionPreference, string][])
    .map(([m, label]) => button(label, () => handlers.setMotion(m), { 'data-motion': m }));
  const speedButtons = ([['normal', 'Normal'], ['fast', 'Rápida']] as [SpeedPreference, string][])
    .map(([v, label]) => button(label, () => handlers.setSpeed(v), { 'data-speed': v }));
  const volumeMeters: { kind: 'music' | 'sfx'; meter: HTMLSpanElement; down: HTMLButtonElement; up: HTMLButtonElement }[] = [];
  box.append(
    title,
    row('Tela (girar o celular troca sozinho no modo Automática)', ...screenButtons),
    row('Zoom do mapa (teclas + e −)', zoomOut, zoomValue, zoomIn),
    volumeRow('music', 'Música'),
    volumeRow('sfx', 'Efeitos sonoros (M silencia tudo)'),
    row('Animações (tremor de tela, crítico, ambiente do mapa)', ...motionButtons),
    row('Velocidade da batalha (Enter/✓ na fase inimiga acelera ainda mais)', ...speedButtons),
  );
  let fullscreenButton: HTMLButtonElement | undefined;
  if (fullscreenSupported(doc)) {
    fullscreenButton = button('Tela cheia', () => {
      if (doc.fullscreenElement) void doc.exitFullscreen?.();
      else void doc.documentElement.requestFullscreen?.().catch(() => undefined);
    }, { 'data-fullscreen': '' });
    box.append(row('Esconde a barra do navegador', fullscreenButton));
  }
  const installButton = button('Instalar app', () => handlers.install?.(), { 'data-install': '' });
  const installRow = row('Jogar em tela cheia, direto da tela inicial, mesmo offline', installButton);
  const iosRow = row('Instalar no iPhone/iPad: Compartilhar (□↑) → Adicionar à Tela de Início');
  box.append(installRow, iosRow);
  box.append(button('Fechar', () => close(), { class: 'close', 'data-close': '' }));

  function refresh(): void {
    const st = handlers.state();
    for (const b of screenButtons) b.setAttribute('aria-pressed', String(b.dataset.screen === st.screen));
    zoomValue.textContent = ZOOM_LABEL[st.zoom] ?? String(st.zoom);
    zoomIn.disabled = !st.canZoomIn;
    zoomOut.disabled = !st.canZoomOut;
    for (const b of motionButtons) b.setAttribute('aria-pressed', String(b.dataset.motion === st.motion));
    for (const b of speedButtons) b.setAttribute('aria-pressed', String(b.dataset.speed === st.speed));
    for (const v of volumeMeters) {
      const n = st[v.kind];
      v.meter.textContent = n === 0 ? 'mudo' : '▮'.repeat(n) + '▯'.repeat(10 - n);
      v.down.disabled = n <= 0;
      v.up.disabled = n >= 10;
    }
    const install = handlers.installMode?.() ?? 'none';
    installRow.style.display = install === 'button' ? '' : 'none';
    iosRow.style.display = install === 'ios' ? '' : 'none';
    if (fullscreenButton) fullscreenButton.textContent = doc.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia';
  }
  function open(): void {
    refresh();
    overlay.classList.add('open');
  }
  function close(): void {
    overlay.classList.remove('open');
  }
  const isOpen = () => overlay.classList.contains('open');

  toggle.addEventListener('click', (ev) => {
    ev.stopPropagation();
    if (isOpen()) close();
    else open();
  });
  overlay.addEventListener('click', (ev) => {
    if (ev.target === overlay) close();
  });
  // Ouvinte de captura: com o painel aberto, as teclas não chegam ao jogo.
  win.addEventListener('keydown', (ev) => {
    if (isOpen()) {
      if (ev.code === 'Escape' || ev.code === 'KeyO') close();
      ev.stopImmediatePropagation();
      return;
    }
    if (ev.code === 'KeyO') {
      open();
      ev.stopImmediatePropagation();
    } else if (['Equal', 'NumpadAdd'].includes(ev.code)) {
      handlers.zoom(1);
    } else if (['Minus', 'NumpadSubtract'].includes(ev.code)) {
      handlers.zoom(-1);
    }
  }, true);
  doc.addEventListener('fullscreenchange', refresh);

  doc.body.append(toggle, overlay);
  return { open, close, isOpen, refresh };
}
