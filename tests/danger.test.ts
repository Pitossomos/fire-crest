import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { dangerZone, threatAt } from '../src/core/danger';
import { strikeStats } from '../src/core/combat';
import { pointKey } from '../src/core/grid';
import { DB } from '../src/data';
import type { UnitPlacement } from '../src/data/types';
import { makeStage } from './helpers';

const ROW = '...............';
const open = (h = 7) => Array.from({ length: h }, () => ROW);
const hero: UnitPlacement = { characterId: 'aren', faction: 'player', x: 0, y: 0 };
const state = (rows: string[], units: UnitPlacement[]) => new BattleState(makeStage(rows, [hero, ...units]), DB, { seed: 1 });
const has = (zone: Set<string>, x: number, y: number) => zone.has(pointKey({ x, y }));

describe('zona de perigo', () => {
  it('arqueiro parado: só o anel de alcance 2 a partir de onde está', () => {
    const s = state(open(), [{ classId: 'archer', weaponId: 'iron_bow', faction: 'enemy', x: 7, y: 3, level: 1, ai: 'stationary' }]);
    const zone = dangerZone(s);
    expect(has(zone, 9, 3)).toBe(true);
    expect(has(zone, 8, 4)).toBe(true);
    expect(has(zone, 8, 3)).toBe(false); // alcance mínimo 2
    expect(has(zone, 7, 3)).toBe(false);
    expect(has(zone, 10, 3)).toBe(false);
    expect(zone.size).toBe(8);
  });

  it('inimigo que anda: movimento + alcance da arma', () => {
    const s = state(open(), [{ classId: 'bandit', weaponId: 'iron_axe', faction: 'enemy', x: 7, y: 3, level: 1, ai: 'aggressive' }]);
    const zone = dangerZone(s);
    const move = DB.classes.bandit.move;
    expect(has(zone, 7 + move + 1, 3)).toBe(true); // anda `move` e ataca o vizinho
    expect(has(zone, 7 + move + 2, 3)).toBe(false);
    expect(has(zone, 7, 3)).toBe(true);
  });

  it('paredes bloqueiam o caminho', () => {
    const rows = [
      '.......#.......',
      '.......#.......',
      '.......#.......',
      '.......#.......',
      '.......#.......',
    ];
    const s = state(rows, [{ classId: 'bandit', weaponId: 'iron_axe', faction: 'enemy', x: 10, y: 2, level: 1, ai: 'aggressive' }]);
    const zone = dangerZone(s);
    expect(has(zone, 8, 2)).toBe(true);
    for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) expect(has(zone, x, y), `${x},${y}`).toBe(false);
  });

  it('ignora mortos, quem só cura e a facção do jogador', () => {
    const s = state(open(), [
      { classId: 'bandit', weaponId: 'iron_axe', faction: 'enemy', x: 12, y: 5, level: 1, ai: 'aggressive' },
      { classId: 'cleric', weaponId: 'heal_staff', faction: 'enemy', x: 3, y: 3, level: 1, ai: 'aggressive' },
    ]);
    s.units[1].hp = 0;
    expect(dangerZone(s).size).toBe(0);
    // O alcance dos heróis aparece pedindo a facção do jogador.
    expect(has(dangerZone(s, 'player'), 1, 0)).toBe(true);
  });
});

describe('ameaça num tile', () => {
  const foes: UnitPlacement[] = [
    { classId: 'bandit', weaponId: 'iron_axe', faction: 'enemy', x: 6, y: 3, level: 1, ai: 'aggressive' },
    { classId: 'archer', weaponId: 'iron_bow', faction: 'enemy', x: 14, y: 6, level: 1, ai: 'stationary' },
  ];

  it('soma o dano de quem alcança o tile e ignora quem não alcança', () => {
    const s = state(open(), foes);
    const [aren, bandit] = s.units;
    const at = { x: 3, y: 3 };
    const hit = strikeStats(bandit, aren, s.map.terrainAt(at)).damage;
    const doubles = bandit.stats.spd >= aren.stats.spd + 4 ? 2 : 1;
    expect(threatAt(s, aren, at)).toBe(hit * doubles);
    expect(threatAt(s, aren, { x: 0, y: 0 })).toBe(0); // fora do alcance do bandido e do arqueiro
  });

  it('pode ignorar inimigos (ex.: o alvo que vai morrer no ataque)', () => {
    const s = state(open(), foes);
    expect(threatAt(s, s.units[0], { x: 3, y: 3 }, [s.units[1]])).toBe(0);
  });

  it('arqueiro parado ameaça só o anel de alcance', () => {
    const s = state(open(), foes);
    expect(threatAt(s, s.units[0], { x: 12, y: 6 })).toBeGreaterThan(0);
    expect(threatAt(s, s.units[0], { x: 11, y: 6 })).toBe(threatAt(s, s.units[0], { x: 11, y: 6 }, [s.units[2]]));
  });

  it('modo esperado pondera pela chance de acerto', () => {
    const s = state(open(), foes);
    const [aren, bandit] = s.units;
    const at = { x: 3, y: 3 };
    const st = strikeStats(bandit, aren, s.map.terrainAt(at));
    const doubles = bandit.stats.spd >= aren.stats.spd + 4 ? 2 : 1;
    expect(threatAt(s, aren, at, [], 'expected')).toBeCloseTo((st.damage * doubles * Math.min(100, Math.max(0, st.hit))) / 100);
  });
});
