/**
 * Partituras em texto (estilo tracker), puras e testáveis.
 *
 * Cada canal é uma sequência de fichas separadas por espaço; o passo é uma
 * colcheia. Fichas:
 *   - `C4`, `F#3`, `Bb2` — nota (com acidente opcional) e oitava; `:n` dura n passos (padrão 1);
 *   - `.` — pausa (também aceita `:n`);
 *   - `k`, `s`, `h` — bumbo, caixa e chimbal (só no canal de bateria);
 *   - `[ ... ]*n` — repete o trecho n vezes;
 *   - `|` — barra de compasso (ignorada; só ajuda a ler).
 */

import type { Drum, TrackDef, Voice } from '../data/music';

export type { Drum, TrackDef, Voice };
export const VOICES: Voice[] = ['lead', 'harmony', 'bass', 'drums'];

export interface ScoreEvent {
  step: number;
  len: number;
  voice: Voice;
  /** Frequência em Hz (notas). */
  freq?: number;
  /** Peça de bateria. */
  drum?: Drum;
}

export interface ParsedTrack {
  /** Eventos ordenados pelo passo. */
  events: ScoreEvent[];
  /** Tamanho total em passos (colcheias). */
  length: number;
  /** Duração de um passo, em segundos. */
  stepSeconds: number;
  loop: boolean;
}

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const NOTE_RE = /^([A-G])(#|b)?(-?\d)$/;

/** Frequência de uma nota como `A4` (440 Hz), `C#5` ou `Bb2`. */
export function noteFrequency(name: string): number {
  const m = NOTE_RE.exec(name);
  if (!m) throw new Error(`Nota inválida: "${name}"`);
  const semitone = SEMITONES[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  const midi = 12 * (Number(m[3]) + 1) + semitone;
  return 440 * 2 ** ((midi - 69) / 12);
}

/** Expande `[ ... ]*n` (aninhável) e remove barras de compasso. */
export function expandRepeats(src: string): string[] {
  const tokens = src.replace(/\[/g, ' [ ').replace(/\]\*(\d+)/g, ' ]*$1 ').split(/\s+/).filter((t) => t && t !== '|');
  const stack: string[][] = [[]];
  for (const t of tokens) {
    if (t === '[') {
      stack.push([]);
    } else if (/^\]\*\d+$/.test(t)) {
      if (stack.length < 2) throw new Error('"]" sem "[" correspondente');
      const body = stack.pop()!;
      const times = Number(t.slice(2));
      for (let i = 0; i < times; i++) stack[stack.length - 1].push(...body);
    } else {
      stack[stack.length - 1].push(t);
    }
  }
  if (stack.length !== 1) throw new Error('"[" sem "]*n" correspondente');
  return stack[0];
}

/** Converte um canal em eventos; devolve também o total de passos. */
export function parseChannel(src: string, voice: Voice): { events: ScoreEvent[]; length: number } {
  const events: ScoreEvent[] = [];
  let step = 0;
  for (const token of expandRepeats(src)) {
    const [head, lenStr] = token.split(':');
    const len = lenStr === undefined ? 1 : Number(lenStr);
    if (!Number.isInteger(len) || len < 1) throw new Error(`Duração inválida em "${token}"`);
    if (head === '.') {
      // pausa
    } else if (voice === 'drums') {
      if (head !== 'k' && head !== 's' && head !== 'h') throw new Error(`Bateria inválida: "${token}"`);
      events.push({ step, len, voice, drum: head });
    } else {
      events.push({ step, len, voice, freq: noteFrequency(head) });
    }
    step += len;
  }
  return { events, length: step };
}

/** Converte uma faixa inteira. Todos os canais precisam ter o mesmo tamanho. */
export function parseTrack(def: TrackDef): ParsedTrack {
  const events: ScoreEvent[] = [];
  let length = -1;
  for (const voice of VOICES) {
    const src = def.channels[voice];
    if (src === undefined) continue;
    const ch = parseChannel(src, voice);
    if (length >= 0 && ch.length !== length) {
      throw new Error(`Canal "${voice}" tem ${ch.length} passos; esperado ${length}`);
    }
    length = ch.length;
    events.push(...ch.events);
  }
  if (length <= 0) throw new Error('Faixa vazia');
  events.sort((a, b) => a.step - b.step);
  return { events, length, stepSeconds: 60 / def.bpm / 2, loop: def.loop };
}

/** Duração da faixa em segundos (uma passada). */
export function trackSeconds(t: ParsedTrack): number {
  return t.length * t.stepSeconds;
}
