import type { GameDatabase } from '../data';
import type { BattleQuotes, DialogueLine, Faction } from '../data/types';

export type QuoteMoment = keyof Omit<BattleQuotes, 'characterId'>;

/** O mínimo de uma unidade que as falas precisam saber. */
export interface Speaker {
  characterId?: string;
  faction: Faction;
  hp: number;
  maxHp: number;
  boss?: boolean;
}

/** Fração do HP máximo abaixo da qual o herói comenta que está em perigo. */
export const LOW_HP_RATIO = 0.3;

/**
 * Escolhe as falas de batalha. Sem sorteio (não mexe no RNG do combate):
 * cada herói percorre a própria lista em ordem, voltando ao início.
 * Guarda o que já foi dito nesta batalha (perigo e diálogos de chefe).
 */
export class QuoteBook {
  private readonly counters = new Map<string, number>();
  private readonly lowHpShown = new Set<string>();
  private readonly talksDone = new Set<string>();

  constructor(private readonly db: GameDatabase) {}

  /** Próxima fala de um herói para o momento (ou nada, se ele não tiver). */
  quote(unit: Speaker, moment: QuoteMoment): string | undefined {
    if (unit.faction !== 'player' || !unit.characterId) return undefined;
    const list = this.db.quotes[unit.characterId]?.[moment];
    if (!list?.length) return undefined;
    const key = `${unit.characterId}:${moment}`;
    const n = this.counters.get(key) ?? 0;
    this.counters.set(key, n + 1);
    return list[n % list.length];
  }

  /** Comentário de perigo, uma vez por batalha, se o herói vivo estiver com HP baixo. */
  lowHp(unit: Speaker): string | undefined {
    if (unit.faction !== 'player' || !unit.characterId || unit.hp <= 0) return undefined;
    if (unit.hp > unit.maxHp * LOW_HP_RATIO || this.lowHpShown.has(unit.characterId)) return undefined;
    const q = this.quote(unit, 'lowHp');
    if (q) this.lowHpShown.add(unit.characterId);
    return q;
  }

  /**
   * Diálogo antes do primeiro combate entre um herói e um inimigo nomeado.
   * Prefere o diálogo específico do par; senão, o genérico (uma vez por inimigo).
   */
  bossTalk(a: Speaker, b: Speaker): DialogueLine[] | undefined {
    const hero = [a, b].find((u) => u.faction === 'player' && u.characterId);
    const foe = [a, b].find((u) => u.faction === 'enemy' && u.characterId);
    if (!hero?.characterId || !foe?.characterId) return undefined;
    const pairKey = `${foe.characterId}+${hero.characterId}`;
    if (this.talksDone.has(pairKey)) return undefined;
    const specific = this.db.bossTalks.find((t) => t.bossId === foe.characterId && t.heroId === hero.characterId);
    if (specific) {
      this.talksDone.add(pairKey);
      return specific.lines;
    }
    const genericKey = `${foe.characterId}+*`;
    if (this.talksDone.has(genericKey)) return undefined;
    const generic = this.db.bossTalks.find((t) => t.bossId === foe.characterId && !t.heroId);
    if (!generic) return undefined;
    this.talksDone.add(genericKey);
    this.talksDone.add(pairKey);
    return generic.lines;
  }
}
