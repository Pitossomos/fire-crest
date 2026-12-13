import type { ClassDef, MoveType, SaveData, StatKey, Stats, TerrainDef, WeaponType } from '../data/types';
import type { GameDatabase } from '../data';
import type { BattleState } from './battle-state';
import { BOND_THRESHOLDS } from './bonds';
import { PROMOTION_LEVEL } from './leveling';
import { CRIT_MULTIPLIER, DOUBLE_ATTACK_SPEED, EFFECTIVE_MULTIPLIER, TRIANGLE_DAMAGE, TRIANGLE_HIT } from './combat';
import { MAX_ITEMS } from './party';

/** Uma página da consulta (glossário, classes ou bestiário). */
export interface CodexEntry {
  id: string;
  title: string;
  subtitle?: string;
  /** Parágrafos. */
  body: string[];
  /** Personagem cujo retrato acompanha a página (chefes). */
  portraitId?: string;
}

export type CodexTab = 'terms' | 'classes' | 'bestiary';

/** Números das regras citados no glossário (`{NOME}` no texto). Lido na hora (campaign também importa este módulo). */
function rules(): Record<string, number> {
  return {
    TRIANGLE_HIT, TRIANGLE_DAMAGE, CRIT_MULTIPLIER, DOUBLE_ATTACK_SPEED, EFFECTIVE_MULTIPLIER, PROMOTION_LEVEL, MAX_ITEMS,
    BOND_C: BOND_THRESHOLDS[0], BOND_B: BOND_THRESHOLDS[1], BOND_A: BOND_THRESHOLDS[2],
  };
}

const TOPIC_NAME = { combate: 'Combate', atributos: 'Atributos', campanha: 'Campanha' } as const;
const STAT_NAMES: [StatKey, string][] = [
  ['hp', 'HP'], ['str', 'FOR'], ['mag', 'MAG'], ['skl', 'HAB'], ['spd', 'VEL'], ['lck', 'SOR'], ['def', 'DEF'], ['res', 'RES'],
];
const WEAPON_TYPE_NAME: Record<WeaponType, string> = {
  sword: 'espada', lance: 'lança', axe: 'machado', bow: 'arco', tome: 'tomo', light: 'luz', dark: 'trevas', staff: 'cajado', claw: 'garras',
};
const MOVE_NAME: Record<MoveType, string> = { foot: 'a pé', mounted: 'montado', armored: 'blindado' };
const TIER_NAME = ['', 'Classe básica', 'Classe promovida', 'Classe mestre'];

function fill(text: string, values: Record<string, number>): string {
  return text.replace(/\{([A-Z_]+)\}/g, (m, key: string) => (key in values ? String(values[key]) : m));
}

function statLine(s: Stats): string {
  return STAT_NAMES.map(([k, label]) => `${label} ${s[k]}`).join(' · ');
}

function terrainEntry(t: TerrainDef): CodexEntry {
  const body: string[] = [];
  if (t.moveCost === null) {
    body.push('Intransponível: ninguém atravessa nem para aqui.');
  } else {
    const special = Object.entries(t.costs ?? {})
      .map(([type, cost]) => `${MOVE_NAME[type as MoveType]}: ${cost === null ? 'não passa' : cost}`);
    body.push(`Custo de movimento ${t.moveCost}${special.length ? ` (${special.join(', ')})` : ''}.`);
    body.push(`DEF +${t.def} · esquiva ${t.avoid >= 0 ? '+' : ''}${t.avoid}.`);
    if (t.heal > 0) body.push(`Recupera ${t.heal}% do HP no início do turno.`);
    if (t.searchable) body.push('Pode ser investigado.');
  }
  return { id: `terrain:${t.id}`, title: t.name, subtitle: 'Terreno', body };
}

/** Termos do glossário: regras (com os números atuais) e todos os terrenos. */
export function glossaryEntries(db: GameDatabase): CodexEntry[] {
  const values = rules();
  const terms = db.glossary.map((g) => ({ id: g.id, title: g.title, subtitle: TOPIC_NAME[g.topic], body: g.text.map((t) => fill(t, values)) }));
  return [...terms, ...Object.values(db.terrain).map(terrainEntry)];
}

function classBody(c: ClassDef, db: GameDatabase): string[] {
  const body = [
    `Movimento ${c.move} (${MOVE_NAME[c.movement ?? 'foot']}) · armas: ${c.weaponTypes.map((w) => WEAPON_TYPE_NAME[w]).join(', ')}.`,
    `Atributos-base: ${statLine(c.baseStats)}.`,
  ];
  if (c.blurb) body.push(c.blurb);
  if (c.promotesTo?.length) {
    body.push(`Promove para ${c.promotesTo.map((id) => db.classes[id]?.name ?? id).join(' ou ')} a partir do nível ${PROMOTION_LEVEL}.`);
  }
  const from = Object.values(db.classes).filter((o) => o.promotesTo?.includes(c.id)).map((o) => o.name);
  if (from.length) body.push(`Vem de: ${from.join(', ')}.`);
  if (c.heavyArmor) body.push('Pode usar armaduras pesadas.');
  return body;
}

/** Todas as classes do jogo. */
export function classEntries(db: GameDatabase): CodexEntry[] {
  return Object.values(db.classes).map((c) => ({
    id: c.id,
    title: c.name,
    subtitle: c.isLord ? 'Classe do lorde' : TIER_NAME[c.tier ?? 1],
    body: classBody(c, db),
  }));
}

/** Armas com que uma classe inimiga aparece nas fases (só dados). */
function weaponsSeenFor(classId: string, db: GameDatabase): string[] {
  const names = new Set<string>();
  for (const stage of Object.values(db.stages)) {
    for (const p of [...stage.units, ...stage.events.flatMap((e) => e.spawns)]) {
      if (p.faction === 'enemy' && p.classId === classId && p.weaponId) names.add(db.weapons[p.weaponId]?.name ?? p.weaponId);
    }
  }
  return [...names];
}

/** Bestiário: só as classes inimigas e os chefes que o grupo já enfrentou. */
export function bestiaryEntries(save: SaveData | undefined, db: GameDatabase): CodexEntry[] {
  const out: CodexEntry[] = [];
  for (const id of save?.seen ?? []) {
    const boss = db.characters[id];
    if (boss) {
      const cls = db.classes[boss.classId];
      out.push({
        id,
        title: boss.name,
        subtitle: `${boss.title} · ${cls?.name ?? boss.classId}`,
        body: [boss.bio, `Nível ${boss.level} · ${db.weapons[boss.weaponId]?.name ?? boss.weaponId}.`, `Atributos: ${statLine(boss.stats)}.`],
        portraitId: id,
      });
      continue;
    }
    const cls = db.classes[id];
    if (!cls) continue; // conteúdo removido numa atualização do jogo
    const weapons = weaponsSeenFor(id, db);
    out.push({
      id,
      title: cls.name,
      subtitle: 'Inimigo',
      body: [
        ...classBody(cls, db).slice(0, 2),
        ...(weapons.length ? [`Visto com: ${weapons.join(', ')}.`] : []),
        `Crescimento médio: ${STAT_NAMES.map(([k, label]) => `${label} ${cls.growths[k]}%`).join(' · ')}.`,
      ],
    });
  }
  return out;
}

/** Lista `seen` do save somada aos inimigos (classes) e chefes desta batalha, sem repetir. */
export function seenAfterBattle(save: SaveData, state: BattleState): string[] {
  const seen = [...(save.seen ?? [])];
  const add = (id: string) => {
    if (!seen.includes(id)) seen.push(id);
  };
  for (const u of state.units) {
    if (u.faction !== 'enemy') continue;
    add(u.classDef.id);
    if (u.boss && u.characterId) add(u.characterId);
  }
  return seen;
}
