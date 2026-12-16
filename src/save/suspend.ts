import type { SuspendData } from '../data/types';
import type { KeyValueStore, SlotNumber } from './save';
import { defaultStore, lastSlot } from './save';

/** Chave da batalha suspensa do slot 1 (a mesma de antes dos slots). */
export const SUSPEND_KEY = 'fire-crest-suspend-v1';

/** Chave da batalha suspensa de um slot, no mesmo padrão das chaves de save. */
export function suspendKeyFor(slot: SlotNumber): string {
  return slot === 1 ? SUSPEND_KEY : `${SUSPEND_KEY}-${slot}`;
}

/** Lê a batalha suspensa; JSON quebrado, versão errada ou armazenamento bloqueado viram `undefined`. */
export function loadSuspend(store: KeyValueStore | undefined = defaultStore(), slot: SlotNumber = lastSlot(store)): SuspendData | undefined {
  try {
    const raw = store?.getItem(suspendKeyFor(slot));
    if (!raw) return undefined;
    const data = JSON.parse(raw) as SuspendData;
    if (data?.version !== 1 || !Array.isArray(data.units) || typeof data.stageId !== 'string') return undefined;
    return data;
  } catch {
    return undefined;
  }
}

/** Grava a batalha suspensa (silencioso se o armazenamento estiver bloqueado ou cheio). */
export function writeSuspend(data: SuspendData, store: KeyValueStore | undefined = defaultStore(), slot: SlotNumber = lastSlot(store)): void {
  try {
    store?.setItem(suspendKeyFor(slot), JSON.stringify(data));
  } catch {
    // sem armazenamento: a batalha só não poderá ser retomada
  }
}

export function clearSuspend(store: KeyValueStore | undefined = defaultStore(), slot: SlotNumber = lastSlot(store)): void {
  try {
    store?.removeItem(suspendKeyFor(slot));
  } catch {
    /* sem armazenamento: nada a apagar */
  }
}
