import type { SuspendData } from '../data/types';
import type { KeyValueStore } from './save';
import { defaultStore } from './save';

export const SUSPEND_KEY = 'fire-crest-suspend-v1';

/** Lê a batalha suspensa; JSON quebrado, versão errada ou armazenamento bloqueado viram `undefined`. */
export function loadSuspend(store: KeyValueStore | undefined = defaultStore()): SuspendData | undefined {
  try {
    const raw = store?.getItem(SUSPEND_KEY);
    if (!raw) return undefined;
    const data = JSON.parse(raw) as SuspendData;
    if (data?.version !== 1 || !Array.isArray(data.units) || typeof data.stageId !== 'string') return undefined;
    return data;
  } catch {
    return undefined;
  }
}

/** Grava a batalha suspensa (silencioso se o armazenamento estiver bloqueado ou cheio). */
export function writeSuspend(data: SuspendData, store: KeyValueStore | undefined = defaultStore()): void {
  try {
    store?.setItem(SUSPEND_KEY, JSON.stringify(data));
  } catch {
    // sem armazenamento: a batalha só não poderá ser retomada
  }
}

export function clearSuspend(store: KeyValueStore | undefined = defaultStore()): void {
  try {
    store?.removeItem(SUSPEND_KEY);
  } catch {
    /* sem armazenamento: nada a apagar */
  }
}
