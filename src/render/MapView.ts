import Phaser from 'phaser';
import type { BattleMap } from '../core/battle-map';
import { type Point, parseKey, pointKey } from '../core/grid';
import { hash2 } from './pixel-canvas';
import { COLORS, MAP_AREA, SCALE, TILE } from './layout';
import { type Scroll, clampScroll, screenToTile, scrollToCenter, scrollToShow } from './map-camera';
import { terrainTextureKey } from './textures';
import { TERRAIN_FRAMES } from './art';
import { MOTION } from './motion';

export type HighlightKind = 'move' | 'attack' | 'heal';

const HIGHLIGHT_COLOR: Record<HighlightKind, number> = {
  move: COLORS.move,
  attack: COLORS.attack,
  heal: COLORS.heal,
};

/** Desenha os tiles, os destaques de alcance, a prévia de caminho e o cursor. */
export class MapView {
  private readonly scene: Phaser.Scene;
  private readonly map: BattleMap;
  private readonly highlights: Phaser.GameObjects.Graphics;
  private readonly dangerLayer: Phaser.GameObjects.Graphics;
  private readonly pathLayer: Phaser.GameObjects.Graphics;
  private readonly cursor: Phaser.GameObjects.Graphics;
  /** Névoa atual (camada escura fora da visão); some em transição ao mudar. */
  private fogLayer?: Phaser.GameObjects.Graphics;
  /** Tiles escurecidos pela névoa e tiles da zona de perigo (lidos por testes de ponta a ponta). */
  fogTiles = 0;
  dangerTiles = 0;
  private cursorTween?: Phaser.Tweens.Tween;
  private scrollTween?: Phaser.Tweens.Tween;
  private animTimer?: Phaser.Time.TimerEvent;

  constructor(scene: Phaser.Scene, map: BattleMap) {
    this.scene = scene;
    this.map = map;
    const animated: { img: Phaser.GameObjects.Image; id: string; variant: number; frames: number; phase: number }[] = [];
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        const t = map.terrainAt({ x, y });
        const variant = Math.floor(hash2(x, y, 11) * 1000);
        const img = scene.add
          .image(x * TILE, y * TILE, terrainTextureKey(t.id, variant))
          .setOrigin(0)
          .setScale(SCALE)
          .setDepth(0);
        const frames = TERRAIN_FRAMES[t.id] ?? 1;
        if (frames > 1) {
          // Água ondula em diagonal; árvores balançam fora de compasso.
          const phase = t.id === 'forest' ? Math.floor(hash2(x, y, 23) * 7) : x + y;
          animated.push({ img, id: t.id, variant, frames, phase });
        }
      }
    }
    if (animated.length && !MOTION.reduced) {
      let tick = 0;
      this.animTimer = scene.time.addEvent({
        delay: 420, loop: true, callback: () => {
          tick++;
          for (const a of animated) {
            const slow = a.id === 'forest' ? Math.floor((tick + a.phase) / 3) : tick + a.phase;
            a.img.setTexture(terrainTextureKey(a.id, a.variant, slow % a.frames));
          }
        },
      });
    }
    this.dangerLayer = scene.add.graphics().setDepth(0.5);
    this.highlights = scene.add.graphics().setDepth(1);
    this.pathLayer = scene.add.graphics().setDepth(2);
    this.cursor = scene.add.graphics().setDepth(20);
    this.drawCursor();
    // A câmera rola livremente (os limites são calculados aqui, já que a
    // área do mapa pode começar depois da margem dos botões). Os painéis e as
    // margens ficam por cima, com scrollFactor 0.
    const cam = scene.cameras.main;
    cam.removeBounds();
    this.applyScroll({ x: cam.scrollX, y: cam.scrollY }, false);
  }

  private get pixelSize(): { w: number; h: number } {
    return { w: this.map.width * TILE, h: this.map.height * TILE };
  }

  /** O mapa é maior que a área visível (precisa de câmera)? */
  get scrolls(): boolean {
    return this.map.width * TILE > MAP_AREA.width || this.map.height * TILE > MAP_AREA.height;
  }

  /** Posição na tela (canto superior esquerdo do tile), considerando a rolagem. */
  toScreen(p: Point): { x: number; y: number } {
    const cam = this.scene.cameras.main;
    return { x: p.x * TILE - cam.scrollX, y: p.y * TILE - cam.scrollY };
  }

  private applyScroll(target: Scroll, animate: boolean): void {
    const cam = this.scene.cameras.main;
    const { w, h } = this.pixelSize;
    const s = clampScroll(target, w, h, MAP_AREA);
    if (s.x === cam.scrollX && s.y === cam.scrollY) return;
    this.scrollTween?.stop();
    if (!animate) {
      cam.setScroll(s.x, s.y);
      return;
    }
    this.scrollTween = this.scene.tweens.add({ targets: cam, scrollX: s.x, scrollY: s.y, duration: 140, ease: 'Sine.easeOut' });
  }

  /** Rola a câmera para que o tile fique visível com uma margem de tiles. */
  ensureVisible(p: Point, margin = 2, animate = true): void {
    const cam = this.scene.cameras.main;
    this.applyScroll(scrollToShow(p, { x: cam.scrollX, y: cam.scrollY }, MAP_AREA, TILE, margin * TILE), animate);
  }

  /** Centraliza a câmera no tile (início da fase, troca de layout ou zoom). */
  centerOn(p: Point): void {
    this.applyScroll(scrollToCenter(p, MAP_AREA, TILE), false);
  }

  static toPixel(p: Point): { x: number; y: number } {
    return { x: p.x * TILE, y: p.y * TILE };
  }

  /** Converte coordenadas de tela em tile (ou null fora da área do mapa ou do mapa). */
  toTile(screenX: number, screenY: number): Point | null {
    const cam = this.scene.cameras.main;
    const p = screenToTile(screenX, screenY, { x: cam.scrollX, y: cam.scrollY }, MAP_AREA, TILE);
    return p && this.map.inBounds(p) ? p : null;
  }

  showRanges(move: Point[], attack: Point[], attackKind: HighlightKind = 'attack'): void {
    this.highlights.clear();
    this.fillTiles(attack, HIGHLIGHT_COLOR[attackKind], 0.38);
    this.fillTiles(move, HIGHLIGHT_COLOR.move, 0.42);
  }

  /**
   * Zona de perigo: tiles que os inimigos alcançam, em vermelho translúcido com
   * contorno só na borda da área (fica por baixo dos alcances de seleção).
   * `undefined` apaga.
   */
  showDanger(keys: ReadonlySet<string> | undefined): void {
    const g = this.dangerLayer;
    g.clear();
    this.dangerTiles = keys?.size ?? 0;
    if (!keys || keys.size === 0) return;
    g.fillStyle(COLORS.danger, 0.24);
    g.lineStyle(2, COLORS.danger, 0.85);
    for (const key of keys) {
      const p = parseKey(key);
      const x = p.x * TILE;
      const y = p.y * TILE;
      g.fillRect(x, y, TILE, TILE);
      const edge = (dx: number, dy: number) => !keys.has(pointKey({ x: p.x + dx, y: p.y + dy }));
      if (edge(0, -1)) g.lineBetween(x, y + 1, x + TILE, y + 1);
      if (edge(0, 1)) g.lineBetween(x, y + TILE - 1, x + TILE, y + TILE - 1);
      if (edge(-1, 0)) g.lineBetween(x + 1, y, x + 1, y + TILE);
      if (edge(1, 0)) g.lineBetween(x + TILE - 1, y, x + TILE - 1, y + TILE);
    }
  }

  /**
   * Névoa do Cinzento: escurece os tiles fora de `visible` (ausente = sem
   * névoa). As bordas da visão ficam numa penumbra mais clara. A troca é um
   * esmaecimento curto (instantânea com animações reduzidas).
   */
  showFog(visible: ReadonlySet<string> | undefined): void {
    const old = this.fogLayer;
    this.fogLayer = undefined;
    this.fogTiles = 0;
    if (visible) {
      const g = this.scene.add.graphics().setDepth(0.45);
      for (let y = 0; y < this.map.height; y++) {
        for (let x = 0; x < this.map.width; x++) {
          if (visible.has(pointKey({ x, y }))) continue;
          const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => visible.has(pointKey({ x: x + dx, y: y + dy })));
          g.fillStyle(COLORS.fog, edge ? 0.42 : 0.7);
          g.fillRect(x * TILE, y * TILE, TILE, TILE);
          this.fogTiles++;
        }
      }
      this.fogLayer = g;
      if (old && !MOTION.reduced) {
        g.setAlpha(0);
        this.scene.tweens.add({ targets: g, alpha: 1, duration: 260 });
      }
    }
    if (!old) return;
    if (MOTION.reduced) {
      old.destroy();
      return;
    }
    this.scene.tweens.add({ targets: old, alpha: 0, duration: 260, onComplete: () => old.destroy() });
  }

  clearRanges(): void {
    this.highlights.clear();
    this.pathLayer.clear();
  }

  showPath(path: Point[]): void {
    this.pathLayer.clear();
    if (path.length < 2) return;
    this.pathLayer.lineStyle(6, 0xffffff, 0.85);
    this.pathLayer.beginPath();
    path.forEach((p, i) => {
      const cx = p.x * TILE + TILE / 2;
      const cy = p.y * TILE + TILE / 2;
      if (i === 0) this.pathLayer.moveTo(cx, cy);
      else this.pathLayer.lineTo(cx, cy);
    });
    this.pathLayer.strokePath();
    const end = path[path.length - 1];
    this.pathLayer.fillStyle(0xffffff, 0.95);
    this.pathLayer.fillCircle(end.x * TILE + TILE / 2, end.y * TILE + TILE / 2, 7);
  }

  clearPath(): void {
    this.pathLayer.clear();
  }

  moveCursor(p: Point): void {
    this.cursor.setPosition(p.x * TILE, p.y * TILE);
  }

  setCursorVisible(visible: boolean): void {
    this.cursor.setVisible(visible);
  }

  private fillTiles(tiles: Point[], color: number, alpha: number): void {
    this.highlights.fillStyle(color, alpha);
    this.highlights.lineStyle(1, color, Math.min(1, alpha + 0.35));
    for (const t of tiles) {
      this.highlights.fillRect(t.x * TILE + 1, t.y * TILE + 1, TILE - 2, TILE - 2);
      this.highlights.strokeRect(t.x * TILE + 1, t.y * TILE + 1, TILE - 2, TILE - 2);
    }
  }

  /** Cursor: quatro cantos dourados pulsando. */
  private drawCursor(): void {
    const g = this.cursor;
    const len = 12;
    const w = 4;
    g.fillStyle(COLORS.cursor, 1);
    for (const [cx, cy] of [[0, 0], [TILE, 0], [0, TILE], [TILE, TILE]]) {
      const sx = cx === 0 ? 0 : -len;
      const sy = cy === 0 ? 0 : -w;
      g.fillRect(cx + sx, cy + sy, len, w);
      g.fillRect(cx + (cx === 0 ? 0 : -w), cy + (cy === 0 ? 0 : -len), w, len);
    }
    this.cursorTween = this.scene.tweens.add({
      targets: g, alpha: 0.55, duration: 550, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });
  }

  destroy(): void {
    this.animTimer?.remove();
    this.cursorTween?.stop();
    this.scrollTween?.stop();
  }
}
