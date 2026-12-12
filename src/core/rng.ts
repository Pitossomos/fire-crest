/**
 * Gerador pseudoaleatório com seed (mulberry32).
 * Torna combate e level-up reproduzíveis em testes.
 */
export class Rng {
  private s: number;

  /** Com `seed` igual a um `state` lido antes, a sequência continua de onde parou. */
  constructor(seed: number = Date.now()) {
    this.s = seed >>> 0;
  }

  /** Estado interno (para suspender a batalha). */
  get state(): number {
    return this.s;
  }

  /** Número em [0, 1). */
  next(): number {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Inteiro em [0, max). */
  int(max: number): number {
    return Math.floor(this.next() * max);
  }

  /** Rola uma chance percentual (0–100). */
  roll(percent: number): boolean {
    return this.int(100) < percent;
  }
}
