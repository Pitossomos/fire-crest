import type { Faction } from '../data/types';
import type { BattleState } from './battle-state';
import { DOUBLE_ATTACK_SPEED, canAttackWith, strikeStats } from './combat';
import { type Point, pointKey, tilesInRange } from './grid';
import type { Unit } from './unit';

/**
 * Tiles que `unit` consegue atacar no próximo turno (andando o que pode e
 * atacando com a arma atual). Unidades paradas (`stationary`) atacam só de
 * onde estão; quem só cura (cajado) não ameaça nada. Tiles intransponíveis
 * (paredes, água) ficam de fora: ninguém fica parado neles.
 */
export function threatenedTiles(state: BattleState, unit: Unit): Set<string> {
  const out = new Set<string>();
  if (!unit.isAlive() || !canAttackWith(unit)) return out;
  const from = unit.ai === 'stationary' ? [unit.position] : state.rangeFor(unit).move;
  for (const d of from) {
    for (const t of tilesInRange(d, unit.weapon.minRange, unit.weapon.maxRange)) {
      if (state.map.inBounds(t) && state.map.moveCost(t) !== null) out.add(pointKey(t));
    }
  }
  return out;
}

/**
 * Zona de perigo: tudo que as unidades de `faction` conseguem atacar no
 * próximo turno. `only` filtra quem conta (na névoa, só os inimigos à vista).
 */
export function dangerZone(state: BattleState, faction: Faction = 'enemy', only?: (u: Unit) => boolean): Set<string> {
  const zone = new Set<string>();
  for (const unit of state.unitsOf(faction)) {
    if (only && !only(unit)) continue;
    for (const key of threatenedTiles(state, unit)) zone.add(key);
  }
  return zone;
}

/**
 * Dano que `target` pode levar no próximo turno parado em `at`: soma, para
 * cada inimigo que alcança o tile, o dano de um golpe (×2 se ele for rápido o
 * bastante para atacar duas vezes). No modo `worst` (padrão) é o pior caso,
 * sem errar; no modo `expected`, cada golpe é ponderado pela chance de acerto.
 * `ignore` tira inimigos da conta (ex.: o alvo que vai morrer no ataque).
 * `cache` guarda os tiles ameaçados de cada inimigo entre chamadas feitas
 * sobre o mesmo estado (ex.: avaliar vários tiles na mesma decisão).
 */
export function threatAt(
  state: BattleState, target: Unit, at: Point, ignore: readonly Unit[] = [], mode: 'worst' | 'expected' = 'worst',
  cache?: Map<Unit, Set<string>>,
): number {
  const foes: Faction = target.faction === 'enemy' ? 'player' : 'enemy';
  const terrain = state.map.terrainAt(at);
  const key = pointKey(at);
  let total = 0;
  for (const foe of state.unitsOf(foes)) {
    if (ignore.includes(foe)) continue;
    let tiles = cache?.get(foe);
    if (!tiles) {
      tiles = threatenedTiles(state, foe);
      cache?.set(foe, tiles);
    }
    if (!tiles.has(key)) continue;
    const strikes = foe.stats.spd >= target.stats.spd + DOUBLE_ATTACK_SPEED ? 2 : 1;
    const st = strikeStats(foe, target, terrain);
    const chance = mode === 'expected' ? Math.min(100, Math.max(0, st.hit)) / 100 : 1;
    total += st.damage * strikes * chance;
  }
  return total;
}
