import type { GameDatabase } from '../data';
import type { CampSegment, CampTalk, ChapterDef, JourneyNode, SaveData } from '../data/types';

/**
 * Acampamento e mapa da jornada: em que trecho da campanha o time está (para
 * as conversas da fogueira) e qual o caminho já percorrido.
 */

/** Fases concluídas do capítulo atual (todas, se o capítulo terminou). */
export function clearedInChapter(save: SaveData, db: GameDatabase): number {
  const chapter = db.chapters[save.chapterId];
  return chapter ? Math.min(save.nextStageIndex, chapter.stageIds.length) : 0;
}

/**
 * Trecho da campanha: começo ("a", até 2 fases vencidas no capítulo) ou fim
 * ("b") de cada capítulo. Capítulos sem conversas próprias usam o último trecho (c5).
 */
export function campSegment(save: SaveData, db: GameDatabase): CampSegment {
  const order = db.chapters[save.chapterId]?.order ?? 1;
  const half = clearedInChapter(save, db) <= 2 ? 'a' : 'b';
  return `c${Math.min(5, Math.max(1, order))}${half}` as CampSegment;
}

/** Conversa de acampamento de um herói no trecho atual. */
export function campTalk(db: GameDatabase, characterId: string, segment: CampSegment): CampTalk | undefined {
  return db.campTalks.find((t) => t.characterId === characterId && t.segment === segment);
}

/** Capítulos em ordem de campanha (seguindo `nextChapterId` a partir do primeiro). */
export function chapterChain(db: GameDatabase): ChapterDef[] {
  const first = Object.values(db.chapters).sort((a, b) => a.order - b.order)[0];
  const chain: ChapterDef[] = [];
  for (let c: ChapterDef | undefined = first; c && !chain.includes(c); c = c.nextChapterId ? db.chapters[c.nextChapterId] : undefined) {
    chain.push(c);
  }
  return chain;
}

/** Todas as fases da campanha, em ordem. */
export function campaignPath(db: GameDatabase): string[] {
  return chapterChain(db).flatMap((c) => c.stageIds);
}

export interface JourneyLeg {
  /** Pontos do mapa já percorridos (fases vencidas), em ordem. */
  visited: JourneyNode[];
  /** De onde o time parte (última fase vencida), se houver. */
  from?: JourneyNode;
  /** Próxima fase (destino), ou `undefined` se a campanha acabou. */
  to?: JourneyNode;
}

/** Trecho da viagem até a próxima fase do save. */
export function journeyLeg(save: SaveData, db: GameDatabase): JourneyLeg {
  const chapter = db.chapters[save.chapterId];
  // Capítulo ainda não ligado à campanha (em construção): segue depois do último ligado.
  const linked = campaignPath(db);
  const path = chapter && !linked.includes(chapter.stageIds[0]) ? [...linked, ...chapter.stageIds] : linked;
  const nextId = chapter?.stageIds[save.nextStageIndex];
  const done = nextId ? path.indexOf(nextId) : chapter ? path.indexOf(chapter.stageIds[chapter.stageIds.length - 1]) + 1 : 0;
  const node = (id: string) => db.journey.find((n) => n.stageId === id);
  const visited = path.slice(0, Math.max(0, done)).map(node).filter((n): n is JourneyNode => !!n);
  // O destino segue o caminho da campanha: no fim de um capítulo, é a 1ª fase do próximo.
  const to = path[Math.max(0, done)];
  return { visited, from: visited[visited.length - 1], to: to ? node(to) : undefined };
}
