import type { SpeedPreference } from '../save/view-prefs';

/**
 * Preferências de animação, lidas pelos efeitos:
 * - `reduced`: nada de tremor de tela, faixa de crítico, dissolução nem
 *   ambiente animado do mapa;
 * - `speed`: velocidade das animações da batalha (ver `timeScaleFor`).
 */
export const MOTION: { reduced: boolean; speed: SpeedPreference } = { reduced: false, speed: 'normal' };

/** Escala de tempo da batalha durante o turbo da fase inimiga (Enter/✓). */
export const TURBO_SCALE = 4;

/**
 * Escala de tempo aplicada aos tweens e temporizadores da batalha: 1× no
 * normal, 2× no rápido e 4× com o turbo da fase inimiga ligado.
 */
export function timeScaleFor(speed: SpeedPreference, turbo: boolean): number {
  if (turbo) return TURBO_SCALE;
  return speed === 'fast' ? 2 : 1;
}
