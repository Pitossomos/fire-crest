import { difficultyOf } from './difficulty';
import type { SaveData, SuspendData, SuspendedUnit } from '../data/types';
import { type GameDatabase, lookup } from '../data';
import { BattleState } from './battle-state';
import { currentStageId } from './campaign';
import { EventEngine } from './events';
import { Unit } from './unit';

export const SUSPEND_VERSION = 1;

/**
 * Fotografa a batalha em andamento (unidades, turno, fase, RNG, eventos já
 * disparados, investigações e laços) para continuar depois de fechar o jogo.
 * O resultado é JSON puro.
 */
export function snapshotBattle(state: BattleState, events: EventEngine, save: SaveData): SuspendData {
  return {
    version: SUSPEND_VERSION,
    stageId: state.stage.id,
    chapterId: save.chapterId,
    mode: save.mode,
    nextStageIndex: save.nextStageIndex,
    turn: state.turn,
    phase: state.phase,
    seized: state.seized,
    rngState: state.rng.state,
    spawnIndex: state.spawnIndex,
    units: state.units.map(snapshotUnit),
    firedEvents: events.firedIds,
    searched: [...state.searched],
    found: {
      items: state.found.items.map((i) => ({ ...i })),
      weapons: [...state.found.weapons],
      armors: [...state.found.armors],
    },
    bondsGained: Object.fromEntries(state.bonds.gained),
    tally: state.tally.toJSON(),
    ...(state.enemyFloor > 0 ? { enemyFloor: state.enemyFloor } : {}),
    ...(state.revealed.size > 0 ? { revealed: [...state.revealed] } : {}),
  };
}

function snapshotUnit(u: Unit): SuspendedUnit {
  const out: SuspendedUnit = {
    id: u.id,
    name: u.name,
    faction: u.faction,
    classId: u.classDef.id,
    weaponId: u.weapon.id,
    ai: u.ai,
    boss: u.boss,
    level: u.level,
    exp: u.exp,
    stats: { ...u.stats },
    growths: { ...u.growths },
    hp: u.hp,
    x: u.x,
    y: u.y,
    hasActed: u.hasActed,
    items: u.items.map((i) => ({ itemId: i.def.id, uses: i.uses })),
  };
  if (u.armor) out.armorId = u.armor.id;
  if (u.characterId) out.characterId = u.characterId;
  return out;
}

/** Reconstrói a batalha (e o motor de eventos) a partir de um snapshot. */
export function restoreBattle(snap: SuspendData, save: SaveData, db: GameDatabase): { state: BattleState; events: EventEngine } {
  const stage = lookup(db.stages, snap.stageId, 'Fase');
  const units = snap.units.map((s) => {
    const unit = new Unit({
      id: s.id,
      name: s.name,
      faction: s.faction,
      classDef: lookup(db.classes, s.classId, 'Classe'),
      weapon: lookup(db.weapons, s.weaponId, 'Arma'),
      armor: s.armorId ? lookup(db.armors, s.armorId, 'Armadura') : undefined,
      level: s.level,
      exp: s.exp,
      stats: s.stats,
      growths: s.growths,
      hp: s.hp,
      position: { x: s.x, y: s.y },
      characterId: s.characterId,
      ai: s.ai,
      boss: s.boss,
      items: s.items.map((i) => ({ def: lookup(db.items, i.itemId, 'Item'), uses: i.uses })),
    });
    unit.hasActed = s.hasActed;
    return unit;
  });
  // O RNG recomeça do estado salvo: `new Rng(state)` continua a mesma sequência.
  const state = new BattleState(stage, db, {
    seed: snap.rngState, units, bonds: save.bonds, spawnIndex: snap.spawnIndex,
    difficulty: difficultyOf(save), roster: save.roster, enemyFloor: snap.enemyFloor ?? 0,
  });
  state.turn = snap.turn;
  state.phase = snap.phase;
  state.seized = snap.seized;
  for (const key of snap.searched) state.searched.add(key);
  state.found.items.push(...snap.found.items.map((i) => ({ ...i })));
  state.found.weapons.push(...snap.found.weapons);
  state.found.armors.push(...snap.found.armors);
  for (const [key, points] of Object.entries(snap.bondsGained)) state.bonds.gained.set(key, points);
  state.tally.load(snap.tally);
  for (const id of snap.revealed ?? []) state.revealed.add(id);
  return { state, events: new EventEngine(state, snap.firedEvents) };
}

/**
 * O snapshot casa com o save e ainda pode ser reconstruído com os dados atuais
 * do jogo? (Depois de uma atualização, uma arma pode ter sumido ou uma posição
 * pode ter virado parede.)
 */
export function canRestore(snap: SuspendData, save: SaveData, db: GameDatabase): boolean {
  if (!suspendMatches(snap, save, db)) return false;
  try {
    restoreBattle(snap, save, db);
    return true;
  } catch {
    return false;
  }
}

/** O snapshot é da fase que este save vai jogar agora (mesmo capítulo, fase e modo)? */
export function suspendMatches(snap: SuspendData, save: SaveData, db: GameDatabase): boolean {
  return snap.version === SUSPEND_VERSION
    && snap.chapterId === save.chapterId
    && snap.mode === save.mode
    && snap.nextStageIndex === save.nextStageIndex
    && db.chapters[save.chapterId] !== undefined
    && snap.stageId === currentStageId(save, db);
}
