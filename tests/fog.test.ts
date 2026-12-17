import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { dangerZone } from '../src/core/danger';
import { COMBAT_REVEAL, DEFAULT_VISION, hiddenUnits, isHidden, visibleTiles, visionOf } from '../src/core/fog';
import { pointKey } from '../src/core/grid';
import { planAction } from '../src/core/ai';
import { generateSkirmish, skirmishFog } from '../src/core/skirmish';
import { buildStageUnits, newCampaign } from '../src/core/campaign';
import { EventEngine } from '../src/core/events';
import { restoreBattle, snapshotBattle } from '../src/core/suspend';
import { DB } from '../src/data';
import { DEFAULT_LEGEND, TERRAIN } from '../src/data/terrain';
import { GLOSSARY } from '../src/data/glossary';
import type { StageDef, UnitPlacement } from '../src/data/types';
import { makeStage } from './helpers';
import { simulate } from './simulate';

const ROW = '...............';
const open = (h = 9) => Array.from({ length: h }, () => ROW);
const fogStage = (rows: string[], units: UnitPlacement[]): StageDef => ({ ...makeStage(rows, units), fog: true });
const state = (rows: string[], units: UnitPlacement[], fog = true) =>
  new BattleState(fog ? fogStage(rows, units) : makeStage(rows, units), DB, { seed: 1 });
const sees = (vis: Set<string> | undefined, x: number, y: number) => vis?.has(pointKey({ x, y })) ?? true;
const aren: UnitPlacement = { characterId: 'aren', faction: 'player', x: 0, y: 4 };
const bandit = (x: number, y: number, ai: UnitPlacement['ai'] = 'aggressive'): UnitPlacement =>
  ({ classId: 'bandit', weaponId: 'iron_axe', faction: 'enemy', x, y, level: 1, ai });

describe('Névoa do Cinzento: visão', () => {
  it('fase sem névoa: tudo visível', () => {
    const s = state(open(), [aren, bandit(14, 0)], false);
    expect(visibleTiles(s)).toBeUndefined();
    expect(hiddenUnits(s)).toEqual([]);
  });

  it('cada herói ilumina o raio de visão (3 por padrão, distância em casas)', () => {
    const s = state(open(), [aren]);
    const vis = visibleTiles(s)!;
    expect(visionOf(s.units[0])).toBe(DEFAULT_VISION);
    expect(sees(vis, 3, 4)).toBe(true);
    expect(sees(vis, 2, 3)).toBe(true);
    expect(sees(vis, 4, 4)).toBe(false);
    expect(sees(vis, 2, 2)).toBe(false);
  });

  it('arqueiros e batedores enxergam mais longe (também promovidos)', () => {
    for (const id of ['archer', 'scout', 'sniper', 'shadowblade']) expect(DB.classes[id].vision, id).toBe(DEFAULT_VISION + 1);
    const s = state(open(), [aren, { characterId: 'wren', faction: 'player', x: 0, y: 0 }]);
    const wren = s.units[1];
    expect(visionOf(wren)).toBe(DEFAULT_VISION + 1);
    const vis = visibleTiles(s)!;
    expect(sees(vis, 4, 0)).toBe(true);
    expect(sees(vis, 5, 0)).toBe(false);
  });

  it('aliados NPC também iluminam; inimigos não', () => {
    const s = state(open(), [aren, { classId: 'lancer', weaponId: 'iron_lance', faction: 'ally', x: 10, y: 4, level: 1 }, bandit(14, 0)]);
    const vis = visibleTiles(s)!;
    expect(sees(vis, 12, 4)).toBe(true);
    expect(sees(vis, 14, 1)).toBe(false);
  });

  it('o Braseiro ilumina em volta dele', () => {
    expect(TERRAIN.brazier.light).toBeGreaterThan(0);
    expect(DEFAULT_LEGEND['*']).toBe('brazier');
    const rows = open();
    rows[4] = '...........*...';
    const s = state(rows, [aren, bandit(13, 4)]);
    const vis = visibleTiles(s)!;
    expect(sees(vis, 11, 4)).toBe(true);
    expect(sees(vis, 11 + TERRAIN.brazier.light!, 4)).toBe(true);
    expect(sees(vis, 11, 4 + TERRAIN.brazier.light! + 1)).toBe(false);
    expect(isHidden(s.units[1], vis)).toBe(false);
  });

  it('um Farol aceso ilumina mais que o braseiro', () => {
    expect(DEFAULT_LEGEND['L']).toBe('beacon');
    expect(TERRAIN.beacon.light!).toBeGreaterThan(TERRAIN.brazier.light!);
    const rows = open();
    rows[4] = '........L......';
    const vis = visibleTiles(state(rows, [aren]))!;
    expect(sees(vis, 8 + TERRAIN.beacon.light!, 4)).toBe(true);
    expect(sees(vis, 8, 4 - TERRAIN.beacon.light! + 1)).toBe(true);
  });

  it('quem lutou fica revelado (raio de 1) até o fim da próxima fase do jogador', () => {
    // Arqueiro inimigo a 2 casas de uma lanceira, fora da visão do Aren.
    const s = state(open(), [
      { ...aren, x: 0, y: 0 },
      { characterId: 'sorrel', faction: 'player', x: 0, y: 8 },
      { classId: 'archer', weaponId: 'iron_bow', faction: 'enemy', x: 5, y: 8, level: 1, ai: 'stationary' },
    ]);
    const archer = s.units[2];
    expect(isHidden(archer, visibleTiles(s))).toBe(true);
    s.endPhase(); // fase inimiga
    archer.moveTo({ x: 2, y: 8 });
    s.attack(archer, s.units[1]);
    archer.moveTo({ x: 5, y: 8 }); // (só para o teste: longe da visão normal)
    const vis = visibleTiles(s)!;
    expect(isHidden(archer, vis)).toBe(false);
    expect(sees(vis, 5 + COMBAT_REVEAL, 8)).toBe(true);
    s.endPhase(); // volta ao jogador: continua revelado
    expect(isHidden(archer, visibleTiles(s))).toBe(false);
    s.endPhase(); // fim da fase do jogador: a névoa volta
    expect(isHidden(archer, visibleTiles(s))).toBe(true);
  });

  it('quem está revelado continua revelado ao suspender e continuar a batalha', () => {
    const save = newCampaign('casual');
    const stage = DB.stages.c1s1;
    const s = new BattleState(stage, DB, { seed: 3, units: buildStageUnits(stage, save, DB) });
    const foe = s.unitsOf('enemy')[0];
    s.revealed.add(foe.id);
    const back = restoreBattle(snapshotBattle(s, new EventEngine(s), save), save, DB);
    expect([...back.state.revealed]).toEqual([foe.id]);
  });

  it('só inimigos ficam escondidos', () => {
    const s = state(open(), [aren, bandit(14, 0), { classId: 'lancer', weaponId: 'iron_lance', faction: 'ally', x: 14, y: 8, level: 1 }]);
    const hidden = hiddenUnits(s);
    expect(hidden.map((u) => u.faction)).toEqual(['enemy']);
  });
});

describe('Névoa do Cinzento: zona de perigo e IA', () => {
  it('a zona de perigo pode mostrar só os inimigos visíveis', () => {
    const s = state(open(), [aren, bandit(3, 4), bandit(14, 0)]);
    const vis = visibleTiles(s)!;
    const all = dangerZone(s);
    const seen = dangerZone(s, 'enemy', (u) => !isHidden(u, vis));
    expect(seen.size).toBeGreaterThan(0);
    expect(seen.size).toBeLessThan(all.size);
    expect(seen.has(pointKey({ x: 14, y: 1 }))).toBe(false);
    expect(all.has(pointKey({ x: 14, y: 1 }))).toBe(true);
  });

  it('a IA inimiga continua vendo tudo', () => {
    const s = state(open(), [aren, bandit(14, 4)]);
    s.endPhase();
    const plan = planAction(s, s.units[1]);
    expect(plan.moveTo.x).toBeLessThan(14);
  });

  it('o planejamento pode ignorar alvos escondidos (jogador)', () => {
    const s = state(open(), [{ ...aren, x: 7, y: 4 }, bandit(12, 4, 'stationary')]);
    const vis = visibleTiles(s)!;
    expect(planAction(s, s.units[0]).target).toBeDefined();
    expect(planAction(s, s.units[0], (u) => !isHidden(u, vis)).target).toBeUndefined();
  });

  it('o simulador vence um mapa pequeno com névoa', () => {
    const units: UnitPlacement[] = [
      { characterId: 'aren', faction: 'player', x: 0, y: 4 },
      { characterId: 'sorrel', faction: 'player', x: 0, y: 3 },
      { characterId: 'kaira', faction: 'player', x: 1, y: 4 },
      { characterId: 'lys', faction: 'player', x: 0, y: 5 },
      bandit(13, 2, 'guard'), bandit(14, 6, 'guard'), bandit(12, 4, 'stationary'),
    ];
    const rows = open();
    rows[4] = '.......*.......';
    let wins = 0;
    for (const seed of [1, 2, 3, 4]) {
      const s = new BattleState(fogStage(rows, units), DB, { seed });
      if (simulate(s, 30).result === 'victory') wins++;
    }
    expect(wins).toBeGreaterThanOrEqual(3);
  });
});

describe('Névoa do Cinzento: escaramuça e glossário', () => {
  it('algumas escaramuças têm névoa e braseiros, sempre as mesmas pela semente', () => {
    const save = newCampaign('casual');
    const seeds = Array.from({ length: 30 }, (_, i) => i + 1);
    const foggy = seeds.filter((s) => skirmishFog(s));
    expect(foggy.length).toBeGreaterThan(0);
    expect(foggy.length).toBeLessThan(seeds.length);
    for (const seed of seeds) {
      const st = generateSkirmish(seed, save, DB);
      expect(st.fog === true, `semente ${seed}`).toBe(skirmishFog(seed));
      const braziers = st.map.rows.join('').split('').filter((c) => c === '*').length;
      expect(braziers > 0, `semente ${seed}`).toBe(skirmishFog(seed));
    }
  });

  it('o glossário explica a névoa e a visão', () => {
    const term = GLOSSARY.find((t) => t.id === 'fog');
    expect(term?.text).toContain(String(DEFAULT_VISION));
    expect(term?.text).toContain(String(DEFAULT_VISION + 1));
    expect(GLOSSARY.find((t) => t.id === 'terrain-brazier')?.text).toMatch(/ilumina/i);
  });
});
