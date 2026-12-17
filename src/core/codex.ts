import type { GameDatabase } from '../data';
import type { ClassDef, DialogueLine, MoveType, RosterEntry, SaveData, SeenRecord, StatKey, WeaponType } from '../data/types';
import { supportLog } from './bonds';
import { rosterClassId } from './roster';
import { heroRecord } from './records';
import type { Unit } from './unit';

/** Abas da tela de consulta (glossário, classes e bestiário). */
export const CODEX_TABS = ['terms', 'classes', 'bestiary', 'heroes', 'supports'] as const;
export type CodexTab = (typeof CODEX_TABS)[number];
export const CODEX_TAB_NAMES: Record<CodexTab, string> = {
  terms: 'Termos', classes: 'Classes', bestiary: 'Bestiário', heroes: 'Heróis', supports: 'Apoios',
};

/** Uma linha da lista da consulta, com o texto do painel de detalhes. */
export interface CodexEntry {
  id: string;
  title: string;
  subtitle: string;
  lines: string[];
  /** Personagem cujo retrato acompanha a entrada (inimigos nomeados com aparência). */
  portraitId?: string;
  /** Conversa que Enter reabre (aba Apoios). */
  replay?: DialogueLine[];
}

const TOPIC_NAME: Record<string, string> = {
  combat: 'Combate', terrain: 'Terreno', stats: 'Atributos', bonds: 'Laços', progress: 'Progresso', modes: 'Modos',
};
const WEAPON_NAME: Record<WeaponType, string> = {
  sword: 'espada', lance: 'lança', axe: 'machado', bow: 'arco', tome: 'tomo',
  light: 'luz', dark: 'trevas', staff: 'cajado', claw: 'garras',
};
const MOVE_NAME: Record<MoveType, string> = { foot: 'a pé', mounted: 'montado', armored: 'blindado' };
const STAT_LABELS: [StatKey, string][] = [
  ['hp', 'HP'], ['str', 'FOR'], ['mag', 'MAG'], ['skl', 'HAB'], ['spd', 'VEL'], ['lck', 'SOR'], ['def', 'DEF'], ['res', 'RES'],
];

/** Bestiário vazio (saves antigos não têm `seen`). */
export const EMPTY_SEEN: SeenRecord = { classes: [], characters: [] };

/** Termos do glossário (combate, terrenos, atributos, laços, progresso e modos). */
export function termEntries(db: GameDatabase): CodexEntry[] {
  return db.glossary.map((t) => ({ id: t.id, title: t.term, subtitle: TOPIC_NAME[t.topic], lines: [t.text] }));
}

/** Classes que algum herói pode ter: as dos personagens jogáveis e as de suas promoções. */
export function playableClassIds(db: GameDatabase): Set<string> {
  const ids = new Set<string>();
  const queue = Object.values(db.characters).filter((c) => !c.villain).map((c) => c.classId);
  while (queue.length) {
    const id = queue.pop()!;
    if (ids.has(id)) continue;
    ids.add(id);
    queue.push(...(db.classes[id]?.promotesTo ?? []));
  }
  return ids;
}

function tierName(c: ClassDef, playable: Set<string>): string {
  if (!playable.has(c.id)) return 'Classe inimiga';
  return c.tier === 3 ? 'Classe mestra' : c.tier === 2 ? 'Classe promovida' : 'Classe básica';
}

/** Linhas comuns de uma classe: movimento, armas, atributos-base e armas eficazes contra ela. */
function classLines(c: ClassDef, db: GameDatabase): string[] {
  const lines = [
    `Movimento ${c.move} (${MOVE_NAME[c.movement ?? 'foot']}) · Armas: ${c.weaponTypes.map((w) => WEAPON_NAME[w]).join(', ')}`,
    `Base: ${STAT_LABELS.map(([k, l]) => `${l} ${c.baseStats[k]}`).join(' ')}`,
  ];
  if (c.heavyArmor) lines.push('Pode vestir armaduras pesadas.');
  const weak = Object.values(db.weapons).filter((w) => w.effective?.includes(c.id)).map((w) => w.name);
  if (weak.length) lines.push(`Fraca contra: ${weak.join(', ')}.`);
  return lines;
}

/** Todas as classes do jogo, em ordem de definição. */
export function classEntries(db: GameDatabase): CodexEntry[] {
  const playable = playableClassIds(db);
  return Object.values(db.classes).map((c) => {
    const lines = classLines(c, db);
    if (c.blurb) lines.unshift(c.blurb);
    const next = (c.promotesTo ?? []).map((id) => db.classes[id].name);
    if (next.length) lines.push(`${next.length > 1 ? 'Caminhos' : 'Promove para'}: ${next.join(' ou ')} (nível 5).`);
    return { id: c.id, title: c.name, subtitle: tierName(c, playable), lines };
  });
}

/** Bestiário: só as classes inimigas e os inimigos nomeados já vistos, na ordem dos dados. */
export function bestiaryEntries(seen: SeenRecord | undefined, db: GameDatabase): CodexEntry[] {
  const s = seen ?? EMPTY_SEEN;
  const classes = Object.values(db.classes)
    .filter((c) => s.classes.includes(c.id))
    .map((c): CodexEntry => ({ id: `class-${c.id}`, title: c.name, subtitle: 'Classe inimiga', lines: classLines(c, db) }));
  const named = Object.values(db.characters)
    .filter((ch) => s.characters.includes(ch.id))
    .map((ch): CodexEntry => ({
      id: `char-${ch.id}`,
      title: ch.name,
      subtitle: ch.title,
      lines: [`${db.classes[ch.classId]?.name ?? ch.classId}, nível ${ch.level}`, ch.bio],
      ...(ch.look ? { portraitId: ch.id } : {}),
    }));
  return [...named, ...classes];
}

/** Situação do herói no subtítulo da ficha: no time, caído, longe do time, perdido ou Esvaído. */
function heroStatus(entry: RosterEntry): string {
  if (entry.away) return !entry.alive ? ' · Esvaído' : entry.lost ? ' · perdido no Cinzento' : ' · partiu na névoa';
  return entry.alive ? '' : ' · caído';
}

/** Ficha de cada herói do time, na ordem do roster: classe, nível e estatísticas. */
export function heroEntries(save: SaveData | undefined, db: GameDatabase): CodexEntry[] {
  return (save?.roster ?? []).map((entry): CodexEntry => {
    const ch = db.characters[entry.characterId];
    const r = heroRecord(save!, entry.characterId);
    const className = db.classes[rosterClassId(entry, db)]?.name ?? entry.classId ?? ch.classId;
    return {
      id: `hero-${entry.characterId}`,
      title: ch.name,
      subtitle: `${className}, nível ${entry.level}${heroStatus(entry)}`,
      lines: [
        `Batalhas ${r.battles} · Destaques ${r.mvps}`,
        `Abates ${r.kills} · Dano causado ${r.damageDealt} · Dano sofrido ${r.damageTaken}`,
        `Cura ${r.heals} · Quedas ${r.falls}`,
      ],
      ...(ch.look ? { portraitId: ch.id } : {}),
    };
  });
}

/** Conversas de apoio já vistas, para reler (aba Apoios). */
export function supportEntries(save: SaveData | undefined, db: GameDatabase): CodexEntry[] {
  const name = (id: string) => db.characters[id]?.name.split(' ')[0] ?? id;
  return supportLog(save, db).map((s): CodexEntry => ({
    id: `support-${s.key}-${s.rank}`,
    title: `${name(s.bond.a)} e ${name(s.bond.b)} — Apoio ${s.label}`,
    subtitle: `Conversa de laço · ${s.lines.length} falas`,
    lines: [`Laço ${s.label}: lado a lado na batalha, os dois lutam melhor.`, 'Enter ou toque para reler a conversa.'],
    replay: s.lines,
    ...(db.characters[s.bond.a]?.look ? { portraitId: s.bond.a } : {}),
  }));
}

/** Entradas de uma aba. */
export function codexEntries(tab: CodexTab, save: SaveData | undefined, db: GameDatabase): CodexEntry[] {
  if (tab === 'terms') return termEntries(db);
  if (tab === 'classes') return classEntries(db);
  if (tab === 'heroes') return heroEntries(save, db);
  if (tab === 'supports') return supportEntries(save, db);
  return bestiaryEntries(save?.seen, db);
}

/** Soma ao bestiário os inimigos da batalha (classes e nomeados), sem repetir. */
export function recordSeen(seen: SeenRecord | undefined, units: readonly Unit[]): SeenRecord {
  const classes = [...(seen?.classes ?? [])];
  const characters = [...(seen?.characters ?? [])];
  for (const u of units) {
    if (u.faction !== 'enemy') continue;
    if (!classes.includes(u.classDef.id)) classes.push(u.classDef.id);
    if (u.characterId && !characters.includes(u.characterId)) characters.push(u.characterId);
  }
  return { classes, characters };
}
