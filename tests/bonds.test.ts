import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import {
  BOND_BONUS, BOND_THRESHOLDS, BondTracker, bondKey, pendingTalks, supportLog, unlockedRank, viewTalk,
} from '../src/core/bonds';
import { codexEntries } from '../src/core/codex';
import { campSegment, campTalk, campaignPath, journeyLeg } from '../src/core/camp';
import { applyVictory, newCampaign } from '../src/core/campaign';
import { forecast } from '../src/core/combat';
import { DB } from '../src/data';
import type { CampSegment, SaveData } from '../src/data/types';
import { loadSave, writeSave } from '../src/save/save';
import { makeStage } from './helpers';

const HEROES = Object.values(DB.characters).filter((c) => !c.villain && c.id !== 'narrator').map((c) => c.id);

function saveWith(ids: string[], bonds: SaveData['bonds'] = {}): SaveData {
  const roster = ids.map((characterId) => ({
    characterId, level: 1, exp: 0, stats: DB.characters[characterId].stats, weaponId: DB.characters[characterId].weaponId, items: [], alive: true,
  }));
  return { ...newCampaign('classic'), roster, bonds };
}

describe('dados de laços, acampamento e jornada', () => {
  it('pares de laço ligam heróis existentes, com três conversas', () => {
    const keys = new Set<string>();
    for (const b of DB.bonds) {
      expect(HEROES, b.a).toContain(b.a);
      expect(HEROES, b.b).toContain(b.b);
      expect(b.talks).toHaveLength(3);
      const key = bondKey(b.a, b.b);
      expect(keys.has(key), key).toBe(false);
      keys.add(key);
      for (const talk of b.talks) {
        expect(talk.length).toBeGreaterThanOrEqual(3);
        for (const line of talk) expect([b.a, b.b]).toContain(line.speakerId);
      }
    }
  });

  it('todo herói tem conversa de acampamento em todos os trechos', () => {
    for (const id of HEROES) {
      for (const seg of ['c1a', 'c1b', 'c2a', 'c2b', 'c3a', 'c3b', 'c4a', 'c4b', 'c5a', 'c5b', 'c6a', 'c6b', 'c7a', 'c7b'] as CampSegment[]) {
        const talk = campTalk(DB, id, seg);
        expect(talk, `${id}/${seg}`).toBeDefined();
        expect(talk!.lines.length).toBeGreaterThan(0);
      }
    }
  });

  it('toda fase tem um ponto no mapa da jornada', () => {
    const path = campaignPath(DB);
    for (const id of path) expect(DB.stages[id], id).toBeDefined();
    for (const id of Object.keys(DB.stages)) {
      const node = DB.journey.find((n) => n.stageId === id);
      expect(node, id).toBeDefined();
      expect(node!.x).toBeGreaterThan(0);
      expect(node!.x).toBeLessThan(1);
      expect(node!.y).toBeGreaterThan(0);
      expect(node!.y).toBeLessThan(1);
    }
  });
});

describe('trecho da campanha e jornada', () => {
  it('começo e fim de cada capítulo', () => {
    const s = newCampaign('casual');
    expect(campSegment(s, DB)).toBe('c1a');
    expect(campSegment({ ...s, nextStageIndex: 2 }, DB)).toBe('c1a');
    expect(campSegment({ ...s, nextStageIndex: 3 }, DB)).toBe('c1b');
    expect(campSegment({ ...s, nextStageIndex: 5 }, DB)).toBe('c1b');
    expect(campSegment({ ...s, chapterId: 'c2', nextStageIndex: 0 }, DB)).toBe('c2a');
    expect(campSegment({ ...s, chapterId: 'c2', nextStageIndex: 4 }, DB)).toBe('c2b');
    expect(campSegment({ ...s, chapterId: 'c3', nextStageIndex: 0 }, DB)).toBe('c3a');
    expect(campSegment({ ...s, chapterId: 'c3', nextStageIndex: 3 }, DB)).toBe('c3b');
  });

  it('caminho percorrido até a próxima fase', () => {
    const s = newCampaign('casual');
    const first = journeyLeg(s, DB);
    expect(first.visited).toHaveLength(0);
    expect(first.from).toBeUndefined();
    expect(first.to?.stageId).toBe('c1s1');
    const c2 = journeyLeg({ ...s, chapterId: 'c2', nextStageIndex: 1 }, DB);
    expect(c2.visited.map((n) => n.stageId)).toEqual(['c1s1', 'c1s2', 'c1s3', 'c1s4', 'c1s5', 'c2s1']);
    expect(c2.from?.stageId).toBe('c2s1');
    expect(c2.to?.stageId).toBe('c2s2');
    const c3 = journeyLeg({ ...s, chapterId: 'c3', nextStageIndex: 0 }, DB);
    expect(c3.from?.stageId).toBe('c2s5');
    expect(c3.to?.stageId).toBe('c3s1');
    expect(c3.to!.x).toBeLessThan(c3.from!.x); // a Capital fica a oeste
    // Fim do Cap. 3: a viagem segue para a costa de Salgema.
    const afterC3 = journeyLeg({ ...s, chapterId: 'c3', nextStageIndex: DB.chapters.c3.stageIds.length }, DB);
    expect(afterC3.to?.stageId).toBe('c4s1');
    // Fim do Cap. 4: a viagem sobe às Montanhas do Norte.
    const afterC4 = journeyLeg({ ...s, chapterId: 'c4', nextStageIndex: DB.chapters.c4.stageIds.length }, DB);
    expect(afterC4.to?.stageId).toBe('c5s1');
    // Fim do Cap. 5: a viagem desce ao Vale Cinzento.
    const afterC5 = journeyLeg({ ...s, chapterId: 'c5', nextStageIndex: DB.chapters.c5.stageIds.length }, DB);
    expect(afterC5.to?.stageId).toBe('c6s1');
    // Fim do Cap. 6: a viagem atravessa a planície de cinzas.
    const afterC6 = journeyLeg({ ...s, chapterId: 'c6', nextStageIndex: DB.chapters.c6.stageIds.length }, DB);
    expect(afterC6.to?.stageId).toBe('c7s1');
    const end = journeyLeg({ ...s, chapterId: 'c7', nextStageIndex: DB.chapters.c7.stageIds.length }, DB);
    expect(end.to).toBeUndefined();
    expect(end.visited).toHaveLength(campaignPath(DB).length);
  });
});

describe('laços entre heróis', () => {
  it('níveis abrem com 8, 20 e 36 pontos', () => {
    expect(BOND_THRESHOLDS).toEqual([8, 20, 36]);
    expect(unlockedRank(7)).toBe(0);
    expect(unlockedRank(8)).toBe(1);
    expect(unlockedRank(20)).toBe(2);
    expect(unlockedRank(99)).toBe(3);
  });

  it('o rastreador avisa quando uma conversa é liberada e soma ao save', () => {
    const t = new BondTracker(DB, { 'aren+mira': { points: 6, rank: 0 } });
    expect(t.add('aren', 'mira')).toBeUndefined();
    expect(t.add('mira', 'aren')).toBe('aren+mira');
    expect(t.add('aren', 'mira')).toBeUndefined();
    expect(t.add('aren', 'sorrel')).toBeUndefined(); // sem laço definido
    expect(t.merged()['aren+mira']).toEqual({ points: 9, rank: 0 });
  });

  it('conversas pendentes e vistas sobem o nível', () => {
    let save = saveWith(['aren', 'mira', 'hadric'], { 'aren+mira': { points: 21, rank: 0 }, 'aren+hadric': { points: 3, rank: 0 } });
    expect(pendingTalks(save, DB).map((p) => [bondKey(p.bond.a, p.bond.b), p.rank])).toEqual([['aren+mira', 0]]);
    const bond = pendingTalks(save, DB)[0].bond;
    save = viewTalk(save, bond);
    expect(save.bonds!['aren+mira'].rank).toBe(1);
    expect(pendingTalks(save, DB)).toHaveLength(1);
    save = viewTalk(save, bond);
    expect(pendingTalks(save, DB)).toHaveLength(0);
    expect(() => viewTalk(save, bond)).toThrow();
    // Herói morto (Clássico): a conversa não aparece.
    const dead = saveWith(['aren', 'mira'], { 'aren+mira': { points: 9, rank: 0 } });
    dead.roster[1].alive = false;
    expect(pendingTalks(dead, DB)).toHaveLength(0);
  });

  it('parceiros lado a lado ganham pontos no fim da fase e em combate', () => {
    const s = new BattleState(makeStage(['.....', '.....'], [
      { characterId: 'aren', faction: 'player', x: 0, y: 0 },
      { characterId: 'mira', faction: 'player', x: 1, y: 0 },
      { characterId: 'kaira', faction: 'player', x: 4, y: 0 },
      { classId: 'bandit', weaponId: 'iron_axe', faction: 'enemy', x: 0, y: 1, level: 1 },
    ]), DB, { seed: 1 });
    s.endPhase();
    expect(s.bonds.points('aren+mira')).toBe(1);
    expect(s.bonds.points('aren+kaira')).toBe(0);
    while (s.phase !== 'player') s.endPhase();
    const aren = s.units[0];
    s.attack(aren, s.units[3]);
    expect(s.bonds.points('aren+mira')).toBeGreaterThanOrEqual(2);
  });

  it('o bônus do laço visto entra na previsão quando o par está lado a lado', () => {
    const units = [
      { characterId: 'aren', faction: 'player' as const, x: 0, y: 0 },
      { characterId: 'mira', faction: 'player' as const, x: 0, y: 1 },
      { classId: 'bandit', weaponId: 'iron_axe', faction: 'enemy' as const, x: 1, y: 0, level: 1 },
    ];
    const plain = new BattleState(makeStage(['...', '...'], units), DB, { seed: 1 });
    const bonded = new BattleState(makeStage(['...', '...'], units), DB, { seed: 1, bonds: { 'aren+mira': { points: 40, rank: 3 } } });
    const f0 = forecast(plain.map, plain.units[0], plain.units[2], undefined, plain.support);
    const f1 = forecast(bonded.map, bonded.units[0], bonded.units[2], undefined, bonded.support);
    expect(f1.attackerBonus).toEqual(BOND_BONUS[3]);
    expect(f1.attackerStats.hit).toBe(Math.min(100, f0.attackerStats.hit + 10));
    expect(f1.attackerStats.crit).toBe(f0.attackerStats.crit + 5);
    expect(f1.defenderStats.hit).toBe(Math.max(0, f0.defenderStats.hit - 10));
    // Pontos sem a conversa vista não dão bônus.
    const unseen = new BattleState(makeStage(['...', '...'], units), DB, { seed: 1, bonds: { 'aren+mira': { points: 40, rank: 0 } } });
    expect(forecast(unseen.map, unseen.units[0], unseen.units[2], undefined, unseen.support).attackerBonus.hit).toBe(0);
    // Longe do parceiro: sem bônus.
    bonded.units[1].moveTo({ x: 2, y: 1 });
    expect(forecast(bonded.map, bonded.units[0], bonded.units[2], undefined, bonded.support).attackerBonus.hit).toBe(0);
  });

  it('a vitória grava os pontos ganhos; saves sem laços continuam carregando', () => {
    const save = saveWith(['aren', 'mira']);
    const stage = makeStage(['...', '...'], [
      { characterId: 'aren', faction: 'player', x: 0, y: 0 },
      { characterId: 'mira', faction: 'player', x: 1, y: 0 },
    ]);
    const state = new BattleState(stage, DB, { seed: 1, bonds: save.bonds });
    state.endPhase();
    const after = applyVictory(save, state);
    expect(after.bonds!['aren+mira'].points).toBe(1);

    const store = new Map<string, string>();
    const kv = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
    const { bonds: _none, ...old } = save;
    writeSave(old as SaveData, kv);
    const loaded = loadSave(kv)!;
    expect(loaded).toBeDefined();
    expect(pendingTalks(loaded, DB)).toEqual([]);
  });
});

describe('registro de apoios', () => {
  const withBonds = (bonds: SaveData['bonds']): SaveData => ({ ...newCampaign('casual'), bonds });

  it('só as conversas já vistas, na ordem C, B, A e na ordem dos laços', () => {
    const log = supportLog(withBonds({
      'aren+mira': { points: 40, rank: 2 },
      'aren+hadric': { points: 9, rank: 1 },
    }), DB);
    expect(log.map((e) => `${e.key}:${e.label}`)).toEqual(['aren+mira:C', 'aren+mira:B', 'aren+hadric:C']);
    const bond = DB.bonds.find((b) => b.a === 'aren' && b.b === 'mira')!;
    expect(log[0].lines).toBe(bond.talks[0]);
    expect(log[1].lines).toBe(bond.talks[1]);
  });

  it('pontos sem conversa vista não entram; sem `bonds` a lista fica vazia', () => {
    expect(supportLog(withBonds({ 'aren+mira': { points: 30, rank: 0 } }), DB)).toEqual([]);
    expect(supportLog(newCampaign('classic'), DB)).toEqual([]);
    expect(supportLog(undefined, DB)).toEqual([]);
  });

  it('a aba Apoios da consulta traz a conversa para reler', () => {
    const save = withBonds({ 'aren+kaira': { points: 40, rank: 3 } });
    const entries = codexEntries('supports', save, DB);
    expect(entries.map((e) => e.id)).toEqual(['support-aren+kaira-0', 'support-aren+kaira-1', 'support-aren+kaira-2']);
    expect(entries[2].title).toContain('Apoio A');
    const bond = DB.bonds.find((b) => b.a === 'aren' && b.b === 'kaira')!;
    expect(entries[2].replay).toBe(bond.talks[2]);
    expect(codexEntries('supports', undefined, DB)).toEqual([]);
  });
});
