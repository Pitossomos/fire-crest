import { PROMOTION_LEVEL, heroFate, isActiveMember, rosterClassId } from './roster';
import { awayUnit, heroUnit } from './hero-unit';
import { cycleOf, enemyFloor } from './ngplus';
import { mergeRecords } from './records';
import type { GameDatabase } from '../data';
import { lookup } from '../data';
import type { ChapterDef, Convoy, DialogueLine, GameMode, RosterEntry, SaveData, StageDef } from '../data/types';
import type { BattleState } from './battle-state';
import { Unit } from './unit';
import { createUnit } from './unit-factory';
import { STAT_KEYS } from './leveling';
import { createUnitFor, difficultyOf } from './difficulty';
import { applyArmor } from './equipment';
import { recordSeen } from './codex';
import { bondKey } from './bonds';

export const SAVE_VERSION = 4;
export { PROMOTION_LEVEL, cycleOf };


/** Novo save no início do capítulo 1 (roster vazio: a primeira fase traz o time). */
export function newCampaign(mode: GameMode, chapterId = 'c1'): SaveData {
  return { version: SAVE_VERSION, mode, chapterId, nextStageIndex: 0, roster: [], convoy: { items: [], weapons: [], armors: [] } };
}

/**
 * Novo save começando direto num capítulo, com o time pré-montado do capítulo
 * (atributos projetados pelas taxas de crescimento médias até o nível indicado).
 */
export function newCampaignAt(mode: GameMode, chapterId: string, db: GameDatabase): SaveData {
  const chapter = lookup(db.chapters, chapterId, 'Capítulo');
  const roster = (chapter.premade ?? []).map((m) => {
    const entry = m.classId ? promotedPremadeEntry(m.characterId, m.classId, m.level, db) : premadeEntry(m.characterId, m.level, db);
    // Quem já saiu do time na história (o Corvin no Cap. 6) chega ausente e sem itens.
    return m.away ? { ...entry, items: [], away: true } : entry;
  });
  const bonds = Object.fromEntries((chapter.premadeBonds ?? []).map((b) => [bondKey(b.a, b.b), { points: b.points, rank: b.rank }]));
  return { ...newCampaign(mode, chapterId), roster, ...(chapter.premadeBonds ? { bonds } : {}) };
}

/** Entrada de roster de um herói no nível pedido (sem rolagens: crescimento médio). */
export function premadeEntry(characterId: string, level: number, db: GameDatabase): RosterEntry {
  const ch = lookup(db.characters, characterId, 'Personagem');
  const gained = Math.max(0, level - ch.level);
  const stats = { ...ch.stats };
  for (const k of STAT_KEYS) stats[k] += Math.floor((gained * ch.growths[k]) / 100);
  return {
    characterId,
    level: Math.max(level, ch.level),
    exp: 0,
    stats,
    weaponId: ch.weaponId,
    items: (ch.items ?? []).map((id) => ({ itemId: id, uses: lookup(db.items, id, 'Item').uses })),
    alive: true,
  };
}

/**
 * Herói pré-montado já promovido: cresce até o nível de promoção na classe
 * original, soma o bônus de cada classe do caminho até `classId` (tier 2 ou 3)
 * e depois cresce até `level` na classe nova (sempre pelo crescimento médio).
 */
export function promotedPremadeEntry(characterId: string, classId: string, level: number, db: GameDatabase): RosterEntry {
  const ch = lookup(db.characters, characterId, 'Personagem');
  const path = promotionPath(ch.classId, classId, db);
  if (!path) throw new Error(`${characterId} não promove para ${classId}`);
  const entry = premadeEntry(characterId, PROMOTION_LEVEL, db);
  const stats = { ...entry.stats };
  for (const c of path) {
    const bonus = lookup(db.classes, c, 'Classe').promotionBonus;
    for (const k of STAT_KEYS) stats[k] += bonus?.[k] ?? 0;
  }
  // Cada tier intermediário também passou pelos níveis até a próxima promoção.
  const levels = (path.length - 1) * (PROMOTION_LEVEL - 1) + Math.max(0, level - 1);
  for (const k of STAT_KEYS) stats[k] += Math.floor((levels * ch.growths[k]) / 100);
  return { ...entry, classId, level: Math.max(1, level), stats };
}

/**
 * Classes do caminho de promoção de `from` até `to` (sem `from`), ou
 * `undefined` se não houver. Uma classe mestra pode vir de duas promovidas
 * (o Grão-Paladino, do Baluarte ou da Arpoadora): a busca segue a árvore a
 * partir da classe do personagem.
 */
function promotionPath(from: string, to: string, db: GameDatabase): string[] | undefined {
  if (from === to) return undefined;
  for (const next of db.classes[from]?.promotesTo ?? []) {
    if (next === to) return [to];
    const rest = promotionPath(next, to, db);
    if (rest) return [next, ...rest];
  }
  return undefined;
}

export function currentChapter(save: SaveData, db: GameDatabase): ChapterDef {
  return lookup(db.chapters, save.chapterId, 'Capítulo');
}

/** Id da próxima fase a jogar, ou `undefined` se o capítulo terminou. */
export function currentStageId(save: SaveData, db: GameDatabase): string | undefined {
  return currentChapter(save, db).stageIds[save.nextStageIndex];
}

export function isChapterDone(save: SaveData, db: GameDatabase): boolean {
  return currentStageId(save, db) === undefined;
}

/**
 * Passa para o próximo capítulo mantendo o time (e os mortos do Clássico).
 * `undefined` se não houver próximo.
 */
export function startNextChapter(save: SaveData, db: GameDatabase): SaveData | undefined {
  const next = currentChapter(save, db).nextChapterId;
  if (!next || !db.chapters[next]) return undefined;
  return { ...save, chapterId: next, nextStageIndex: 0 };
}

/**
 * Monta as unidades da fase aplicando o roster:
 * - heróis do roster entram com classe, nível, EXP, atributos e itens salvos;
 * - heróis mortos (modo Clássico) e ausentes (`away`) ficam de fora;
 * - heróis fora do roster só entram na primeira fase ou se `joins: true`;
 * - um NPC ou recruta que já está no roster (Novo Jogo+) entra como herói;
 * - inimigos e aliados NPC vêm da fase, com a dificuldade e, no NG+, o piso
 *   de nível calculado pelo time escalado.
 */
export function buildStageUnits(stage: StageDef, save: SaveData, db: GameDatabase): Unit[] {
  const firstStage = save.roster.length === 0;
  const difficulty = difficultyOf(save);
  // Primeiro os heróis (o piso dos inimigos depende deles), depois o resto, na ordem da fase.
  // `null`: fica de fora (caído ou ainda fora do time); `undefined`: vem da fase.
  const slots: (Unit | null | undefined)[] = stage.units.map((p, i) => {
    if (!p.characterId) return undefined;
    const entry = save.roster.find((r) => r.characterId === p.characterId);
    // Ausente: fora do time; num lugar que não é de herói, vem do roster (o Corvin
    // inimigo). Perdido no Cinzento, não aparece mais.
    if (entry?.away) return p.faction === 'player' || entry.lost ? null : awayUnit(p, entry, db, i);
    // De volta ao time, o lugar dele do lado inimigo fica vazio (a fase tem os dois).
    if (entry) return entry.alive && p.faction !== 'enemy' ? heroUnit(p, entry, db, i) : null;
    if (p.faction !== 'player') return undefined;
    return firstStage || p.joins ? createUnit(p, db, i) : null;
  });
  const floor = enemyFloor(slots.filter((u): u is Unit => !!u && u.faction === 'player'), save);
  const units: Unit[] = [];
  stage.units.forEach((p, i) => {
    const slot = slots[i];
    if (slot === null) return;
    units.push(slot ?? createUnitFor(p, db, i, difficulty, floor));
  });
  return units;
}

/** O arco terminou (último capítulo vencido): o título e o fim oferecem o Novo Jogo+. */
export function canNewGamePlus(save: SaveData, db: GameDatabase): boolean {
  return isChapterDone(save, db) && !startNextChapter(save, db);
}

/**
 * Novo Jogo+: a jornada recomeça no Cap. 1, Fase 1, com o time como está
 * (níveis, classes, armas, itens), o baú, os laços, o bestiário e as
 * estatísticas. No Clássico, os caídos continuam caídos. Os inimigos sobem
 * de nível pelo time (`enemyFloor`). Quem saiu do time (`away`) volta, mesmo
 * perdido no Cinzento (`lost`), e a arma que era dele sai do baú.
 */
export function newGamePlus(save: SaveData, db: GameDatabase): SaveData {
  let weapons = save.convoy.weapons;
  const roster = save.roster.map((r) => {
    if (!r.away) return r;
    const { away: _, lost: _lost, ...back } = r;
    if (back.alive) weapons = withoutOne(weapons, back.weaponId);
    return back;
  });
  return {
    ...save, roster, convoy: { ...save.convoy, weapons },
    chapterId: db.chapterOrder[0], nextStageIndex: 0, cycle: cycleOf(save) + 1,
  };
}

/** A lista sem a primeira ocorrência de `id` (igual, se não houver). */
function withoutOne<T>(list: T[], id: T): T[] {
  const i = list.indexOf(id);
  return i < 0 ? list : [...list.slice(0, i), ...list.slice(i + 1)];
}

/**
 * Destino de um herói que saiu do time por história: `away` (vivo, longe do
 * time), `lost` (derrubado do outro lado sem voltar: perdido no Cinzento) ou
 * `hollowed` (caiu no Clássico: o Cinzento ergue o corpo, a variante
 * Esvaída). `undefined` se ele não saiu.
 */
export function awayFate(save: SaveData, characterId: string): 'away' | 'lost' | 'hollowed' | undefined {
  const entry = save.roster.find((r) => r.characterId === characterId);
  if (!entry?.away) return undefined;
  if (!entry.alive) return 'hollowed';
  return entry.lost ? 'lost' : 'away';
}

/**
 * Algum herói ausente da fase já caiu (Esvaído): quem sai do time ao fim
 * dela (`leavesOnClear`) ou quem luta do outro lado (o Corvin inimigo).
 */
function hasHollowedHero(stage: StageDef, save: SaveData): boolean {
  const enemies = stage.units.filter((u) => u.faction === 'enemy' && u.characterId).map((u) => u.characterId!);
  return [...(stage.leavesOnClear ?? []), ...enemies].some((id) => awayFate(save, id) === 'hollowed');
}

/**
 * Falas do fim da fase, pelo save já atualizado com a vitória: o fim
 * alternativo (`postDialogueFallen`) quando o herói ausente da fase já caiu.
 */
export function closingDialogue(stage: StageDef, save: SaveData): DialogueLine[] {
  if (hasHollowedHero(stage, save) && stage.postDialogueFallen) return stage.postDialogueFallen;
  return variantFor(stage, save, 'postDialogue') ?? stage.postDialogue;
}

/** Falas de abertura da fase: a alternativa (`preDialogueFallen`) nas mesmas condições. */
export function openingDialogue(stage: StageDef, save: SaveData): DialogueLine[] {
  if (hasHollowedHero(stage, save) && stage.preDialogueFallen) return stage.preDialogueFallen;
  return variantFor(stage, save, 'preDialogue') ?? stage.preDialogue;
}

/** Falas da primeira variante (`dialogueVariants`) que casa com o destino do herói. */
function variantFor(stage: StageDef, save: SaveData, which: 'preDialogue' | 'postDialogue'): DialogueLine[] | undefined {
  return stage.dialogueVariants?.find((v) => {
    const fate = heroFate(save.roster, v.characterId);
    return !!v[which] && !!fate && v.fates.includes(fate);
  })?.[which];
}

function toEntry(u: Unit, alive: boolean): RosterEntry {
  return {
    characterId: u.characterId!,
    classId: u.classDef.id,
    level: u.level,
    exp: u.exp,
    stats: applyArmor(u.stats, u.armor, -1),
    weaponId: u.weapon.id,
    ...(u.armor ? { armorId: u.armor.id } : {}),
    items: u.items.map((i) => ({ itemId: i.def.id, uses: i.uses })),
    alive,
  };
}

/**
 * Atualiza o save após vencer a fase: grava o estado dos heróis (no Casual,
 * os caídos voltam), adiciona recrutas e NPCs de `recruitOnClear` vivos,
 * guarda os achados das investigações no baú, anota os inimigos enfrentados
 * no bestiário, soma as estatísticas dos heróis e avança para a próxima.
 */
export function applyVictory(save: SaveData, state: BattleState): SaveData {
  const roster = new Map(save.roster.map((r) => [r.characterId, r]));
  const recruitOnClear = new Set(state.stage.recruitOnClear ?? []);
  const lostOnDefeat = new Set(state.stage.lostOnDefeat ?? []);
  let convoyWeapons = [...save.convoy.weapons];
  for (const u of state.units) {
    if (!u.characterId) continue;
    const before = roster.get(u.characterId);
    // Derrubado do outro lado sem voltar: perdido no Cinzento (não morto).
    if (u.faction !== 'player' && !u.isAlive() && before?.away && before.alive && lostOnDefeat.has(u.characterId)) {
      roster.set(u.characterId, { ...before, lost: true });
      continue;
    }
    // De volta ao time pela conversa: o baú devolve a arma que era dele (senão, fica com a da fase).
    if (u.faction === 'player' && before?.away) {
      const entry = toEntry(u, u.isAlive() || save.mode === 'casual');
      const own = before.weaponId;
      if (convoyWeapons.includes(own)) {
        convoyWeapons = withoutOne(convoyWeapons, own);
        roster.set(u.characterId, { ...entry, weaponId: own });
      } else roster.set(u.characterId, entry);
      continue;
    }
    const isMember = u.faction === 'player';
    const clearRecruit = !isMember && recruitOnClear.has(u.characterId) && u.isAlive();
    if (!isMember && !clearRecruit) continue;
    roster.set(u.characterId, toEntry(u, u.isAlive() || save.mode === 'casual'));
  }
  // Quem sai do time deixa o que carrega no baú; caído (Clássico), só fica marcado.
  const left: Convoy = { items: [], weapons: [], armors: [] };
  for (const id of state.stage.leavesOnClear ?? []) {
    const e = roster.get(id);
    if (!e) continue;
    if (!e.alive) {
      roster.set(id, { ...e, away: true });
      continue;
    }
    left.weapons.push(e.weaponId);
    if (e.armorId) left.armors.push(e.armorId);
    left.items.push(...e.items);
    const { armorId: _, ...rest } = e;
    roster.set(id, { ...rest, items: [], away: true });
  }
  return {
    ...save,
    roster: [...roster.values()],
    nextStageIndex: save.nextStageIndex + 1,
    bonds: state.bonds.merged(),
    seen: recordSeen(save.seen, state.units),
    records: mergeRecords(save.records, state),
    convoy: {
      items: [...save.convoy.items, ...state.found.items, ...left.items],
      weapons: [...convoyWeapons, ...state.found.weapons, ...left.weapons],
      armors: [...save.convoy.armors, ...state.found.armors, ...left.armors],
    },
  };
}

export { isActiveMember, rosterClassId } from './roster';

/** Classes para as quais o herói pode promover (uma, ou dois caminhos no tier 3). */
export function promotionOptions(entry: RosterEntry, db: GameDatabase): string[] {
  return lookup(db.classes, rosterClassId(entry, db), 'Classe').promotesTo ?? [];
}

/** O herói pode ser promovido agora (vivo, nível 5+, classe com promoção)? */
export function canPromote(entry: RosterEntry, db: GameDatabase): boolean {
  return isActiveMember(entry) && entry.level >= PROMOTION_LEVEL && promotionOptions(entry, db).length > 0;
}

/**
 * Promove o herói (sem custo, ao fim da fase): troca de classe, soma o bônus
 * de atributos e volta ao nível 1 da classe nova. Quando há dois caminhos,
 * `targetClassId` diz qual. A arma e a armadura continuam as mesmas.
 */
export function promote(save: SaveData, characterId: string, db: GameDatabase, targetClassId?: string): SaveData {
  const entry = save.roster.find((r) => r.characterId === characterId);
  if (!entry) throw new Error(`${characterId} não está no time`);
  if (!canPromote(entry, db)) throw new Error(`${characterId} não pode ser promovido agora`);
  const options = promotionOptions(entry, db);
  const target = targetClassId ?? (options.length === 1 ? options[0] : undefined);
  if (!target) throw new Error('Escolha o caminho da promoção');
  if (!options.includes(target)) throw new Error(`${characterId} não pode promover para ${target}`);
  const to = lookup(db.classes, target, 'Classe');
  const stats = { ...entry.stats };
  for (const k of STAT_KEYS) stats[k] += to.promotionBonus?.[k] ?? 0;
  const promoted: RosterEntry = { ...entry, classId: to.id, level: 1, exp: 0, stats };
  return { ...save, roster: save.roster.map((r) => (r.characterId === characterId ? promoted : r)) };
}

/** Membros vivos e no time (para a tela de resultado). */
export function livingRoster(save: SaveData): RosterEntry[] {
  return save.roster.filter(isActiveMember);
}

/**
 * Save de desenvolvimento para abrir uma fase direto (`?stage=`): Casual,
 * com o time pré-montado do capítulo (ou o time da própria fase no Cap. 1).
 */
export function devSaveForStage(stageId: string, db: GameDatabase): SaveData {
  const stage = lookup(db.stages, stageId, 'Fase');
  const chapter = lookup(db.chapters, stage.chapterId, 'Capítulo');
  const base = chapter.premade ? newCampaignAt('casual', chapter.id, db) : newCampaign('casual', chapter.id);
  return { ...base, nextStageIndex: Math.max(0, chapter.stageIds.indexOf(stageId)) };
}
