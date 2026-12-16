import type { SaveData } from '../data/types';
import { SAVE_VERSION } from '../core/campaign';

/** Chave do save do slot 1 (a mesma de antes dos slots: saves antigos aparecem nele). */
export const SAVE_KEY = 'fire-crest-save-v1';
/** Quantos slots de save há. */
export const SLOT_COUNT = 3;
/** Número de um slot (1 a `SLOT_COUNT`). */
export type SlotNumber = 1 | 2 | 3;
/** Chave que guarda o último slot jogado ("Continuar" usa ele). */
export const LAST_SLOT_KEY = 'fire-crest-slot';

/** Subconjunto de `Storage` (permite testar com um armazenamento em memória). */
export interface KeyValueStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

/** Armazenamento padrão: localStorage, ou nada se indisponível (modo privado, etc.). */
export function defaultStore(): KeyValueStore | undefined {
  try {
    return typeof localStorage === 'undefined' ? undefined : localStorage;
  } catch {
    return undefined;
  }
}

/** O número é de um slot válido? */
export function isSlot(n: unknown): n is SlotNumber {
  return Number.isInteger(n) && (n as number) >= 1 && (n as number) <= SLOT_COUNT;
}

/** Chave do save de um slot: o slot 1 fica na chave de antes. */
export function saveKeyFor(slot: SlotNumber): string {
  return slot === 1 ? SAVE_KEY : `${SAVE_KEY}-${slot}`;
}

/** Último slot jogado; 1 se nada foi gravado, se o valor é inválido ou sem armazenamento. */
export function lastSlot(store: KeyValueStore | undefined = defaultStore()): SlotNumber {
  try {
    const n = Number(store?.getItem(LAST_SLOT_KEY));
    return isSlot(n) ? n : 1;
  } catch {
    return 1;
  }
}

/** Anota o slot como o último jogado (silencioso se o armazenamento estiver bloqueado). */
export function rememberSlot(slot: SlotNumber, store: KeyValueStore | undefined = defaultStore()): void {
  try {
    store?.setItem(LAST_SLOT_KEY, String(slot));
  } catch {
    /* sem armazenamento: o "Continuar" volta ao slot 1 */
  }
}

const MODES = ['classic', 'casual'];

/**
 * Lê um save em texto (do armazenamento ou de um arquivo importado). Aplica a
 * migração dos saves antigos e devolve `undefined` para JSON quebrado, versão
 * desconhecida (inclusive futura) ou campos essenciais faltando.
 */
export function parseSave(text: string): SaveData | undefined {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return undefined;
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) return undefined;
  const d = data as Partial<SaveData> & { version?: unknown; seals?: number };
  const version = d.version;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1 || version > SAVE_VERSION) return undefined;
  if (!MODES.includes(d.mode as string) || typeof d.chapterId !== 'string'
    || typeof d.nextStageIndex !== 'number' || !Array.isArray(d.roster)) return undefined;
  // v1–v3 → v4: os Selos da Brasa saíram (promoção virou por nível) e o baú
  // ganhou armaduras. O resto é compatível.
  if (version <= 3) {
    const { seals: _dropped, ...rest } = d;
    const convoy = d.convoy ?? { items: [], weapons: [], armors: [] };
    return { ...(rest as SaveData), version: SAVE_VERSION, convoy: { items: convoy.items ?? [], weapons: convoy.weapons ?? [], armors: convoy.armors ?? [] } };
  }
  const c = d.convoy;
  if (!c || !Array.isArray(c.items) || !Array.isArray(c.weapons) || !Array.isArray(c.armors)) return undefined;
  return d as SaveData;
}

/** Lê o save de um slot (por padrão, o último jogado). */
export function loadSave(store: KeyValueStore | undefined = defaultStore(), slot: SlotNumber = lastSlot(store)): SaveData | undefined {
  try {
    const raw = store?.getItem(saveKeyFor(slot));
    return raw ? parseSave(raw) : undefined;
  } catch {
    return undefined;
  }
}

/** Grava o save num slot (por padrão, o último jogado). */
export function writeSave(data: SaveData, store: KeyValueStore | undefined = defaultStore(), slot: SlotNumber = lastSlot(store)): boolean {
  try {
    store?.setItem(saveKeyFor(slot), JSON.stringify(data));
    return store !== undefined;
  } catch {
    return false;
  }
}

export function clearSave(store: KeyValueStore | undefined = defaultStore(), slot: SlotNumber = lastSlot(store)): void {
  try {
    store?.removeItem(saveKeyFor(slot));
  } catch {
    /* sem armazenamento: nada a apagar */
  }
}
