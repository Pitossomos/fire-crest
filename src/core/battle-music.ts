import type { TrackId } from '../data/music';
import type { Faction } from '../data/types';

/**
 * Trilha da batalha: a marcha na vez do jogador e a tensa na dos inimigos;
 * com um chefe vivo, a do chefe na vez inimiga. Se a fase tem trilha própria
 * do chefe (`bossTheme`), ela toca nas duas vezes enquanto ele vive.
 */
export function battleTrack(phase: Faction, bossTheme: TrackId | undefined, bossAlive: boolean): TrackId {
  if (bossTheme && bossAlive) return bossTheme;
  if (phase === 'player') return 'player';
  return bossAlive ? 'boss' : 'enemy';
}
