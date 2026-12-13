import { expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { pointKey } from '../src/core/grid';
import { distanceField } from '../src/core/pathfinding';
import { DB } from '../src/data';
import { NARRATOR_ID } from '../src/data/characters';
import type { StageDef } from '../src/data/types';

/** Validador das fases: registra os testes de sanidade de uma fase (usado também pelas escaramuças). */
export function checkStage(stage: StageDef): void {
  const state = new BattleState(stage, DB, { seed: 1 });

  it('mapa entre 15×10 e 30×20, Cap. 1 sem rolagem; unidades em tiles distintos e transponíveis', () => {
    expect(state.map.width).toBeGreaterThanOrEqual(15);
    expect(state.map.height).toBeGreaterThanOrEqual(10);
    expect(state.map.width).toBeLessThanOrEqual(30);
    expect(state.map.height).toBeLessThanOrEqual(20);
    if (stage.chapterId === 'c1') expect([state.map.width, state.map.height]).toEqual([15, 10]);
    const keys = state.units.map((u) => pointKey(u.position));
    expect(new Set(keys).size).toBe(keys.length);
    for (const u of state.units) expect(state.map.moveCost(u.position), `${u.name} em tile intransponível`).not.toBeNull();
  });

  it('tem exatamente um lorde do jogador e todos os heróis iniciais conectados ao lorde', () => {
    const lords = state.units.filter((u) => u.faction === 'player' && u.isLord);
    expect(lords).toHaveLength(1);
    const field = distanceField(state.map, [lords[0].position]);
    for (const u of state.unitsOf('player')) expect(field.has(pointKey(u.position)), u.name).toBe(true);
  });

  it('o objetivo é alcançável pelo lorde', () => {
    const lord = state.units.find((u) => u.isLord)!;
    const o = stage.objective;
    if (o.kind === 'seize') {
      expect(state.map.moveCost({ x: o.x!, y: o.y! })).not.toBeNull();
      expect(distanceField(state.map, [{ x: o.x!, y: o.y! }]).has(pointKey(lord.position))).toBe(true);
    }
    if (o.kind === 'boss') {
      const boss = state.units.find((u) => u.characterId === o.targetId);
      expect(boss?.boss, 'chefe marcado com boss: true').toBe(true);
      expect(distanceField(state.map, [boss!.position]).has(pointKey(lord.position))).toBe(true);
    }
    if (o.kind === 'survive') expect(o.turns).toBeGreaterThan(0);
  });

  it('eventos e falas referenciam personagens existentes', () => {
    const lines = [...stage.preDialogue, ...stage.postDialogue, ...stage.events.flatMap((e) => e.dialogue)];
    for (const l of lines) expect(l.speakerId === NARRATOR_ID || l.speakerId in DB.characters, l.speakerId).toBe(true);
    const ids = stage.events.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    const inStage = new Set(stage.units.map((u) => u.characterId).filter(Boolean));
    for (const e of stage.events) {
      for (const p of e.spawns) {
        expect(state.map.inBounds({ x: p.x, y: p.y }), `${e.id}: spawn fora do mapa`).toBe(true);
        if (p.characterId) inStage.add(p.characterId);
      }
    }
    for (const e of stage.events) {
      if (e.unitId) expect(inStage.has(e.unitId), `${e.id}: ${e.unitId}`).toBe(true);
      if (e.otherUnitId) expect(inStage.has(e.otherUnitId), `${e.id}: ${e.otherUnitId}`).toBe(true);
      if (e.recruitId) expect(inStage.has(e.recruitId), `${e.id}: ${e.recruitId}`).toBe(true);
      if (e.on === 'tileReached') expect(state.map.moveCost({ x: e.x!, y: e.y! })).not.toBeNull();
    }
    for (const id of stage.recruitOnClear ?? []) expect(inStage.has(id)).toBe(true);
  });
}

