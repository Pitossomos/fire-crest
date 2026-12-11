import type Phaser from 'phaser';
import { FONT_UI, MAP_AREA, TILE, fs, fsize } from './layout';

const FILL = 0xf2e6d0;
const BORDER = 0x5c4630;

/**
 * Balão de fala sobre uma unidade (falas curtas de batalha). Fica preso ao
 * mapa, dentro da área visível; some sozinho ou com tecla/clique.
 */
export function speechBubble(scene: Phaser.Scene, tileX: number, tileY: number, text: string, name?: string): Promise<void> {
  const pad = fsize(8);
  const label = scene.add.text(0, 0, name ? `${name}: ${text}` : text, {
    fontFamily: FONT_UI, fontSize: fs(13), color: '#1a1420', wordWrap: { width: fsize(210) },
  });
  if (name) label.setStyle({ fontStyle: 'bold' });
  const w = label.width + pad * 2;
  const h = label.height + pad * 2;
  const tail = fsize(8);

  // Área do mundo visível na câmera (o mapa começa na origem da área do mapa).
  const cam = scene.cameras.main;
  const viewLeft = cam.scrollX + MAP_AREA.x;
  const viewTop = cam.scrollY + MAP_AREA.y;
  const viewRight = viewLeft + MAP_AREA.width;
  const viewBottom = viewTop + MAP_AREA.height;

  const anchorX = tileX * TILE + TILE / 2;
  const above = tileY * TILE - h - tail - 2 >= viewTop;
  const top = above ? tileY * TILE - h - tail - 2 : (tileY + 1) * TILE + tail + 2;
  const left = Math.max(viewLeft + 4, Math.min(viewRight - w - 4, anchorX - w / 2));
  const clampedTop = Math.max(viewTop + 2, Math.min(viewBottom - h - 2, top));

  const g = scene.add.graphics();
  g.fillStyle(FILL, 0.97);
  g.lineStyle(2, BORDER, 1);
  g.fillRoundedRect(0, 0, w, h, 8);
  g.strokeRoundedRect(0, 0, w, h, 8);
  const tx = Math.max(10, Math.min(w - 10, anchorX - left));
  if (above) {
    g.fillTriangle(tx - 6, h - 1, tx + 6, h - 1, tx, h + tail);
    g.lineBetween(tx - 6, h, tx, h + tail);
    g.lineBetween(tx + 6, h, tx, h + tail);
  } else {
    g.fillTriangle(tx - 6, 1, tx + 6, 1, tx, -tail);
    g.lineBetween(tx - 6, 0, tx, -tail);
    g.lineBetween(tx + 6, 0, tx, -tail);
  }
  label.setPosition(pad, pad);
  const box = scene.add.container(left, clampedTop, [g, label]).setDepth(86).setAlpha(0).setScale(0.85);

  return new Promise((resolve) => {
    let done = false;
    const close = () => {
      if (done) return;
      done = true;
      scene.input.keyboard?.off('keydown', close);
      scene.input.off('pointerdown', close);
      scene.tweens.add({ targets: box, alpha: 0, duration: 140, onComplete: () => { box.destroy(); resolve(); } });
    };
    scene.tweens.add({ targets: box, alpha: 1, scale: 1, duration: 140, ease: 'Back.easeOut' });
    scene.time.delayedCall(250, () => {
      scene.input.keyboard?.on('keydown', close);
      scene.input.on('pointerdown', close);
    });
    scene.time.delayedCall(1300 + text.length * 28, close);
  });
}
