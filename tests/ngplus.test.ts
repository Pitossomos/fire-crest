import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import {
  buildStageUnits, canNewGamePlus, cycleOf, newCampaign, newCampaignAt, newGamePlus, premadeEntry,
} from '../src/core/campaign';
import { HARD_LEVELS } from '../src/core/difficulty';
import { EventEngine, activeEvents } from '../src/core/events';
import { NG_PLUS_GAP, enemyFloor } from '../src/core/ngplus';
import { scaledLevel } from '../src/core/roster';
import { canRestore, restoreBattle, snapshotBattle } from '../src/core/suspend';
import { DB } from '../src/data';
import { STAGE_1 } from '../src/data/chapter1/stage1';
import { STAGE_2 } from '../src/data/chapter1/stage2';
import { STAGE_4 } from '../src/data/chapter1/stage4';
import type { SaveData } from '../src/data/types';
import type { Unit } from '../src/core/unit';

/** Save no fim do arco: time do Cap. 5 pré-montado, com o capítulo 5 todo vencido. */
function arcDone(mode: 'classic' | 'casual' = 'classic'): SaveData {
  const c7 = newCampaignAt(mode, 'c7', DB);
  return {
    ...c7,
    nextStageIndex: DB.chapters.c7.stageIds.length,
    bonds: { 'aren|mira': { points: 9, rank: 2 } },
    seen: { classes: ['bandit'], characters: ['brom'] },
    records: { aren: { battles: 15, kills: 30, damageDealt: 400, damageTaken: 120, heals: 0, falls: 0, mvps: 6 } },
    convoy: { items: [{ itemId: 'vulnerary', uses: 3 }], weapons: ['iron_sword'], armors: [] },
    difficulty: 'hard',
  };
}

const players = (units: Unit[]) => units.filter((u) => u.faction === 'player');
const enemies = (units: Unit[]) => units.filter((u) => u.faction === 'enemy');

describe('Novo Jogo+', () => {
  it('só fica disponível no fim do arco', () => {
    expect(canNewGamePlus(newCampaign('classic'), DB)).toBe(false);
    expect(canNewGamePlus({ ...newCampaignAt('classic', 'c4', DB), nextStageIndex: 2 }, DB)).toBe(false);
    // O Cap. 3 não fecha mais o arco: depois dele vem o Cap. 4.
    expect(canNewGamePlus({ ...newCampaignAt('classic', 'c3', DB), nextStageIndex: DB.chapters.c3.stageIds.length }, DB)).toBe(false);
    // Nem o Cap. 4: depois dele vem o Cap. 5.
    expect(canNewGamePlus({ ...newCampaignAt('classic', 'c4', DB), nextStageIndex: DB.chapters.c4.stageIds.length }, DB)).toBe(false);
    // Nem o Cap. 5: depois dele vem o Cap. 6 (#47).
    expect(canNewGamePlus({ ...newCampaignAt('classic', 'c5', DB), nextStageIndex: DB.chapters.c5.stageIds.length }, DB)).toBe(false);
    // Nem o Cap. 6: depois dele vem o Cap. 7 (#49), que fecha o jogo.
    expect(canNewGamePlus({ ...newCampaignAt('classic', 'c6', DB), nextStageIndex: DB.chapters.c6.stageIds.length }, DB)).toBe(false);
    expect(canNewGamePlus(arcDone(), DB)).toBe(true);
  });

  it('volta ao Cap. 1 mantendo time, baú, laços, bestiário, estatísticas, modo e dificuldade', () => {
    const done = arcDone();
    const ng = newGamePlus(done, DB);
    expect(ng.chapterId).toBe(DB.chapterOrder[0]);
    expect(ng.nextStageIndex).toBe(0);
    // O time volta como está; quem saiu do time (o Corvin, ausente no Cap. 6) volta junto.
    expect(ng.roster).toEqual(done.roster.map(({ away: _, ...r }) => r));
    expect(ng.convoy).toEqual(done.convoy);
    expect(ng.bonds).toEqual(done.bonds);
    expect(ng.seen).toEqual(done.seen);
    expect(ng.records).toEqual(done.records);
    expect(ng.mode).toBe('classic');
    expect(ng.difficulty).toBe('hard');
  });

  it('conta as voltas: save sem `cycle` é a primeira', () => {
    expect(cycleOf(newCampaign('classic'))).toBe(0);
    const ng1 = newGamePlus(arcDone(), DB);
    expect(cycleOf(ng1)).toBe(1);
    const ng2 = newGamePlus({ ...ng1, chapterId: 'c5', nextStageIndex: DB.chapters.c5.stageIds.length }, DB);
    expect(cycleOf(ng2)).toBe(2);
  });

  it('no Clássico, os caídos continuam caídos', () => {
    const done = arcDone('classic');
    done.roster = done.roster.map((r) => (r.characterId === 'mira' ? { ...r, alive: false } : r));
    const ng = newGamePlus(done, DB);
    expect(ng.roster.find((r) => r.characterId === 'mira')!.alive).toBe(false);
    expect(buildStageUnits(STAGE_1, ng, DB).some((u) => u.characterId === 'mira')).toBe(false);
  });

  it('a Fase 1 escala só os heróis do roster que têm lugar nela, com os dados salvos', () => {
    const ng = newGamePlus(arcDone(), DB);
    const units = buildStageUnits(STAGE_1, ng, DB);
    const placed = STAGE_1.units.filter((p) => p.faction === 'player').map((p) => p.characterId);
    expect(players(units).map((u) => u.characterId).sort()).toEqual([...placed].sort());
    const aren = units.find((u) => u.characterId === 'aren')!;
    const entry = ng.roster.find((r) => r.characterId === 'aren')!;
    expect(aren.classDef.id).toBe(entry.classId);
    expect(aren.level).toBe(entry.level);
  });
});

describe('recrutas que já estão no time', () => {
  it('entram como heróis do jogador no lugar do NPC', () => {
    const ng = { ...newGamePlus(arcDone(), DB), nextStageIndex: 1 };
    const ilian = buildStageUnits(STAGE_2, ng, DB).find((u) => u.characterId === 'ilian')!;
    const spot = STAGE_2.units.find((p) => p.characterId === 'ilian')!;
    expect(ilian.faction).toBe('player');
    expect(ilian.position).toEqual({ x: spot.x, y: spot.y });
    expect(ilian.level).toBe(ng.roster.find((r) => r.characterId === 'ilian')!.level);
  });

  it('caídos no Clássico não aparecem nem como NPC', () => {
    const done = arcDone('classic');
    done.roster = done.roster.map((r) => (r.characterId === 'ilian' ? { ...r, alive: false } : r));
    const ng = { ...newGamePlus(done, DB), nextStageIndex: 1 };
    expect(buildStageUnits(STAGE_2, ng, DB).some((u) => u.characterId === 'ilian')).toBe(false);
  });

  it('a conversa de recrutamento some', () => {
    const roster = arcDone().roster;
    expect(activeEvents(STAGE_2.events, roster).some((e) => e.id === 'c1s2-ilian')).toBe(false);
    expect(activeEvents(STAGE_2.events, []).some((e) => e.id === 'c1s2-ilian')).toBe(true);
    const ng = { ...newGamePlus(arcDone(), DB), nextStageIndex: 1 };
    const state = new BattleState(STAGE_2, DB, { seed: 1, units: buildStageUnits(STAGE_2, ng, DB), roster: ng.roster });
    const engine = new EventEngine(state);
    const aren = state.units.find((u) => u.characterId === 'aren')!;
    const ilian = state.units.find((u) => u.characterId === 'ilian')!;
    aren.moveTo({ x: ilian.x, y: ilian.y + 1 });
    expect(engine.talkOptions(aren)).toEqual([]);
  });

  it('na primeira volta, nada muda', () => {
    const save = { ...newCampaign('classic'), roster: [premadeEntry('aren', 2, DB)], nextStageIndex: 1 };
    const ilian = buildStageUnits(STAGE_2, save, DB).find((u) => u.characterId === 'ilian')!;
    expect(ilian.faction).toBe('ally');
    expect(activeEvents(STAGE_2.events, save.roster)).toEqual(STAGE_2.events);
  });

  it('quem chega por evento volta com os dados do roster', () => {
    const ng = { ...newGamePlus(arcDone(), DB), nextStageIndex: 3 };
    const state = new BattleState(STAGE_4, DB, { seed: 1, units: buildStageUnits(STAGE_4, ng, DB), roster: ng.roster });
    const corvin = state.spawnUnit({ characterId: 'corvin', faction: 'player', x: 12, y: 2, joins: true });
    const entry = ng.roster.find((r) => r.characterId === 'corvin')!;
    expect(corvin.classDef.id).toBe(entry.classId);
    expect(corvin.level).toBe(entry.level);
  });

  it('quem caiu no Clássico não volta por evento', () => {
    const done = arcDone('classic');
    done.roster = done.roster.map((r) => (r.characterId === 'corvin' ? { ...r, alive: false } : r));
    const ng = { ...newGamePlus(done, DB), nextStageIndex: 3 };
    const state = new BattleState(STAGE_4, DB, { seed: 1, units: buildStageUnits(STAGE_4, ng, DB), roster: ng.roster });
    const engine = new EventEngine(state);
    const hero = state.unitsOf('player')[0];
    hero.moveTo({ x: 12, y: 3 });
    const fx = engine.tileReached(hero);
    expect(fx.flatMap((f) => f.spawned).some((u) => u.characterId === 'corvin')).toBe(false);
    expect(state.units.some((u) => u.characterId === 'corvin')).toBe(false);
  });
});

describe('escala dos inimigos no NG+', () => {
  it('sem NG+ não há piso', () => {
    const save = newCampaign('classic');
    expect(enemyFloor(players(buildStageUnits(STAGE_1, save, DB)), save)).toBe(0);
  });

  it('o piso é o nível efetivo médio do time escalado menos NG_PLUS_GAP', () => {
    const ng = newGamePlus({ ...arcDone(), difficulty: undefined }, DB);
    const team = players(buildStageUnits(STAGE_1, ng, DB));
    const avg = Math.round(team.reduce((a, u) => a + scaledLevel(u.level, u.classDef), 0) / team.length);
    expect(enemyFloor(team, ng)).toBe(avg - NG_PLUS_GAP);
  });

  it('cada inimigo sobe até o piso, nunca abaixo do nível da fase', () => {
    const ng = newGamePlus({ ...arcDone(), difficulty: undefined }, DB);
    const units = buildStageUnits(STAGE_1, ng, DB);
    const floor = enemyFloor(players(units), ng);
    expect(floor).toBeGreaterThan(5);
    for (const e of enemies(units)) expect(scaledLevel(e.level, e.classDef)).toBeGreaterThanOrEqual(floor);
    const normal = buildStageUnits(STAGE_1, newCampaign('classic'), DB);
    const generic = enemies(units).find((u) => !u.characterId)!;
    const base = normal.find((u) => u.id === generic.id)!;
    expect(generic.level).toBe(floor);
    expect(generic.maxHp).toBeGreaterThan(base.maxHp);
  });

  it('o Difícil soma por cima do piso', () => {
    const ng = newGamePlus(arcDone(), DB);
    const units = buildStageUnits(STAGE_1, ng, DB);
    const floor = enemyFloor(players(units), ng);
    const generic = enemies(units).find((u) => !u.characterId && !u.boss)!;
    expect(generic.level).toBe(floor + HARD_LEVELS);
  });

  it('reforços e batalhas suspensas usam o mesmo piso', () => {
    const ng = { ...newGamePlus({ ...arcDone(), difficulty: undefined }, DB), nextStageIndex: 3 };
    const units = buildStageUnits(STAGE_4, ng, DB);
    const floor = enemyFloor(players(units), ng);
    const state = new BattleState(STAGE_4, DB, { seed: 4, units, roster: ng.roster, enemyFloor: floor });
    const monk = { classId: 'dusk_monk', weaponId: 'sleep_psalm', faction: 'enemy' as const, x: 1, y: 2, level: 4, ai: 'aggressive' as const };
    expect(state.spawnUnit(monk).level).toBe(floor);
    const snap = snapshotBattle(state, new EventEngine(state), ng);
    expect(canRestore(snap, ng, DB)).toBe(true);
    const { state: restored } = restoreBattle(snap, ng, DB);
    expect(restored.enemyFloor).toBe(floor);
    expect(restored.spawnUnit(monk).level).toBe(floor);
  });
});

describe('consulta', () => {
  it('explica o Novo Jogo+ com a diferença de nível usada no código', async () => {
    const { termEntries } = await import('../src/core/codex');
    const term = termEntries(DB).find((t) => t.id === 'ngplus');
    expect(term?.lines.join(' ')).toContain(`menos ${NG_PLUS_GAP}`);
  });
});
