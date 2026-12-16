import type { SaveData } from '../data/types';
import { type KeyValueStore, SLOT_COUNT, type SlotNumber, clearSave, defaultStore, loadSave } from './save';
import { clearSuspend } from './suspend';

/** Um slot e o save dele (`undefined` se vazio ou ilegível). */
export interface SlotEntry {
  slot: SlotNumber;
  save?: SaveData;
}

/** Os slots em ordem, com o save de cada um. */
export function readSlots(store: KeyValueStore | undefined = defaultStore()): SlotEntry[] {
  return Array.from({ length: SLOT_COUNT }, (_, i) => {
    const slot = (i + 1) as SlotNumber;
    return { slot, save: loadSave(store, slot) };
  });
}

/** Apaga o save e a batalha suspensa do slot. */
export function deleteSlot(slot: SlotNumber, store: KeyValueStore | undefined = defaultStore()): void {
  clearSave(store, slot);
  clearSuspend(store, slot);
}

/** Texto do arquivo exportado (o próprio save, legível; `parseSave` lê de volta). */
export function exportSave(save: SaveData): string {
  return JSON.stringify(save, null, 2);
}

/** Nome do arquivo exportado de um slot. */
export function slotFileName(slot: SlotNumber): string {
  return `fire-crest-slot-${slot}.json`;
}
