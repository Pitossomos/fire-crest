import Phaser from 'phaser';
import { rosterClassId } from '../core/campaign';
import { journeyLeg } from '../core/camp';
import { DB } from '../data';
import { JOURNEY_HORIZON } from '../data/journey';
import type { JourneyNode, SaveData } from '../data/types';
import { COLORS, CONTENT, FONT_TITLE, FONT_UI, GAME_HEIGHT, GAME_WIDTH, fs } from '../render/layout';
import { MOTION } from '../render/motion';
import { music } from '../render/music';
import { resolveUnitTexture } from '../render/textures';
import type { JourneyData } from './scene-data';

/** Gerador pseudoaleatório simples com semente fixa (o mapa é sempre o mesmo). */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

const INK = 0x5a3d22;
const PAPER = 0xe9d6aa;
const PAPER_DARK = 0xd4ba86;
const SEA = 0x9db7b0;
const FOREST = 0x6c7f45;

/** Rio que desce das montanhas do norte até o mar (coordenadas relativas). */
const RIVER: [number, number][] = [[0.3, 0.03], [0.48, 0.09], [0.62, 0.21], [0.64, 0.31], [0.79, 0.36], [0.95, 0.39]];
/** Costa da Baía de Salgema, no canto noroeste (Capítulo 4), de norte a oeste. */
const BAY: [number, number][] = [[0.2, 0], [0.17, 0.025], [0.13, 0.035], [0.1, 0.05], [0.07, 0.07], [0.05, 0.1], [0.035, 0.14], [0.02, 0.18], [0, 0.2]];
const FORESTS: [number, number, number][] = [[0.43, 0.17, 0.07], [0.22, 0.38, 0.06], [0.62, 0.72, 0.05], [0.14, 0.76, 0.05], [0.33, 0.27, 0.04]];

/**
 * Mapa da jornada: pergaminho desenhado na hora, trilha pontilhada pelas fases
 * já vencidas e o Aren caminhando até a próxima. Depois de um cartão com o nome
 * da fase, a batalha começa (Enter, clique ou toque pula a espera).
 */
export class JourneyScene extends Phaser.Scene {
  private data0!: JourneyData;
  private going = false;
  private map = { x: 0, y: 0, w: 0, h: 0 };

  constructor() {
    super('Journey');
  }

  /** Troca de orientação: redesenha sem repetir a caminhada. */
  relayout(): void {
    if (this.data0 && !this.going) this.scene.restart({ ...this.data0, instant: true });
  }

  create(data: JourneyData): void {
    this.data0 = data;
    this.going = false;
    music.play('journey');
    this.cameras.main.fadeIn(300);
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x1a120c).setOrigin(0);

    const pad = 16;
    const top = CONTENT.y + 44;
    const cardH = 92;
    this.map = { x: CONTENT.x + pad, y: top, w: CONTENT.width - pad * 2, h: CONTENT.y + CONTENT.height - top - cardH - 12 };
    this.add.text(CONTENT.x + CONTENT.width / 2, CONTENT.y + 22, 'A Jornada', {
      fontFamily: FONT_TITLE, fontSize: '26px', color: COLORS.accent, fontStyle: 'bold',
    }).setOrigin(0.5);

    this.drawParchment();
    const leg = journeyLeg(data.save, DB);
    this.drawPath(leg.visited, leg.to);
    this.drawNodes(leg.visited, leg.to);
    this.drawCard(data.save, leg.to, top + this.map.h + 12, cardH);

    if (!leg.to) {
      this.armInput(() => this.leave(() => this.scene.start('Title')));
      return;
    }
    const walker = this.walker(data.save);
    const end = this.at(leg.to);
    const start = leg.from && !data.instant ? this.at(leg.from) : end;
    walker.setPosition(start.x, start.y);
    const dist = Phaser.Math.Distance.Between(start.x, start.y, end.x, end.y);
    const duration = dist < 1 ? 0 : Phaser.Math.Clamp(dist * 9, 900, 2000);
    if (duration > 0) {
      walker.setFlipX(end.x < start.x);
      this.tweens.add({ targets: walker, x: end.x, y: end.y, duration, ease: 'Sine.easeInOut' });
      if (!MOTION.reduced) {
        this.tweens.add({ targets: walker, scaleY: walker.scaleY * 0.92, duration: 140, yoyo: true, repeat: Math.floor(duration / 280) });
      }
    }
    this.time.delayedCall(duration + 2200, () => this.toBattle());
    this.armInput(() => this.toBattle());
  }

  /** Coordenadas de tela de um ponto relativo do mapa. */
  private at(n: { x: number; y: number }): { x: number; y: number } {
    return { x: this.map.x + n.x * this.map.w, y: this.map.y + n.y * this.map.h };
  }

  private drawParchment(): void {
    const { x, y, w, h } = this.map;
    const rand = seeded(7);
    const g = this.add.graphics();
    g.fillStyle(PAPER, 1).fillRect(x, y, w, h);
    // Manchas do papel.
    for (let i = 0; i < 70; i++) {
      g.fillStyle(PAPER_DARK, 0.25 + rand() * 0.25).fillCircle(x + rand() * w, y + rand() * h, 3 + rand() * 18);
    }
    // Mar a leste, com a costa recortada.
    const coast: Phaser.Math.Vector2[] = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const cx = 0.9 + 0.035 * Math.sin(t * 7 + 1) + 0.015 * Math.sin(t * 23);
      coast.push(new Phaser.Math.Vector2(x + cx * w, y + t * h));
    }
    g.fillStyle(SEA, 1);
    g.fillPoints([...coast, new Phaser.Math.Vector2(x + w, y + h), new Phaser.Math.Vector2(x + w, y)], true);
    g.lineStyle(2, INK, 0.7).strokePoints(coast, false);
    // Ondinhas no mar.
    g.lineStyle(1, INK, 0.35);
    for (let i = 0; i < 9; i++) {
      const wx = x + (0.95 + rand() * 0.03) * w;
      const wy = y + (0.05 + rand() * 0.9) * h;
      g.beginPath().arc(wx, wy, 4, Math.PI * 1.1, Math.PI * 1.9).strokePath();
    }
    // Montanhas ao norte e a oeste.
    const mountain = (mx: number, my: number, s: number) => {
      g.fillStyle(PAPER_DARK, 1).fillTriangle(mx - s, my, mx, my - s * 1.2, mx + s, my);
      g.lineStyle(1.5, INK, 0.8).strokeTriangle(mx - s, my, mx, my - s * 1.2, mx + s, my);
      g.lineStyle(1, INK, 0.5).lineBetween(mx, my - s * 1.2, mx + s * 0.35, my);
    };
    const ms = Math.max(6, Math.min(w, h) * 0.03);
    for (let i = 0; i < 4; i++) mountain(x + (0.06 + i * 0.07 + rand() * 0.02) * w, y + (0.08 + rand() * 0.03) * h, ms);
    for (let i = 0; i < 6; i++) mountain(x + (0.05 + rand() * 0.03) * w, y + (0.2 + i * 0.12) * h, ms * 0.9);
    // Baía de Salgema, a noroeste (por cima das montanhas da costa).
    const bay = BAY.map(([bx, by]) => new Phaser.Math.Vector2(x + bx * w, y + by * h));
    g.fillStyle(SEA, 1).fillPoints([new Phaser.Math.Vector2(x, y), ...bay], true);
    g.lineStyle(2, INK, 0.7).strokePoints(bay, false);
    // Rio.
    const river = RIVER.map(([rx, ry]) => new Phaser.Math.Vector2(x + rx * w, y + ry * h));
    const curve = new Phaser.Curves.Spline(river);
    g.lineStyle(3, 0x6f95a6, 0.9);
    curve.draw(g, 48);
    // Florestas: tufos de árvores.
    for (const [fx, fy, r] of FORESTS) {
      for (let i = 0; i < 14; i++) {
        const a = rand() * Math.PI * 2;
        const d = Math.sqrt(rand()) * r;
        const tx = x + (fx + Math.cos(a) * d) * w;
        const ty = y + (fy + Math.sin(a) * d * 0.8) * h;
        g.fillStyle(FOREST, 0.85).fillCircle(tx, ty, ms * 0.45);
        g.lineStyle(1, INK, 0.5).strokeCircle(tx, ty, ms * 0.45);
      }
    }
    // Pântano ao redor de Vessa.
    g.lineStyle(1, INK, 0.45);
    for (let i = 0; i < 12; i++) {
      const sx = x + (0.46 + rand() * 0.14) * w;
      const sy = y + (0.54 + rand() * 0.1) * h;
      g.lineBetween(sx, sy, sx + ms * 0.8, sy);
    }
    // Rosa dos ventos e moldura.
    const rx = x + w - 34;
    const ry = y + h - 34;
    g.fillStyle(INK, 0.8).fillTriangle(rx, ry - 20, rx - 5, ry, rx + 5, ry);
    g.fillStyle(PAPER_DARK, 1).fillTriangle(rx, ry + 20, rx - 5, ry, rx + 5, ry);
    g.lineStyle(1, INK, 0.8).strokeTriangle(rx, ry + 20, rx - 5, ry, rx + 5, ry).lineBetween(rx - 14, ry, rx + 14, ry);
    this.add.text(rx, ry - 30, 'N', { fontFamily: FONT_TITLE, fontSize: '13px', color: '#5a3d22' }).setOrigin(0.5);
    g.lineStyle(3, INK, 1).strokeRect(x, y, w, h);
    g.lineStyle(1, INK, 0.6).strokeRect(x + 5, y + 5, w - 10, h - 10);
    this.add.text(x + 14, y + h - 12, 'Reino de Solmarch', {
      fontFamily: FONT_TITLE, fontSize: fs(15), color: '#5a3d22', fontStyle: 'italic',
    }).setOrigin(0, 1).setAlpha(0.8);
  }

  private drawPath(visited: JourneyNode[], to?: JourneyNode): void {
    const all = DB.journey;
    const g = this.add.graphics();
    const dotted = (a: { x: number; y: number }, b: { x: number; y: number }, color: number, alpha: number) => {
      const len = Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y);
      const steps = Math.max(1, Math.floor(len / 7));
      g.fillStyle(color, alpha);
      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        g.fillCircle(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 1.6);
      }
    };
    const done = visited.length + (to ? 1 : 0);
    for (let i = 1; i < all.length; i++) {
      const walked = i < done;
      dotted(this.at(all[i - 1]), this.at(all[i]), walked ? 0x9a2a1a : INK, walked ? 0.95 : 0.3);
    }
    dotted(this.at(all[all.length - 1]), this.at(JOURNEY_HORIZON), INK, 0.25);
  }

  private drawNodes(visited: JourneyNode[], to?: JourneyNode): void {
    const style = { fontFamily: FONT_UI, fontSize: fs(11), color: '#3a2614' };
    for (const n of DB.journey) {
      const p = this.at(n);
      const isVisited = visited.includes(n);
      const isTarget = n === to;
      if (isTarget) {
        const ring = this.add.circle(p.x, p.y, 9).setStrokeStyle(2, 0xc8433a);
        if (!MOTION.reduced) this.tweens.add({ targets: ring, scale: 1.6, alpha: 0, duration: 900, repeat: -1 });
      }
      this.add.circle(p.x, p.y, isTarget ? 6 : 5, isVisited ? 0xff9a2e : isTarget ? 0xc8433a : PAPER)
        .setStrokeStyle(1.5, INK);
      if (isVisited) this.add.circle(p.x, p.y, 2, 0xffe6a0);
      if (isVisited || isTarget) {
        const label = this.add.text(p.x, p.y + 9, n.place, { ...style, fontStyle: isTarget ? 'bold' : 'normal' }).setOrigin(0.5, 0);
        // Mantém o nome dentro do pergaminho.
        const half = label.width / 2;
        label.setX(Phaser.Math.Clamp(p.x, this.map.x + half + 6, this.map.x + this.map.w - half - 6));
      }
    }
    const h = this.at(JOURNEY_HORIZON);
    this.add.circle(h.x, h.y, 5, PAPER).setStrokeStyle(1.5, INK, 0.5);
    const far = this.add.text(h.x, h.y + 9, `${JOURNEY_HORIZON.place}?`, { ...style, color: '#7a6040' }).setOrigin(0.5, 0);
    far.setX(Phaser.Math.Clamp(h.x, this.map.x + far.width / 2 + 6, this.map.x + this.map.w - far.width / 2 - 6));
  }

  private walker(save: SaveData): Phaser.GameObjects.Image {
    const entry = save.roster.find((r) => r.characterId === 'aren');
    const ch = DB.characters.aren;
    const cls = DB.classes[entry ? rosterClassId(entry, DB) : ch.classId];
    const weapon = DB.weapons[entry?.weaponId ?? ch.weaponId];
    const key = resolveUnitTexture(this, cls.sprite, weapon.type, 'player', 'aren');
    return this.add.image(0, 0, key).setOrigin(0.5, 0.9).setScale(2).setDepth(5);
  }

  private drawCard(save: SaveData, to: JourneyNode | undefined, y: number, h: number): void {
    const x = CONTENT.x + 16;
    const w = CONTENT.width - 32;
    this.add.rectangle(x, y, w, h, COLORS.panel, 0.96).setOrigin(0).setStrokeStyle(2, COLORS.panelBorder);
    const cx = x + w / 2;
    if (!to) {
      this.add.text(cx, y + h / 2, 'A jornada continua em breve...\n(Enter: voltar ao título)', {
        fontFamily: FONT_UI, fontSize: fs(16), color: COLORS.text, align: 'center',
      }).setOrigin(0.5);
      return;
    }
    const stage = DB.stages[to.stageId];
    const chapter = DB.chapters[stage.chapterId];
    this.add.text(cx, y + 18, `Capítulo ${chapter.order} · Fase ${stage.order}`, {
      fontFamily: FONT_UI, fontSize: fs(14), color: COLORS.textDim,
    }).setOrigin(0.5);
    const title = this.add.text(cx, y + 44, stage.name, {
      fontFamily: FONT_TITLE, fontSize: '26px', color: COLORS.accent, fontStyle: 'bold',
    }).setOrigin(0.5);
    for (let size = 26; title.width > w - 20 && size > 14; size--) title.setFontSize(size);
    const hint = this.add.text(cx, y + h - 14, `${to.place} · Enter ou toque para começar · ${save.mode === 'classic' ? 'Clássico' : 'Casual'}`, {
      fontFamily: FONT_UI, fontSize: fs(12), color: COLORS.textDim,
    }).setOrigin(0.5);
    if (hint.width > w - 12) hint.setText('Enter ou toque para começar');
  }

  /** Enter/Z/Espaço/Esc, clique ou toque (depois de um instante, para não pular sem querer). */
  private armInput(go: () => void): void {
    this.time.delayedCall(250, () => {
      this.input.keyboard?.on('keydown', (e: KeyboardEvent) => {
        if (['Enter', 'KeyZ', 'Space', 'Escape', 'KeyX', 'NumpadEnter'].includes(e.code)) go();
      });
      this.input.on('pointerdown', go);
    });
  }

  private toBattle(): void {
    this.leave(() => this.scene.start('Battle', { save: this.data0.save, seed: this.data0.seed }));
  }

  private leave(target: () => void): void {
    if (this.going) return;
    this.going = true;
    this.cameras.main.fadeOut(350);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, target);
  }
}
