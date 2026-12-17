import { describe, expect, it } from 'vitest';
import { BattleState } from '../src/core/battle-state';
import { BOND_THRESHOLDS, bondKey } from '../src/core/bonds';
import { campSegment, campTalk } from '../src/core/camp';
import { applyVictory, awayFate, buildStageUnits, newCampaignAt, newGamePlus } from '../src/core/campaign';
import { EventEngine, activeEvents } from '../src/core/events';
import { isActiveMember } from '../src/core/roster';
import { DB } from '../src/data';
import type { BondState, CampSegment, EventTrigger, GameMode, SaveData } from '../src/data/types';
import type { Unit } from '../src/core/unit';

const PART1 = ['c7s1', 'c7s2', 'c7s3'];
const corvinOf = (save: SaveData) => save.roster.find((r) => r.characterId === 'corvin')!;
const rejoinTalks = (): EventTrigger[] => DB.stages.c7s3.events.filter((e) => e.on === 'talk' && e.rejoinId === 'corvin');
const partners = () => DB.bonds.filter((b) => b.a === 'corvin' || b.b === 'corvin').map((b) => (b.a === 'corvin' ? b.b : b.a));

/** Save do Cap. 7 com os laços dados (no lugar do laço semeado do time pré-montado). */
function c7Save(bonds?: Record<string, BondState>, mode: GameMode = 'casual'): SaveData {
  const s = newCampaignAt(mode, 'c7', DB);
  return { ...s, nextStageIndex: 2, ...(bonds ? { bonds } : {}) };
}

function gateBattle(save: SaveData): BattleState {
  const stage = DB.stages.c7s3;
  return new BattleState(stage, DB, { seed: 1, units: buildStageUnits(stage, save, DB), roster: save.roster, bonds: save.bonds });
}

/** Põe o herói ao lado do Corvin (numa casa livre e caminhável). */
function besideCorvin(state: BattleState, heroId: string): Unit {
  const hero = state.units.find((u) => u.characterId === heroId)!;
  const corvin = state.units.find((u) => u.characterId === 'corvin')!;
  const spot = [{ x: corvin.x + 1, y: corvin.y }, { x: corvin.x - 1, y: corvin.y }, { x: corvin.x, y: corvin.y + 1 }, { x: corvin.x, y: corvin.y - 1 }]
    .find((p) => state.map.inBounds(p) && state.map.moveCost(p, hero.classDef.movement) !== null && !state.unitAt(p))!;
  hero.moveTo(spot);
  return hero;
}

const rejoinOptions = (ev: EventEngine, hero: Unit) => ev.talkOptions(hero).filter(([e]) => e.rejoinId === 'corvin');

describe('Capítulo 7 — O Último Farol (parte 1)', () => {
  it('existe, com as fases da parte 1 em ordem', () => {
    const ch = DB.chapters.c7;
    expect(ch.name).toBe('O Último Farol');
    expect(ch.order).toBe(7);
    expect(ch.stageIds.slice(0, 3)).toEqual(PART1);
    expect(PART1.map((id) => DB.stages[id].order)).toEqual([1, 2, 3]);
    for (const id of PART1) expect(DB.stages[id].chapterId).toBe('c7');
    expect(DB.stages.c7s1.fog).toBe(true);
  });

  it('objetivos: a fase 3 é tomar o portão do Farol do Sol', () => {
    const s3 = DB.stages.c7s3;
    expect(s3.objective.kind).toBe('seize');
    expect(s3.map.rows[s3.objective.y!][s3.objective.x!]).toBe('*');
  });

  it('time pré-montado: os treze heróis, o Corvin ausente e um laço B semeado entre Aren e Corvin', () => {
    const save = newCampaignAt('casual', 'c7', DB);
    const ids = save.roster.map((r) => r.characterId).sort();
    expect(ids).toEqual(['aren', 'brielle', 'corvin', 'hadric', 'iara', 'ilian', 'kaira', 'lys', 'mira', 'runa', 'sorrel', 'vela_guardian', 'wren']);
    const corvin = corvinOf(save);
    expect(corvin.away).toBe(true);
    expect(corvin.alive).toBe(true);
    expect(isActiveMember(corvin)).toBe(false);
    expect(save.bonds?.[bondKey('aren', 'corvin')]?.points).toBeGreaterThanOrEqual(BOND_THRESHOLDS[1]);
  });

  it('as fases abrem com o time, sem o Corvin do lado dos heróis', () => {
    const save = newCampaignAt('casual', 'c7', DB);
    for (const id of PART1) {
      const units = buildStageUnits(DB.stages[id], save, DB);
      const players = units.filter((u) => u.faction === 'player');
      expect(players.length, id).toBeGreaterThanOrEqual(11);
      expect(players.some((u) => u.characterId === 'corvin'), id).toBe(false);
    }
    const corvin = buildStageUnits(DB.stages.c7s3, save, DB).find((u) => u.characterId === 'corvin');
    expect(corvin?.faction).toBe('enemy');
  });
});

describe('a volta do Corvin: só com laço forte', () => {
  it('o portão tem uma conversa de volta para cada herói com laço com ele, pedindo nível B', () => {
    const talks = rejoinTalks();
    expect(talks.map((e) => e.unitId).sort()).toEqual(partners().sort());
    for (const e of talks) {
      expect(e.otherUnitId).toBe('corvin');
      expect(e.minBond).toBe(2);
      expect(e.dialogue.length).toBeGreaterThan(0);
    }
  });

  it('com laço B, a conversa aparece', () => {
    const save = c7Save({ [bondKey('aren', 'corvin')]: { points: BOND_THRESHOLDS[1], rank: 1 } });
    const state = gateBattle(save);
    const ev = new EventEngine(state);
    expect(rejoinOptions(ev, besideCorvin(state, 'aren'))).toHaveLength(1);
  });

  it('com laço C, ou sem laço, não aparece', () => {
    for (const bonds of [{ [bondKey('aren', 'corvin')]: { points: BOND_THRESHOLDS[1] - 1, rank: 1 } }, {}]) {
      const state = gateBattle(c7Save(bonds));
      const ev = new EventEngine(state);
      expect(rejoinOptions(ev, besideCorvin(state, 'aren'))).toHaveLength(0);
    }
  });

  it('só quem tem o laço forte conversa: o laço é com quem fala', () => {
    const state = gateBattle(c7Save({ [bondKey('aren', 'corvin')]: { points: 30, rank: 2 } }));
    const ev = new EventEngine(state);
    expect(rejoinOptions(ev, besideCorvin(state, 'wren'))).toHaveLength(0);
  });

  it('activeEvents filtra pela condição de laço e pela situação do Corvin', () => {
    const events = DB.stages.c7s3.events;
    const save = c7Save();
    const strong = { [bondKey('wren', 'corvin')]: { points: 25, rank: 2 } };
    const active = activeEvents(events, save.roster, strong).filter((e) => e.rejoinId);
    expect(active.map((e) => e.unitId)).toEqual(['wren']);
    // De volta ao time (ou nunca ausente), não há o que conversar.
    const back = save.roster.map((r) => (r.characterId === 'corvin' ? { ...r, away: false } : r));
    expect(activeEvents(events, back, strong).some((e) => e.rejoinId)).toBe(false);
    // Esvaído no Clássico: a conversa não traz ninguém de volta.
    const hollow = save.roster.map((r) => (r.characterId === 'corvin' ? { ...r, alive: false } : r));
    expect(activeEvents(events, hollow, strong).some((e) => e.rejoinId)).toBe(false);
  });

  it('a conversa traz o Corvin para o time, e os outros não conversam mais com ele', () => {
    const save = c7Save({ [bondKey('aren', 'corvin')]: { points: 20, rank: 2 }, [bondKey('wren', 'corvin')]: { points: 20, rank: 2 } });
    const state = gateBattle(save);
    const ev = new EventEngine(state);
    const aren = besideCorvin(state, 'aren');
    const [[talk]] = rejoinOptions(ev, aren);
    const fx = ev.talk(aren, talk);
    const corvin = state.units.find((u) => u.characterId === 'corvin')!;
    expect(corvin.faction).toBe('player');
    expect(corvin.hasActed).toBe(false);
    expect(fx.rejoined.map((u) => u.characterId)).toEqual(['corvin']);
    expect(rejoinOptions(ev, besideCorvin(state, 'wren'))).toHaveLength(0);
  });

  it('vencida a fase, ele volta ao roster: sem `away`, e o baú devolve a arma que era dele', () => {
    const base = c7Save({ [bondKey('aren', 'corvin')]: { points: 20, rank: 2 } });
    const own = corvinOf(base).weaponId;
    const save: SaveData = { ...base, convoy: { items: [], weapons: ['iron_sword', own], armors: [] } };
    const state = gateBattle(save);
    const ev = new EventEngine(state);
    const aren = besideCorvin(state, 'aren');
    ev.talk(aren, rejoinOptions(ev, aren)[0][0]);
    const after = applyVictory(save, state);
    const corvin = corvinOf(after);
    expect(corvin.away).toBeFalsy();
    expect(corvin.lost).toBeFalsy();
    expect(corvin.alive).toBe(true);
    expect(isActiveMember(corvin)).toBe(true);
    expect(corvin.weaponId).toBe(own);
    expect(after.convoy.weapons).toEqual(['iron_sword']);
    expect(awayFate(after, 'corvin')).toBeUndefined();
  });

  it('se a arma dele não está mais no baú, ele fica com a Chama Fria', () => {
    const save: SaveData = { ...c7Save({ [bondKey('aren', 'corvin')]: { points: 20, rank: 2 } }), convoy: { items: [], weapons: [], armors: [] } };
    const state = gateBattle(save);
    const ev = new EventEngine(state);
    const aren = besideCorvin(state, 'aren');
    ev.talk(aren, rejoinOptions(ev, aren)[0][0]);
    expect(corvinOf(applyVictory(save, state)).weaponId).toBe('cold_flame');
  });
});

describe('sem laço forte: o Corvin se perde no Cinzento', () => {
  it('derrubado no portão sem voltar, ele fica perdido (não morto)', () => {
    expect(DB.stages.c7s3.lostOnDefeat).toEqual(['corvin']);
    const save = c7Save({}, 'classic');
    const state = gateBattle(save);
    state.units.find((u) => u.characterId === 'corvin')!.hp = 0;
    const after = applyVictory(save, state);
    const corvin = corvinOf(after);
    expect(corvin.lost).toBe(true);
    expect(corvin.away).toBe(true);
    expect(corvin.alive).toBe(true);
    expect(isActiveMember(corvin)).toBe(false);
    expect(awayFate(after, 'corvin')).toBe('lost');
  });

  it('perdido, ele não aparece mais em nenhuma fase, nem como reforço', () => {
    const save = c7Save({});
    const state = gateBattle(save);
    state.units.find((u) => u.characterId === 'corvin')!.hp = 0;
    const after = applyVictory(save, state);
    expect(buildStageUnits(DB.stages.c7s3, after, DB).some((u) => u.characterId === 'corvin')).toBe(false);
    const next = new BattleState(DB.stages.c7s3, DB, { seed: 1, units: [], roster: after.roster });
    expect(next.canSpawn({ characterId: 'corvin', faction: 'enemy', x: 1, y: 1 })).toBe(false);
  });

  it('o Novo Jogo+ o traz de volta, como segunda chance', () => {
    const save = c7Save({});
    const state = gateBattle(save);
    state.units.find((u) => u.characterId === 'corvin')!.hp = 0;
    const ng = newGamePlus(applyVictory(save, state), DB);
    const corvin = corvinOf(ng);
    expect(corvin.lost).toBeFalsy();
    expect(corvin.away).toBeFalsy();
    expect(isActiveMember(corvin)).toBe(true);
  });

  it('a fala de perdido só dispara se ele cair do outro lado, não depois de voltar', () => {
    const lostTalk = DB.stages.c7s3.events.find((e) => e.on === 'unitDefeated' && e.unitId === 'corvin');
    expect(lostTalk?.faction).toBe('enemy');
    const save = c7Save({ [bondKey('aren', 'corvin')]: { points: 20, rank: 2 } });
    const state = gateBattle(save);
    const ev = new EventEngine(state);
    const aren = besideCorvin(state, 'aren');
    ev.talk(aren, rejoinOptions(ev, aren)[0][0]);
    const corvin = state.units.find((u) => u.characterId === 'corvin')!;
    corvin.hp = 0;
    expect(ev.unitDefeated(corvin)).toEqual([]);
    // Do outro lado, a fala aparece.
    const other = gateBattle(c7Save({}));
    const enemy = other.units.find((u) => u.characterId === 'corvin')!;
    enemy.hp = 0;
    expect(new EventEngine(other).unitDefeated(enemy).map((fx) => fx.event.id)).toEqual([lostTalk!.id]);
  });

  it('nas fases sem `lostOnDefeat` (o Farol da Névoa), derrubá-lo não o perde', () => {
    expect(DB.stages.c6s5.lostOnDefeat ?? []).toEqual([]);
  });

  it('o Corvin Esvaído do Clássico não fica perdido: segue caído', () => {
    const save = c7Save({}, 'classic');
    const hollow: SaveData = { ...save, roster: save.roster.map((r) => (r.characterId === 'corvin' ? { ...r, alive: false } : r)) };
    const state = gateBattle(hollow);
    state.units.find((u) => u.characterId === 'corvin')!.hp = 0;
    const corvin = corvinOf(applyVictory(hollow, state));
    expect(corvin.lost).toBeFalsy();
    expect(corvin.alive).toBe(false);
    expect(awayFate(applyVictory(hollow, state), 'corvin')).toBe('hollowed');
  });
});

describe('acampamento e jornada do Cap. 7', () => {
  it('trechos c7a e c7b, com conversa da volta do Corvin no c7b', () => {
    const s = newCampaignAt('casual', 'c7', DB);
    expect(campSegment(s, DB)).toBe('c7a');
    expect(campSegment({ ...s, nextStageIndex: 3 }, DB)).toBe('c7b');
    for (const seg of ['c7a', 'c7b'] as CampSegment[]) {
      for (const id of ['aren', 'wren', 'vela_guardian', 'runa']) expect(campTalk(DB, id, seg), `${id}/${seg}`).toBeDefined();
    }
    expect(campTalk(DB, 'corvin', 'c7b')).toBeDefined();
  });

  it('cada fase tem ponto no mapa da jornada', () => {
    for (const id of PART1) expect(DB.journey.find((n) => n.stageId === id), id).toBeDefined();
  });
});
