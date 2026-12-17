import Phaser from 'phaser';
import type { BattleMap } from '../core/battle-map';
import type { TimeOfDay } from '../data/types';
import { hash2 } from './pixel-canvas';
import { MAP_AREA, SCALE, TILE } from './layout';
import { MOTION } from './motion';

/**
 * Vida no mapa: cor da hora do dia, vinheta e luzes à noite, sombras de
 * nuvens, fumaça das chaminés e partículas soltas (vaga-lumes, folhas, poeira
 * dourada). Tudo leve, pensado para o celular; o que se move some com
 * animações reduzidas.
 */

/** Cor multiplicada sobre o mapa (e as unidades) em cada hora do dia. */
export const TIME_TINT: Record<TimeOfDay, number | undefined> = {
  dawn: 0xffd0bc,
  day: undefined,
  dusk: 0xffb486,
  night: 0x8494cc,
};

const LIT_TERRAIN = new Set(['house', 'fort', 'gate']);

function canvasTexture(scene: Phaser.Scene, key: string, size: number, draw: (ctx: CanvasRenderingContext2D) => void): string {
  if (!scene.textures.exists(key)) {
    const tex = scene.textures.createCanvas(key, size, size);
    if (tex) {
      draw(tex.getContext());
      tex.refresh();
    }
  }
  return key;
}

function radial(scene: Phaser.Scene, key: string, stops: [number, string][]): string {
  return canvasTexture(scene, key, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, color] of stops) g.addColorStop(at, color);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });
}

function cloudTexture(scene: Phaser.Scene): string {
  return canvasTexture(scene, 'fx-cloud', 128, (ctx) => {
    ctx.fillStyle = '#000';
    for (const [x, y, r] of [[40, 70, 26], [64, 58, 32], [90, 70, 24], [60, 80, 26], [78, 82, 20]]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function pixelTexture(scene: Phaser.Scene): string {
  if (!scene.textures.exists('fx-px')) {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 1);
    g.fillRect(0, 0, 4, 4);
    g.generateTexture('fx-px', 4, 4);
    g.destroy();
  }
  return 'fx-px';
}

export class Ambience {
  private readonly objects: Phaser.GameObjects.GameObject[] = [];
  private readonly tweens: Phaser.Tweens.Tween[] = [];

  constructor(private readonly scene: Phaser.Scene, map: BattleMap, time: TimeOfDay = 'day') {
    const w = map.width * TILE;
    const h = map.height * TILE;
    const tiles: { x: number; y: number; id: string }[] = [];
    for (let y = 0; y < map.height; y++) for (let x = 0; x < map.width; x++) tiles.push({ x, y, id: map.terrainAt({ x, y }).id });

    // Cor da hora do dia, por cima do terreno e das unidades (abaixo do cursor e dos painéis).
    const tint = TIME_TINT[time];
    if (tint !== undefined) {
      this.add(scene.add.rectangle(0, 0, w, h, tint, 1).setOrigin(0).setDepth(15).setBlendMode(Phaser.BlendModes.MULTIPLY));
    }

    if (time === 'night') {
      // Janelas acesas nas casas e fortalezas, piscando de leve.
      const glow = radial(scene, 'fx-glow', [[0, 'rgba(255,255,255,0.9)'], [0.35, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0)']]);
      for (const t of tiles.filter((t) => LIT_TERRAIN.has(t.id))) {
        const light = scene.add.image(t.x * TILE + TILE / 2, t.y * TILE + TILE * 0.55, glow)
          .setDisplaySize(TILE * 2.2, TILE * 2.2).setTint(0xffb347).setAlpha(0.45).setDepth(16)
          .setBlendMode(Phaser.BlendModes.ADD);
        this.add(light);
        if (!MOTION.reduced) {
          this.tween({ targets: light, alpha: 0.3, duration: 700 + hash2(t.x, t.y) * 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        }
      }
      // Vinheta: cantos escuros na área do mapa (presa à tela).
      const vignette = radial(scene, 'fx-vignette', [[0, 'rgba(0,0,0,0)'], [0.6, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.75)']]);
      this.add(scene.add.image(MAP_AREA.x + MAP_AREA.width / 2, MAP_AREA.y + MAP_AREA.height / 2, vignette)
        .setDisplaySize(MAP_AREA.width * 1.25, MAP_AREA.height * 1.35).setScrollFactor(0).setDepth(17));
    }

    // Fontes de luz (braseiros, Faróis acesos) brilham a qualquer hora, com o
    // halo do tamanho do raio que iluminam na névoa.
    const glow = radial(scene, 'fx-glow', [[0, 'rgba(255,255,255,0.9)'], [0.35, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0)']]);
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        const r = map.terrainAt({ x, y }).light;
        if (!r) continue;
        const light = scene.add.image(x * TILE + TILE / 2, y * TILE + TILE / 2, glow)
          .setDisplaySize(TILE * (1 + r), TILE * (1 + r)).setTint(0xffa040).setAlpha(0.35).setDepth(16)
          .setBlendMode(Phaser.BlendModes.ADD);
        this.add(light);
        if (!MOTION.reduced) {
          this.tween({ targets: light, alpha: 0.22, duration: 380 + hash2(x, y) * 400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        }
      }
    }

    if (MOTION.reduced) return;

    // Sombras de nuvens atravessando o mapa (não há sombra à noite).
    if (time !== 'night') {
      const cloud = cloudTexture(scene);
      const count = Math.max(2, Math.round((w * h) / (TILE * TILE * 70)));
      for (let i = 0; i < count; i++) {
        const size = TILE * (4 + hash2(i, 3) * 3);
        const img = scene.add.image(0, 0, cloud).setDisplaySize(size * 1.6, size).setAlpha(0.11).setDepth(5);
        const startX = -size * 1.6 + hash2(i, 7) * (w + size * 3.2);
        img.setPosition(startX, hash2(i, 5) * h);
        this.add(img);
        const speed = 9 + hash2(i, 9) * 8; // px por segundo
        const travel = () => {
          const from = img.x;
          const to = w + size * 1.6;
          this.tween({
            targets: img, x: to, duration: ((to - from) / speed) * 1000, ease: 'Linear',
            onComplete: () => {
              img.setPosition(-size * 1.6, Math.random() * h);
              travel();
            },
          });
        };
        travel();
      }
    }

    const px = pixelTexture(scene);
    // Fumaça das chaminés (no máximo 10 casas).
    for (const t of tiles.filter((t) => t.id === 'house').slice(0, 10)) {
      this.add(scene.add.particles(t.x * TILE + TILE * 0.7, t.y * TILE + TILE * 0.18, px, {
        frequency: 700 + hash2(t.x, t.y, 2) * 700,
        lifespan: 2200,
        speedY: { min: -10 * SCALE / 3, max: -20 * SCALE / 3 },
        speedX: { min: -3, max: 7 },
        scale: { start: SCALE / 3, end: SCALE * 1.1 },
        alpha: { start: time === 'night' ? 0.25 : 0.35, end: 0 },
        tint: time === 'night' ? 0x8a8494 : 0xd8d0c6,
        maxAliveParticles: 4,
      }).setDepth(14));
    }

    // Partículas soltas pelo mapa conforme a hora do dia.
    const zone = new Phaser.Geom.Rectangle(0, 0, w, h);
    const twinkle = { onUpdate: (_p: Phaser.GameObjects.Particles.Particle, _k: string, t: number) => Math.sin(t * Math.PI) };
    if (time === 'night') {
      this.add(scene.add.particles(0, 0, px, {
        emitZone: { type: 'random', source: zone } as Phaser.Types.GameObjects.Particles.ParticleEmitterRandomZoneConfig,
        frequency: 420, lifespan: 3200, speed: { min: 4, max: 14 }, angle: { min: 0, max: 360 },
        scale: SCALE / 4, tint: [0xd8ff7a, 0xfff2a0], alpha: twinkle, blendMode: Phaser.BlendModes.ADD,
        maxAliveParticles: 18,
      }).setDepth(18));
    } else if (time === 'dawn' || time === 'dusk') {
      this.add(scene.add.particles(0, 0, px, {
        emitZone: { type: 'random', source: zone } as Phaser.Types.GameObjects.Particles.ParticleEmitterRandomZoneConfig,
        frequency: 700, lifespan: 4000, speedX: { min: 3, max: 10 }, speedY: { min: -6, max: 2 },
        scale: SCALE / 5, tint: 0xffe6a8, alpha: { onUpdate: (_p: Phaser.GameObjects.Particles.Particle, _k: string, t: number) => 0.7 * Math.sin(t * Math.PI) },
        maxAliveParticles: 12,
      }).setDepth(16));
    } else if (tiles.some((t) => t.id === 'forest')) {
      // Folhas caindo de dia.
      this.add(scene.add.particles(0, 0, px, {
        emitZone: { type: 'random', source: new Phaser.Geom.Rectangle(0, -TILE, w, h * 0.6) } as Phaser.Types.GameObjects.Particles.ParticleEmitterRandomZoneConfig,
        frequency: 900, lifespan: 5000, speedX: { min: 6, max: 18 }, speedY: { min: 10, max: 22 },
        rotate: { min: 0, max: 360 }, scale: { start: SCALE / 4, end: SCALE / 5 },
        tint: [0x7fb24a, 0xc9b13a, 0x5d9a3c], alpha: { start: 0.9, end: 0 },
        maxAliveParticles: 8,
      }).setDepth(16));
    }
  }

  private add<T extends Phaser.GameObjects.GameObject>(o: T): T {
    this.objects.push(o);
    return o;
  }

  private tween(config: Phaser.Types.Tweens.TweenBuilderConfig): void {
    this.tweens.push(this.scene.tweens.add(config));
  }

  destroy(): void {
    for (const t of this.tweens) t.remove();
    for (const o of this.objects) o.destroy();
    this.tweens.length = 0;
    this.objects.length = 0;
  }
}
