import type { TrackId } from '../data/music';
import type { Faction } from '../data/types';

/**
 * Trilha da batalha: a marcha na vez do jogador e a tensa na dos inimigos;
 * com um chefe vivo, a do chefe na vez inimiga. Na fase do chefe final
 * (`finalBoss`), a trilha dele toca nas duas vezes enquanto ele vive.
 */
export function battleTrack(phase: Faction, finalBoss: boolean, bossAlive: boolean): TrackId {
  if (finalBoss && bossAlive) return 'final';
  if (phase === 'player') return 'player';
  return bossAlive ? 'boss' : 'enemy';
}
