import type { BattleState } from './battle-state';
import { areHostile } from './faction';
import { type Point, pointKey } from './grid';
import type { Unit } from './unit';

/** Raio de visão padrão de um herói na Névoa do Cinzento (arqueiros e batedores: `ClassDef.vision`). */
export const DEFAULT_VISION = 3;
/** Raio iluminado em volta de quem lutou (atacou ou foi atacado), até o fim da próxima fase do jogador. */
export const COMBAT_REVEAL = 1;

/** Raio de visão da unidade (pela classe). */
export function visionOf(unit: Unit): number {
  return unit.classDef.vision ?? DEFAULT_VISION;
}

/** Enxerga pelo jogador: os heróis e os aliados NPC. */
function seesForPlayer(unit: Unit): boolean {
  return !areHostile('player', unit.faction);
}

/**
 * Tiles que o jogador vê ("x,y"), ou `undefined` numa fase sem névoa (tudo
 * visível). Iluminam: o raio de visão de cada herói e aliado, as fontes de
 * luz do mapa (terreno com `light`) e o raio de 1 em volta de quem lutou.
 * A distância é em casas (como o movimento), sem bloqueio por paredes.
 */
export function visibleTiles(state: BattleState): Set<string> | undefined {
  if (!state.stage.fog) return undefined;
  const out = new Set<string>();
  const { width, height } = state.map;
  const light = (c: Point, r: number) => {
    for (let dy = -r; dy <= r; dy++) {
      const y = c.y + dy;
      if (y < 0 || y >= height) continue;
      const span = r - Math.abs(dy);
      for (let x = Math.max(0, c.x - span); x <= Math.min(width - 1, c.x + span); x++) out.add(pointKey({ x, y }));
    }
  };
  for (const u of state.livingUnits) if (seesForPlayer(u)) light(u.position, visionOf(u));
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const r = state.map.terrainAt({ x, y }).light;
      if (r) light({ x, y }, r);
    }
  }
  for (const u of state.livingUnits) if (state.revealed.has(u.id)) light(u.position, COMBAT_REVEAL);
  return out;
}

/** O inimigo está escondido na névoa? (heróis e aliados nunca ficam escondidos) */
export function isHidden(unit: Unit, visible: ReadonlySet<string> | undefined): boolean {
  return !!visible && !seesForPlayer(unit) && !visible.has(pointKey(unit.position));
}

/** Inimigos vivos escondidos na névoa. */
export function hiddenUnits(state: BattleState, visible = visibleTiles(state)): Unit[] {
  return visible ? state.livingUnits.filter((u) => isHidden(u, visible)) : [];
}
