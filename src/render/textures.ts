import Phaser from 'phaser';
import type { ClassDef, Faction } from '../data/types';
import type { GameDatabase } from '../data';
import { TERRAIN_FRAMES, TERRAIN_VARIANTS, type UnitArtSpec, drawTerrain, drawUnit } from './art';
import type { PixelCanvas } from './pixel-canvas';
import type { CharacterDef, Mood } from '../data/types';
import { type PortraitFrame, drawPortrait } from './portrait-art';

function register(scene: Phaser.Scene, key: string, art: PixelCanvas): void {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, art.width, art.height);
  if (!tex) throw new Error(`Não foi possível criar a textura ${key}`);
  art.paint(tex.getContext());
  tex.refresh();
}

/** Chave da textura do terreno; quadros de animação além do primeiro ganham sufixo. */
export function terrainTextureKey(terrainId: string, variant: number, frame = 0): string {
  return `terrain_${terrainId}_${variant % TERRAIN_VARIANTS}${frame > 0 ? `_f${frame}` : ''}`;
}

/** Chave da textura; com `characterId`, a versão com o cabelo próprio do personagem. */
export function unitTextureKey(sprite: string, weaponType: string, faction: Faction, characterId?: string): string {
  return `${sprite}_${weaponType}_${faction}${characterId ? `_${characterId}` : ''}`;
}

/** Usa a textura do personagem (cabelo colorido) se existir; senão, a genérica da classe. */
export function resolveUnitTexture(
  scene: Phaser.Scene, sprite: string, weaponType: string, faction: Faction, characterId?: string,
): string {
  const own = characterId ? unitTextureKey(sprite, weaponType, faction, characterId) : undefined;
  return own && scene.textures.exists(own) ? own : unitTextureKey(sprite, weaponType, faction);
}

/** Especificação do desenho de uma classe (montada, promovida, camada herdada). */
export function artSpecFor(cls: ClassDef, weaponType: string, faction: Faction, hair?: string): UnitArtSpec {
  return {
    classId: cls.id,
    weaponType,
    faction,
    hair,
    mounted: cls.movement === 'mounted',
    promoted: (cls.tier ?? 1) > 1,
    master: (cls.tier ?? 1) > 2,
    layerOf: cls.artBase,
  };
}

/** Gera todas as texturas procedurais (terrenos + unidades por classe/arma/facção). */
export function generateTextures(scene: Phaser.Scene, db: GameDatabase): void {
  for (const id of Object.keys(db.terrain)) {
    for (let v = 0; v < TERRAIN_VARIANTS; v++) {
      for (let f = 0; f < (TERRAIN_FRAMES[id] ?? 1); f++) register(scene, terrainTextureKey(id, v, f), drawTerrain(id, v, f));
    }
  }
  for (const cls of Object.values(db.classes)) {
    for (const weaponType of cls.weaponTypes) {
      for (const faction of ['player', 'enemy', 'ally'] as const) {
        register(scene, unitTextureKey(cls.sprite, weaponType, faction), drawUnit(artSpecFor(cls, weaponType, faction)));
      }
    }
  }
  // Personagens com cabelo colorido ganham texturas próprias.
  for (const ch of Object.values(db.characters)) {
    if (!ch.hair) continue;
    const base = db.classes[ch.classId];
    // Classe original e a promovida (o cabelo acompanha a promoção).
    // Classe original e toda a árvore de promoção (o cabelo acompanha).
    const classes = [base];
    for (let i = 0; i < classes.length; i++) {
      for (const next of classes[i].promotesTo ?? []) if (!classes.includes(db.classes[next])) classes.push(db.classes[next]);
    }
    for (const cls of classes) {
      for (const weaponType of cls.weaponTypes) {
        for (const faction of ['player', 'enemy', 'ally'] as const) {
          register(scene, unitTextureKey(cls.sprite, weaponType, faction, ch.id), drawUnit(artSpecFor(cls, weaponType, faction, ch.hair)));
        }
      }
    }
  }
}

/** Textura do retrato (criada na primeira vez que é pedida). Sem `look`, retorna undefined. */
export function portraitTexture(scene: Phaser.Scene, ch: CharacterDef, mood: Mood = 'neutral', frame: PortraitFrame = 'base'): string | undefined {
  if (!ch.look) return undefined;
  const key = `portrait_${ch.id}_${mood}_${frame}`;
  register(scene, key, drawPortrait(ch.look, ch.hair, mood, frame));
  return key;
}
