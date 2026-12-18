import type { ArmorDef, EpilogueDef, PairEpilogueDef, BattleQuotes, BondDef, BossTalk, CampTalk, ChapterDef, GlossaryTerm, JourneyNode, CharacterDef, ClassDef, ItemDef, StageDef, TerrainDef, WeaponDef } from './types';
import { CLASSES } from './classes';
import { WEAPONS } from './weapons';
import { TERRAIN } from './terrain';
import { CHARACTERS } from './characters';
import { ITEMS } from './items';
import { ARMORS } from './armors';
import { QUOTES } from './quotes';
import { BOSS_TALKS } from './boss-talks';
import { BONDS } from './bonds';
import { CAMP_TALKS } from './camp-talks';
import { JOURNEY } from './journey';
import { GLOSSARY } from './glossary';
import { EPILOGUES, PAIR_EPILOGUES, SEVEN_BEACONS } from './epilogues';
import { CHAPTER_1, CHAPTER_1_STAGES } from './chapter1';
import { CHAPTER_2, CHAPTER_2_STAGES } from './chapter2';
import { CHAPTER_3, CHAPTER_3_STAGES } from './chapter3';
import { CHAPTER_4, CHAPTER_4_STAGES } from './chapter4';
import { CHAPTER_5, CHAPTER_5_STAGES } from './chapter5';
import { CHAPTER_6, CHAPTER_6_STAGES } from './chapter6';
import { CHAPTER_7, CHAPTER_7_STAGES } from './chapter7';

/** Capítulos em ordem de jogo, com as respectivas fases. */
const CHAPTERS: { chapter: ChapterDef; stages: StageDef[] }[] = [
  { chapter: CHAPTER_1, stages: CHAPTER_1_STAGES },
  { chapter: CHAPTER_2, stages: CHAPTER_2_STAGES },
  { chapter: CHAPTER_3, stages: CHAPTER_3_STAGES },
  { chapter: CHAPTER_4, stages: CHAPTER_4_STAGES },
  { chapter: CHAPTER_5, stages: CHAPTER_5_STAGES },
  { chapter: CHAPTER_6, stages: CHAPTER_6_STAGES },
  { chapter: CHAPTER_7, stages: CHAPTER_7_STAGES },
];

/** Acesso somente-leitura a todas as definições estáticas do jogo. */
export interface GameDatabase {
  classes: Record<string, ClassDef>;
  weapons: Record<string, WeaponDef>;
  terrain: Record<string, TerrainDef>;
  characters: Record<string, CharacterDef>;
  items: Record<string, ItemDef>;
  armors: Record<string, ArmorDef>;
  stages: Record<string, StageDef>;
  chapters: Record<string, ChapterDef>;
  /** Ids dos capítulos em ordem. */
  chapterOrder: string[];
  /** Falas de batalha por herói. */
  quotes: Record<string, BattleQuotes>;
  bossTalks: BossTalk[];
  bonds: BondDef[];
  campTalks: CampTalk[];
  journey: JourneyNode[];
  /** Termos do glossário, na ordem de exibição. */
  glossary: GlossaryTerm[];
  /** Epílogos do fim do jogo, por herói. */
  epilogues: EpilogueDef[];
  /** Cenas extras do final para os laços no nível A. */
  pairEpilogues: PairEpilogueDef[];
  /** Os Sete Faróis, na ordem em que acendem. */
  beacons: string[];
}

export const DB: GameDatabase = {
  classes: CLASSES,
  weapons: WEAPONS,
  terrain: TERRAIN,
  characters: CHARACTERS,
  items: ITEMS,
  armors: ARMORS,
  stages: Object.fromEntries(CHAPTERS.flatMap((c) => c.stages).map((s) => [s.id, s])),
  chapters: Object.fromEntries(CHAPTERS.map((c) => [c.chapter.id, c.chapter])),
  chapterOrder: CHAPTERS.map((c) => c.chapter.id),
  quotes: QUOTES,
  bossTalks: BOSS_TALKS,
  bonds: BONDS,
  campTalks: CAMP_TALKS,
  journey: JOURNEY,
  glossary: GLOSSARY,
  epilogues: EPILOGUES,
  pairEpilogues: PAIR_EPILOGUES,
  beacons: SEVEN_BEACONS,
};

/** Busca por id lançando erro se não existir (falha cedo em dados inválidos). */
export function lookup<T>(table: Record<string, T>, id: string, what: string): T {
  const value = table[id];
  if (value === undefined) throw new Error(`${what} desconhecido: "${id}"`);
  return value;
}
