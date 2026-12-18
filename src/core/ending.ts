import type { GameDatabase } from '../data';
import type { SaveData } from '../data/types';
import { bondKey, bondState, unlockedRank } from './bonds';
import { heroFate, isActiveMember } from './roster';

/** Destino de um herói no epílogo. */
export type EndingFate = 'alive' | 'fallen' | 'lost' | 'hollowed';

export interface HeroEpilogue {
  characterId: string;
  name: string;
  fate: EndingFate;
  text: string;
}

export interface PairEpilogue {
  a: string;
  b: string;
  text: string;
}

export interface GameEnding {
  /** Os Sete Faróis, na ordem em que acenderam. */
  beacons: string[];
  /** Um epílogo por herói, na ordem do roster. */
  heroes: HeroEpilogue[];
  /** Cenas extras dos laços no nível A, com os dois vivos no time. */
  pairs: PairEpilogue[];
}

/** Nível do laço que libera a cena extra do final (A). */
const PAIR_RANK = 3;

/**
 * O fim do jogo pelo save: os Sete Faróis, o epílogo de cada herói pelo
 * destino dele (vivo, caído no Clássico, perdido no Cinzento ou Esvaído) e
 * as cenas dos laços no nível A. O Corvin que ficou ausente até o fim, sem
 * voltar nem cair, também ficou na névoa (`lost`).
 */
export function gameEnding(save: SaveData, db: GameDatabase): GameEnding {
  const heroes = save.roster.map((r): HeroEpilogue => {
    const ch = db.characters[r.characterId];
    const def = db.epilogues.find((e) => e.characterId === r.characterId);
    const name = ch?.name ?? r.characterId;
    const fate = endingFate(heroFate(save.roster, r.characterId));
    const alive = def?.alive ?? `${name} voltou para casa com a luz dos Sete Faróis.`;
    const text = fate === 'alive' ? alive
      : fate === 'fallen' ? def?.fallen ?? `${name} caiu no caminho dos Faróis. A luz que voltou também é dele.`
        : fate === 'lost' ? def?.lost ?? `${name} ficou na névoa. Ninguém sabe o caminho de volta.`
          : def?.hollowed ?? def?.fallen ?? `${name} descansa, enfim, longe do Cinzento.`;
    return { characterId: r.characterId, name, fate, text };
  });
  const active = new Set(save.roster.filter(isActiveMember).map((r) => r.characterId));
  const pairs = db.pairEpilogues
    .filter((p) => active.has(p.a) && active.has(p.b))
    .filter((p) => unlockedRank(bondState(save.bonds, bondKey(p.a, p.b)).points) >= PAIR_RANK)
    .map((p) => ({ a: p.a, b: p.b, text: p.text }));
  return { beacons: [...db.beacons], heroes, pairs };
}

function endingFate(fate: ReturnType<typeof heroFate>): EndingFate {
  switch (fate) {
    case 'fallen': return 'fallen';
    case 'away':
    case 'lost': return 'lost';
    case 'hollowed': return 'hollowed';
    default: return 'alive';
  }
}
