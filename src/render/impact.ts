import Phaser from 'phaser';
import type { WeaponType } from '../data/types';
import { FONT_TITLE, FONT_UI, GAME_HEIGHT, GAME_WIDTH, MAP_AREA, SCALE, TILE, fs, fsize } from './layout';
import { MOTION } from './motion';

/**
 * Efeitos de impacto do combate: tremor, pausa no acerto, faíscas, poeira,
 * número de dano saltando, faixa de crítico, dissolução e brilhos.
 * Com animações reduzidas, sobram só os efeitos curtos e sem movimento de tela.
 */

const PX = 'fx-px';

/** Textura de 4×4 px branca usada pelas partículas (criada uma vez). */
function ensurePixel(scene: Phaser.Scene): string {
  if (!scene.textures.exists(PX)) {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 1);
    g.fillRect(0, 0, 4, 4);
    g.generateTexture(PX, 4, 4);
    g.destroy();
  }
  return PX;
}

const wait = (scene: Phaser.Scene, ms: number) => new Promise<void>((r) => scene.time.delayedCall(ms, () => r()));

/** Centro de um tile em coordenadas do mundo. */
export const tileCenter = (x: number, y: number) => ({ x: x * TILE + TILE / 2, y: y * TILE + TILE / 2 });

export function shake(scene: Phaser.Scene, strength: 'light' | 'heavy'): void {
  if (MOTION.reduced) return;
  scene.cameras.main.shake(strength === 'heavy' ? 240 : 110, strength === 'heavy' ? 0.011 : 0.004);
}

/** Pausa curta no instante do acerto: dá "peso" ao golpe. */
export function hitStop(scene: Phaser.Scene, ms: number): Promise<void> {
  return wait(scene, MOTION.reduced ? Math.min(ms, 40) : ms);
}

/** Cores das faíscas conforme a arma (fogo, luz, trevas ou aço). */
export function sparkColors(type: WeaponType, magic: boolean): number[] {
  if (type === 'light') return [0xfff6c2, 0xffe066, 0xffffff];
  if (type === 'dark') return [0xb48cff, 0x6a3dbd, 0xe0d0ff];
  if (type === 'tome' || magic) return [0xffb347, 0xff6b2a, 0xffe08a];
  if (type === 'claw') return [0xc9d1d9, 0x8b949e, 0xffffff];
  return [0xffffff, 0xffe08a, 0xffc94d];
}

function burst(scene: Phaser.Scene, x: number, y: number, count: number, config: Phaser.Types.GameObjects.Particles.ParticleEmitterConfig): void {
  const emitter = scene.add.particles(x, y, ensurePixel(scene), { ...config, emitting: false }).setDepth(76);
  emitter.explode(count);
  scene.time.delayedCall(1200, () => emitter.destroy());
}

export function sparks(scene: Phaser.Scene, tileX: number, tileY: number, colors: number[], big = false): void {
  const c = tileCenter(tileX, tileY);
  burst(scene, c.x, c.y - TILE * 0.1, MOTION.reduced ? 6 : big ? 26 : 14, {
    speed: { min: 60 * SCALE / 3, max: (big ? 260 : 180) * SCALE / 3 },
    angle: { min: 0, max: 360 },
    lifespan: { min: 180, max: big ? 520 : 380 },
    scale: { start: SCALE / 3, end: 0 },
    gravityY: 320,
    tint: colors,
  });
}

/** Poeira baixa (passos, recuo). */
export function dust(scene: Phaser.Scene, worldX: number, worldY: number): void {
  if (MOTION.reduced) return;
  burst(scene, worldX, worldY, 4, {
    speed: { min: 8, max: 28 },
    angle: { min: 200, max: 340 },
    lifespan: { min: 260, max: 420 },
    scale: { start: SCALE / 4, end: SCALE / 2 },
    alpha: { start: 0.55, end: 0 },
    tint: [0xb9a98f, 0x8f826d],
  });
}

/** Número de dano que salta e cai. */
export function damageNumber(scene: Phaser.Scene, tileX: number, tileY: number, damage: number, crit: boolean): Promise<void> {
  const c = tileCenter(tileX, tileY);
  const t = scene.add.text(c.x, c.y - TILE * 0.35, String(damage), {
    fontFamily: FONT_TITLE, fontSize: fs(crit ? 30 : 24), color: crit ? '#ffd34d' : '#ffffff',
    fontStyle: 'bold', stroke: crit ? '#7a1f10' : '#a3202a', strokeThickness: 6,
  }).setOrigin(0.5, 1).setDepth(77).setScale(0.3);
  return new Promise((resolve) => {
    scene.tweens.add({ targets: t, scale: 1, duration: 200, ease: 'Back.easeOut' });
    scene.tweens.add({
      targets: t, y: t.y - 18, duration: 180, ease: 'Quad.easeOut', yoyo: true, hold: 60,
      onComplete: () => {
        scene.tweens.add({
          targets: t, alpha: 0, y: t.y - 8, delay: 220, duration: 220,
          onComplete: () => { t.destroy(); resolve(); },
        });
      },
    });
  });
}

/**
 * Faixa de crítico: o fundo escurece, uma faixa diagonal entra com o nome
 * (e a fala) do atacante e a tela pisca em branco.
 */
export function critCutIn(scene: Phaser.Scene, name: string, line: string | undefined, color: number): Promise<void> {
  if (MOTION.reduced) {
    scene.cameras.main.flash(120, 255, 255, 255);
    return wait(scene, 160);
  }
  const shade = scene.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 1)
    .setOrigin(0).setScrollFactor(0).setDepth(88).setAlpha(0);
  const bandW = Math.max(MAP_AREA.width, MAP_AREA.height) * 1.6;
  const bandH = fsize(line ? 78 : 60);
  const band = scene.add.rectangle(0, 0, bandW, bandH, color, 0.95).setStrokeStyle(3, 0xffd34d);
  const title = scene.add.text(-bandW * 0.05, line ? -bandH * 0.18 : 0, `${name} — CRÍTICO!`, {
    fontFamily: FONT_TITLE, fontSize: fs(24), color: '#ffd34d', fontStyle: 'bold', stroke: '#1a1420', strokeThickness: 5,
  }).setOrigin(0.5);
  const parts: Phaser.GameObjects.GameObject[] = [band, title];
  if (line) {
    parts.push(scene.add.text(-bandW * 0.05, bandH * 0.24, `“${line}”`, {
      fontFamily: FONT_UI, fontSize: fs(15), color: '#f2e6d0', fontStyle: 'italic', stroke: '#1a1420', strokeThickness: 3,
    }).setOrigin(0.5));
  }
  const cx = MAP_AREA.x + MAP_AREA.width / 2;
  const cy = MAP_AREA.y + MAP_AREA.height / 2;
  const box = scene.add.container(cx - GAME_WIDTH, cy, parts).setScrollFactor(0, 0, true).setDepth(89).setRotation(-0.07);
  return new Promise((resolve) => {
    scene.tweens.add({ targets: shade, alpha: 0.5, duration: 140 });
    scene.tweens.add({
      targets: box, x: cx, duration: 170, ease: 'Cubic.easeOut',
      onComplete: () => {
        scene.time.delayedCall(line ? 900 : 600, () => {
          scene.tweens.add({ targets: box, x: cx + GAME_WIDTH, duration: 150, ease: 'Cubic.easeIn' });
          scene.tweens.add({
            targets: shade, alpha: 0, duration: 160, delay: 60,
            onComplete: () => {
              shade.destroy();
              box.destroy();
              scene.cameras.main.flash(110, 255, 255, 255);
              resolve();
            },
          });
        });
      },
    });
  });
}

/**
 * A unidade se desfaz em pixels nas próprias cores, que sobem e somem.
 * `left`/`top` são as coordenadas do mundo do canto do sprite.
 */
export function dissolve(scene: Phaser.Scene, image: Phaser.GameObjects.Image, left: number, top: number): Promise<void> {
  const key = image.texture.key;
  const src = image.texture.getSourceImage() as { width: number; height: number };
  const w = src.width;
  const h = src.height;
  const flip = image.flipX;
  const step = MOTION.reduced ? 2 : 1;
  const pixels: Phaser.GameObjects.Rectangle[] = [];
  for (let py = 0; py < h; py += step) {
    for (let px = 0; px < w; px += step) {
      const color = scene.textures.getPixel(px, py, key);
      if (!color || color.alpha === 0) continue;
      const sx = flip ? w - 1 - px : px;
      pixels.push(scene.add.rectangle(left + sx * SCALE + SCALE / 2, top + py * SCALE + SCALE / 2, SCALE * step, SCALE * step, color.color).setDepth(12));
    }
  }
  image.setVisible(false);
  if (!pixels.length) return Promise.resolve();
  return new Promise((resolve) => {
    let left2 = pixels.length;
    for (const p of pixels) {
      scene.tweens.add({
        targets: p,
        x: p.x + Phaser.Math.Between(-TILE / 3, TILE / 3),
        y: p.y - Phaser.Math.Between(TILE / 3, TILE * 1.2),
        alpha: 0,
        scale: 0.4,
        delay: Phaser.Math.Between(0, 320),
        duration: Phaser.Math.Between(420, 760),
        ease: 'Sine.easeOut',
        onComplete: () => {
          p.destroy();
          if (--left2 === 0) resolve();
        },
      });
    }
  });
}

/** Brilhos verdes subindo (cura). */
export function healSparkles(scene: Phaser.Scene, tileX: number, tileY: number): void {
  const c = tileCenter(tileX, tileY);
  burst(scene, c.x, c.y + TILE * 0.3, MOTION.reduced ? 6 : 16, {
    x: { min: -TILE * 0.35, max: TILE * 0.35 },
    speedY: { min: -30 * SCALE / 3, max: -80 * SCALE / 3 },
    speedX: { min: -6, max: 6 },
    lifespan: { min: 500, max: 850 },
    scale: { start: SCALE / 3, end: 0 },
    tint: [0x7cfc9a, 0xc8ffd4, 0xffffff],
  });
}

/** Coluna de luz dourada sobre a unidade (subiu de nível). */
export function levelUpColumn(scene: Phaser.Scene, tileX: number, tileY: number): Promise<void> {
  const c = tileCenter(tileX, tileY);
  const bottom = tileY * TILE + TILE;
  const col = scene.add.rectangle(c.x, bottom, TILE * 0.8, TILE * 3, 0xffd34d, 1).setOrigin(0.5, 1).setDepth(74)
    .setAlpha(0).setScale(0.15, 1).setBlendMode(Phaser.BlendModes.ADD);
  burst(scene, c.x, bottom - TILE * 0.2, MOTION.reduced ? 6 : 18, {
    x: { min: -TILE * 0.4, max: TILE * 0.4 },
    speedY: { min: -60 * SCALE / 3, max: -140 * SCALE / 3 },
    lifespan: { min: 400, max: 800 },
    scale: { start: SCALE / 3, end: 0 },
    tint: [0xffd34d, 0xfff6c2],
  });
  return new Promise((resolve) => {
    scene.tweens.add({
      targets: col, alpha: 0.6, scaleX: 1, duration: 220, ease: 'Quad.easeOut', yoyo: true, hold: 200,
      onComplete: () => { col.destroy(); resolve(); },
    });
  });
}
