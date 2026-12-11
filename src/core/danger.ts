import type { Faction } from '../data/types';
import type { BattleState } from './battle-state';
import { canAttackWith } from './combat';
import { pointKey, tilesInRange } from './grid';

/**
 * Zona de perigo: todos os tiles que as unidades de `faction` conseguem
 * atacar no próximo turno (andando o que podem e atacando com a arma atual).
 * Unidades paradas (`stationary`) contam só a partir de onde estão; quem só
 * cura (cajado) fica de fora. Tiles intransponíveis (paredes, água) não entram:
 * ninguém fica parado neles.
 */
export function dangerZone(state: BattleState, faction: Faction = 'enemy'): Set<string> {
  const zone = new Set<string>();
  for (const unit of state.unitsOf(faction)) {
    if (!canAttackWith(unit)) continue;
    const from = unit.ai === 'stationary' ? [unit.position] : state.rangeFor(unit).move;
    for (const d of from) {
      for (const t of tilesInRange(d, unit.weapon.minRange, unit.weapon.maxRange)) {
        if (state.map.inBounds(t) && state.map.moveCost(t) !== null) zone.add(pointKey(t));
      }
    }
  }
  return zone;
}
