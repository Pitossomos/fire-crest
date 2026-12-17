import type { GameDatabase } from '../data';
import { DEFAULT_LEGEND } from '../data/terrain';
import type { ClassDef, SaveData, StageDef, UnitPlacement, WeaponDef } from '../data/types';
import type { BattleState } from './battle-state';
import { applyVictory } from './campaign';
import { isActiveMember, rosterClassId, scaledLevel } from './roster';

export { scaledLevel };
import { Rng } from './rng';

/** Id das fases de treino (não fazem parte de nenhum capítulo). */
export const SKIRMISH_STAGE_ID = 'skirmish';
export const SKIRMISH_WIDTH = 15;
export const SKIRMISH_HEIGHT = 10;
/** Heróis levados para o treino (o lorde e os de nível mais alto). */
export const SKIRMISH_MAX_HEROES = 6;
/** Inimigos a mais que heróis. */
export const SKIRMISH_EXTRA_ENEMIES = 1;
/** Classe usada quando o bestiário ainda está vazio. */
export const SKIRMISH_FALLBACK_CLASS = 'bandit';

/** Rio só no miolo do mapa: as faixas de entrada dos dois lados ficam secas. */
const WATER_MIN_X = 3;
const WATER_MAX_X = 11;
const PLAYER_MAX_X = 2;
const ENEMY_MIN_X = 12;
/** Braseiros espalhados no miolo de uma escaramuça com névoa. */
export const SKIRMISH_BRAZIERS = 2;

/** Uma em cada três escaramuças é na Névoa do Cinzento (sempre as mesmas pela semente). */
export function skirmishFog(seed: number): boolean {
  return ((seed % 3) + 3) % 3 === 2;
}

/** Média dos níveis efetivos dos heróis escalados (arredondada). */
export function teamLevel(save: SaveData, heroIds: string[], db: GameDatabase): number {
  const levels = heroIds.map((id) => {
    const r = save.roster.find((e) => e.characterId === id)!;
    return scaledLevel(r.level, db.classes[rosterClassId(r, db)]);
  });
  return levels.length ? Math.round(levels.reduce((a, b) => a + b, 0) / levels.length) : 1;
}

/** Heróis do treino: vivos, o lorde primeiro e depois os de nível mais alto. */
export function skirmishHeroes(save: SaveData, db: GameDatabase): string[] {
  const alive = save.roster.filter(isActiveMember);
  const isLord = (id: string) => db.classes[rosterClassId(alive.find((r) => r.characterId === id)!, db)]?.isLord === true;
  return alive
    .map((r) => r.characterId)
    .sort((a, b) => Number(isLord(b)) - Number(isLord(a))
      || alive.find((r) => r.characterId === b)!.level - alive.find((r) => r.characterId === a)!.level)
    .slice(0, SKIRMISH_MAX_HEROES);
}

/** Classes inimigas do treino: as já vistas que atacam (ou a classe padrão). */
export function skirmishClasses(save: SaveData, db: GameDatabase): string[] {
  const seen = (save.seen?.classes ?? []).filter((id) => db.classes[id] && weaponFor(db.classes[id], 1, db));
  return seen.length ? seen : [SKIRMISH_FALLBACK_CLASS];
}

/** Arma de ataque de uma classe, mais forte conforme o nível (sem cajados). */
export function weaponFor(c: ClassDef, level: number, db: GameDatabase): WeaponDef | undefined {
  const options = Object.values(db.weapons)
    .filter((w) => c.weaponTypes.includes(w.type) && w.type !== 'staff' && w.might > 0)
    .sort((a, b) => a.might - b.might || a.id.localeCompare(b.id));
  return options[Math.min(options.length - 1, Math.floor(level / 8))];
}

/** Ruído suave (grade grossa interpolada) em [0, 1). */
function valueNoise(rng: Rng, w: number, h: number, cell = 4): number[][] {
  const gw = Math.ceil(w / cell) + 1;
  const gh = Math.ceil(h / cell) + 1;
  const grid = Array.from({ length: gh }, () => Array.from({ length: gw }, () => rng.next()));
  return Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => {
    const gx = x / cell;
    const gy = y / cell;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const tx = gx - x0;
    const ty = gy - y0;
    const top = grid[y0][x0] * (1 - tx) + grid[y0][x0 + 1] * tx;
    const bottom = grid[y0 + 1][x0] * (1 - tx) + grid[y0 + 1][x0 + 1] * tx;
    return (top * (1 - ty) + bottom * ty) * 0.85 + rng.next() * 0.15;
  }));
}

/** Gera o mapa em texto: terreno por ruído, uma estrada de ponta a ponta e o resto conectado. */
export function generateSkirmishMap(seed: number): string[] {
  const W = SKIRMISH_WIDTH;
  const H = SKIRMISH_HEIGHT;
  const rng = new Rng(seed);
  const noise = valueNoise(rng, W, H);
  const tiles: string[][] = noise.map((row, y) => row.map((n, x): string => {
    if (n < 0.2 && x >= WATER_MIN_X && x <= WATER_MAX_X) return '~';
    if (n < 0.58) return '.';
    if (n < 0.78) return 'f';
    if (y > 0 && y < H - 1) return 'h';
    return 'f';
  }));
  // Estrada da esquerda para a direita (ponte sobre o rio): garante a travessia.
  let y = 2 + rng.int(H - 4);
  for (let x = 0; x < W; x++) {
    tiles[y][x] = tiles[y][x] === '~' ? 'b' : '=';
    if (x < W - 1 && rng.next() < 0.35) {
      y = Math.max(1, Math.min(H - 2, y + (rng.next() < 0.5 ? -1 : 1)));
      tiles[y][x] = tiles[y][x] === '~' ? 'b' : '=';
    }
  }
  // Construções no miolo: uma fortaleza e duas casas ou ruínas, sobre planície.
  const spots: [number, number][] = [];
  for (let yy = 1; yy < H - 1; yy++) for (let x = 4; x <= 10; x++) if (tiles[yy][x] === '.') spots.push([x, yy]);
  for (const ch of ['F', rng.next() < 0.5 ? 'H' : 'R', 'H']) {
    if (!spots.length) break;
    const [x, yy] = spots.splice(rng.int(spots.length), 1)[0];
    tiles[yy][x] = ch;
  }
  // Na névoa, braseiros iluminam pontos do miolo (no lugar de planícies livres).
  if (skirmishFog(seed)) {
    for (let i = 0; i < SKIRMISH_BRAZIERS && spots.length; i++) {
      const [x, yy] = spots.splice(rng.int(spots.length), 1)[0];
      tiles[yy][x] = '*';
    }
  }
  // Bolsões cercados de água viram água: todo tile transponível fica ligado à estrada.
  const start = tiles.findIndex((row) => row[0] === '=');
  const seen = new Set<number>([start * W]);
  const queue = [[0, start]];
  while (queue.length) {
    const [x, yy] = queue.pop()!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = yy + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || tiles[ny][nx] === '~' || seen.has(ny * W + nx)) continue;
      seen.add(ny * W + nx);
      queue.push([nx, ny]);
    }
  }
  for (let yy = 0; yy < H; yy++) for (let x = 0; x < W; x++) if (tiles[yy][x] !== '~' && !seen.has(yy * W + x)) tiles[yy][x] = '~';
  return tiles.map((row) => row.join(''));
}

/** Casas livres de uma faixa de colunas, mais perto da estrada primeiro (embaralhadas pelo RNG). */
function spawnTiles(rows: string[], minX: number, maxX: number, rng: Rng): { x: number; y: number }[] {
  const road = rows.map((r, y) => ({ y, x: r.indexOf('=') })).filter((p) => p.x >= 0);
  const out: { x: number; y: number; d: number }[] = [];
  for (let y = 0; y < rows.length; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (rows[y][x] === '~') continue;
      const d = Math.min(...road.map((p) => Math.abs(p.y - y))) + rng.next();
      out.push({ x, y, d });
    }
  }
  return out.sort((a, b) => a.d - b.d);
}

/**
 * Escaramuça de treino: mapa 15×10 gerado pela semente, heróis vivos do
 * time à esquerda e inimigos das classes já vistas à direita, no nível
 * médio do time (±1). Objetivo: derrotar todos.
 */
export function generateSkirmish(seed: number, save: SaveData, db: GameDatabase): StageDef {
  const rows = generateSkirmishMap(seed);
  const rng = new Rng(seed ^ 0x5eed);
  const heroes = skirmishHeroes(save, db);
  const level = teamLevel(save, heroes, db);
  const classes = skirmishClasses(save, db);
  const playerSpots = spawnTiles(rows, 0, PLAYER_MAX_X, rng);
  const enemySpots = spawnTiles(rows, ENEMY_MIN_X, SKIRMISH_WIDTH - 1, rng);
  const units: UnitPlacement[] = heroes.map((id, i) => ({ characterId: id, faction: 'player', ...pos(playerSpots[i]) }));
  const enemies = Math.max(2, heroes.length + SKIRMISH_EXTRA_ENEMIES);
  for (let i = 0; i < enemies; i++) {
    const classDef = db.classes[classes[rng.int(classes.length)]];
    const lv = Math.max(1, level - 1 + rng.int(3));
    units.push({
      classId: classDef.id, weaponId: weaponFor(classDef, lv, db)!.id, faction: 'enemy', level: lv, ai: 'aggressive',
      ...pos(enemySpots[i]),
    });
  }
  return {
    id: SKIRMISH_STAGE_ID,
    chapterId: save.chapterId,
    order: 0,
    name: skirmishFog(seed) ? 'Escaramuça na névoa (treino)' : 'Escaramuça (treino)',
    objective: { kind: 'rout', description: 'Derrote todos os inimigos (treino).' },
    map: { rows, legend: DEFAULT_LEGEND },
    units,
    preDialogue: [],
    postDialogue: [],
    events: [],
    timeOfDay: (['dawn', 'day', 'dusk'] as const)[seed % 3],
    ...(skirmishFog(seed) ? { fog: true } : {}),
  };
}

const pos = (p: { x: number; y: number }) => ({ x: p.x, y: p.y });

/**
 * Depois de vencer um treino: grava EXP, níveis, laços e achados como uma
 * vitória comum, mas sem avançar a fase. Os caídos sempre voltam.
 */
export function applySkirmish(save: SaveData, state: BattleState): SaveData {
  const after = applyVictory({ ...save, mode: 'casual' }, state);
  return { ...after, mode: save.mode, nextStageIndex: save.nextStageIndex };
}
