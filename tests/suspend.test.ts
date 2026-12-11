import { describe, expect, it } from 'vitest';
import { actionOrder, planAction } from '../src/core/ai';
import { BattleState } from '../src/core/battle-state';
import { buildStageUnits, currentStageId, newCampaign } from '../src/core/campaign';
import { EventEngine } from '../src/core/events';
import { samePoint } from '../src/core/grid';
import { canRestore, restoreBattle, snapshotBattle, suspendMatches } from '../src/core/suspend';
import { DB, lookup } from '../src/data';
import type { SaveData } from '../src/data/types';
import { SUSPEND_KEY, clearSuspend, loadSuspend, writeSuspend } from '../src/save/suspend';

/** Batalha da fase atual do save, com algumas fases jogadas pela IA dos dois lados. */
function battleAfter(save: SaveData, phases: number, seed = 7) {
  const stage = lookup(DB.stages, currentStageId(save, DB)!, 'Fase');
  const state = new BattleState(stage, DB, { seed, units: buildStageUnits(stage, save, DB), bonds: save.bonds });
  const events = new EventEngine(state);
  events.turnStart();
  for (let i = 0; i < phases; i++) {
    for (const u of actionOrder(state, state.unitsOf(state.phase))) {
      if (!u.canAct()) continue;
      const plan = planAction(state, u);
      if (!samePoint(plan.moveTo, u.position)) state.moveUnit(u, plan.moveTo);
      if (plan.target) state.attack(u, plan.target);
      state.wait(u);
    }
    state.endPhase();
    events.turnStart();
  }
  return { state, events };
}

const memory = () => {
  const store = new Map<string, string>();
  return { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
};

describe('suspender batalha', () => {
  const save = newCampaign('casual');

  it('ida e volta: o estado restaurado gera o mesmo snapshot', () => {
    const { state, events } = battleAfter(save, 4);
    const snap = snapshotBattle(state, events, save);
    expect(snap.turn).toBe(state.turn);
    const back = restoreBattle(snap, save, DB);
    expect(snapshotBattle(back.state, back.events, save)).toEqual(snap);
    // Sobrevive à serialização em JSON (é assim que vai para o armazenamento).
    expect(JSON.parse(JSON.stringify(snap))).toEqual(snap);
    for (const u of state.units) {
      const r = back.state.units.find((x) => x.id === u.id)!;
      expect({ hp: r.hp, x: r.x, y: r.y, level: r.level, exp: r.exp, faction: r.faction, acted: r.hasActed })
        .toEqual({ hp: u.hp, x: u.x, y: u.y, level: u.level, exp: u.exp, faction: u.faction, acted: u.hasActed });
      expect(r.weapon.id).toBe(u.weapon.id);
      expect(r.items.map((i) => [i.def.id, i.uses])).toEqual(u.items.map((i) => [i.def.id, i.uses]));
    }
  });

  it('o RNG continua a mesma sequência', () => {
    const { state, events } = battleAfter(save, 2);
    const back = restoreBattle(snapshotBattle(state, events, save), save, DB);
    const a = Array.from({ length: 5 }, () => state.rng.next());
    const b = Array.from({ length: 5 }, () => back.state.rng.next());
    expect(b).toEqual(a);
  });

  it('eventos disparados não disparam de novo', () => {
    const { state, events } = battleAfter(save, 0);
    const fired = state.stage.events.filter((e) => events.hasFired(e.id)).map((e) => e.id);
    expect(fired.length).toBeGreaterThan(0); // dica de tutorial do turno 1
    const back = restoreBattle(snapshotBattle(state, events, save), save, DB);
    for (const id of fired) expect(back.events.hasFired(id)).toBe(true);
    expect(back.events.turnStart()).toEqual([]);
  });

  it('snapshot de outra fase ou de outro save é ignorado', () => {
    const { state, events } = battleAfter(save, 1);
    const snap = snapshotBattle(state, events, save);
    expect(suspendMatches(snap, save, DB)).toBe(true);
    expect(suspendMatches(snap, { ...save, nextStageIndex: 1 }, DB)).toBe(false);
    expect(suspendMatches(snap, { ...save, mode: 'classic' }, DB)).toBe(false);
    expect(suspendMatches({ ...snap, stageId: 'c1s2' }, save, DB)).toBe(false);
  });

  it('snapshot que não cabe mais na fase (após atualização do jogo) não pode ser restaurado', () => {
    const { state, events } = battleAfter(save, 1);
    const snap = snapshotBattle(state, events, save);
    expect(canRestore(snap, save, DB)).toBe(true);
    const renamed = { ...snap, units: snap.units.map((u, i) => (i === 0 ? { ...u, weaponId: 'arma_que_nao_existe' } : u)) };
    expect(canRestore(renamed, save, DB)).toBe(false);
    const outside = { ...snap, units: snap.units.map((u, i) => (i === 0 ? { ...u, x: 99 } : u)) };
    expect(canRestore(outside, save, DB)).toBe(false);
    expect(canRestore({ ...snap, stageId: 'c1s2' }, save, DB)).toBe(false);
  });

  it('armazenamento: grava, lê, apaga; lixo e versão errada viram "nada suspenso"', () => {
    const kv = memory();
    const { state, events } = battleAfter(save, 1);
    const snap = snapshotBattle(state, events, save);
    expect(loadSuspend(kv)).toBeUndefined();
    writeSuspend(snap, kv);
    expect(loadSuspend(kv)).toEqual(snap);
    clearSuspend(kv);
    expect(loadSuspend(kv)).toBeUndefined();
    kv.setItem(SUSPEND_KEY, '{quebrado');
    expect(loadSuspend(kv)).toBeUndefined();
    kv.setItem(SUSPEND_KEY, JSON.stringify({ ...snap, version: 99 }));
    expect(loadSuspend(kv)).toBeUndefined();
    const broken = { getItem: () => { throw new Error('x'); }, setItem: () => { throw new Error('x'); }, removeItem: () => { throw new Error('x'); } };
    expect(loadSuspend(broken)).toBeUndefined();
    expect(() => writeSuspend(snap, broken)).not.toThrow();
    expect(() => clearSuspend(broken)).not.toThrow();
  });
});
