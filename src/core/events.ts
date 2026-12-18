import type { BondState, DialogueLine, EventTrigger, RosterEntry } from '../data/types';
import type { BattleState } from './battle-state';
import { bondKey, bondState, unlockedRank } from './bonds';
import { manhattan } from './grid';
import type { Unit } from './unit';

/** O que um evento produziu (a cena mostra o diálogo e anima as unidades novas). */
export interface EventEffects {
  event: EventTrigger;
  dialogue: DialogueLine[];
  spawned: Unit[];
  recruited: Unit[];
  /** Heróis ausentes que voltaram ao time pela conversa (`rejoinId`). */
  rejoined: Unit[];
  /** Esvaídos que descansaram pela despedida (`farewellId`): saem do mapa. */
  departed: Unit[];
}

/**
 * Eventos que valem nesta volta:
 * - some o recrutamento de quem já está no time (Novo Jogo+), mesmo caído no Clássico;
 * - a conversa de volta (`rejoinId`) só vale com o herói ausente, vivo e não
 *   perdido, e com o laço de quem conversa no nível mínimo (`minBond`, pelos pontos);
 * - a despedida (`farewellId`) só vale com o herói ausente e caído (o Esvaído do Clássico).
 */
export function activeEvents(
  events: readonly EventTrigger[],
  roster: readonly RosterEntry[],
  bonds: Record<string, BondState> = {},
): EventTrigger[] {
  const members = new Map(roster.map((r) => [r.characterId, r]));
  return events.filter((e) => {
    if (e.recruitId && members.has(e.recruitId)) return false;
    if (e.farewellId) {
      const gone = members.get(e.farewellId);
      return !!gone?.away && !gone.alive;
    }
    if (!e.rejoinId) return true;
    const entry = members.get(e.rejoinId);
    if (!entry?.away || !entry.alive || entry.lost) return false;
    if (!e.minBond) return true;
    return !!e.unitId && unlockedRank(bondState(bonds, bondKey(e.unitId, e.rejoinId)).points) >= e.minBond;
  });
}

/**
 * Dispara os eventos da fase (cada um no máximo uma vez):
 * - `turnStart`: início da fase do jogador no turno indicado;
 * - `unitDefeated`: personagem `unitId` caiu;
 * - `tileReached`: unidade do jogador (ou `unitId`) parou em (x, y);
 * - `talk`: `unitId` conversa com `otherUnitId` adjacente.
 */
export class EventEngine {
  private readonly state: BattleState;
  private readonly fired: Set<string>;

  /** `fired`: ids de eventos que já dispararam (ao continuar uma batalha suspensa). */
  constructor(state: BattleState, fired: Iterable<string> = []) {
    this.state = state;
    this.fired = new Set(fired);
  }

  hasFired(id: string): boolean {
    return this.fired.has(id);
  }

  /** Ids dos eventos que já dispararam, em ordem de disparo. */
  get firedIds(): string[] {
    return [...this.fired];
  }

  private pending(kind: EventTrigger['on']): EventTrigger[] {
    return activeEvents(this.state.stage.events, this.state.roster, this.state.bonds.saved)
      .filter((e) => e.on === kind && !this.fired.has(e.id));
  }

  turnStart(): EventEffects[] {
    if (this.state.phase !== 'player') return [];
    return this.pending('turnStart').filter((e) => e.turn === this.state.turn).map((e) => this.fire(e));
  }

  unitDefeated(unit: Unit): EventEffects[] {
    if (!unit.characterId) return [];
    return this.pending('unitDefeated')
      .filter((e) => e.unitId === unit.characterId && (!e.faction || e.faction === unit.faction))
      .map((e) => this.fire(e));
  }

  tileReached(unit: Unit): EventEffects[] {
    if (unit.faction !== 'player') return [];
    return this.pending('tileReached')
      .filter((e) => e.x === unit.x && e.y === unit.y && (!e.unitId || e.unitId === unit.characterId))
      .map((e) => this.fire(e));
  }

  /** Conversas disponíveis para a unidade na posição atual: [evento, interlocutor]. */
  talkOptions(unit: Unit): [EventTrigger, Unit][] {
    if (!unit.characterId) return [];
    const out: [EventTrigger, Unit][] = [];
    for (const e of this.pending('talk')) {
      if (e.unitId !== unit.characterId) continue;
      const other = this.state.livingUnits.find((u) => u.characterId === e.otherUnitId);
      if (!other || manhattan(other.position, unit.position) !== 1) continue;
      // Quem já passou para o time (por outra conversa) não é mais recrutado de novo.
      if ((e.recruitId || e.rejoinId || e.farewellId) && other.faction === 'player') continue;
      out.push([e, other]);
    }
    return out;
  }

  talk(unit: Unit, event: EventTrigger): EventEffects {
    if (!this.talkOptions(unit).some(([e]) => e === event)) throw new Error(`Conversa indisponível: ${event.id}`);
    return this.fire(event);
  }

  private fire(event: EventTrigger): EventEffects {
    this.fired.add(event.id);
    const spawned = event.spawns.filter((p) => this.state.canSpawn(p)).map((p) => this.state.spawnUnit(p));
    const recruited = this.switchSides(event.recruitId);
    const rejoined = this.switchSides(event.rejoinId);
    const departed = this.laidToRest(event.farewellId);
    return { event, dialogue: event.dialogue, spawned, recruited, rejoined, departed };
  }

  /** O Esvaído descansa: sai do mapa sem contar como derrota em combate. */
  private laidToRest(characterId: string | undefined): Unit[] {
    const unit = characterId ? this.state.livingUnits.find((u) => u.characterId === characterId) : undefined;
    if (!unit) return [];
    unit.hp = 0;
    return [unit];
  }

  /** Passa a personagem para o time (pode agir ainda neste turno). */
  private switchSides(characterId: string | undefined): Unit[] {
    const unit = characterId ? this.state.livingUnits.find((u) => u.characterId === characterId) : undefined;
    if (!unit || unit.faction === 'player') return [];
    unit.faction = 'player';
    unit.hasActed = false;
    return [unit];
  }
}
