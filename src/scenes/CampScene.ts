import Phaser from 'phaser';
import { BOND_RANKS, bondKey, pendingTalks, viewTalk } from '../core/bonds';
import { campSegment, campTalk } from '../core/camp';
import { currentStageId, isActiveMember, rosterClassId } from '../core/campaign';
import { DB } from '../data';
import type { RosterEntry, SaveData } from '../data/types';
import { COLORS, CONTENT, FONT_TITLE, FONT_UI, GAME_HEIGHT, GAME_WIDTH, fs, fsize } from '../render/layout';
import { MOTION } from '../render/motion';
import { music } from '../render/music';
import { playSfx } from '../render/sfx';
import { TextMenu, type TextMenuOption } from '../render/TextMenu';
import { resolveUnitTexture } from '../render/textures';
import { writeSave } from '../save/save';
import { runDialogue } from './DialogueScene';
import type { BattleData, CampData, GlossaryData, JourneyData, PartyData } from './scene-data';

/** Semente da escaramuça: `?seed=` na URL (testes) ou sorteada. */
function skirmishSeed(): number {
  try {
    const seed = new URLSearchParams(window.location.search).get('seed');
    if (seed) return Number(seed);
  } catch {
    /* sem URL: sorteia */
  }
  return Math.floor(Math.random() * 1_000_000_000);
}

/** Primeiro nome do herói, sem título. */
function shortName(id: string): string {
  const words = DB.characters[id].name.split(' ');
  return words.find((w) => !['Sir', 'Ser', 'Irmã'].includes(w)) ?? words[0];
}

/**
 * Acampamento entre as fases: céu estrelado, fogueira e o time sentado em
 * volta. Dá para conversar com os heróis, ver as conversas de laço liberadas,
 * gerenciar o time e seguir viagem (mapa da jornada → batalha).
 */
export class CampScene extends Phaser.Scene {
  /** Menu atual (lido por testes de ponta a ponta). */
  menu?: TextMenu;
  /** Passo atual do menu (lido por testes de ponta a ponta). */
  step = 'main';
  private save!: SaveData;
  private menuX = 0;
  private menuY = 0;
  private menuW = 0;
  private note?: Phaser.GameObjects.Text;
  private fireX = 0;
  private fireY = 0;

  constructor() {
    super('Camp');
  }

  /** Troca de orientação: redesenha no tamanho novo, com o save atual. */
  relayout(): void {
    if (this.save) this.scene.restart({ save: this.save } satisfies CampData);
  }

  create(data: CampData): void {
    this.save = data.save;
    this.step = 'main';
    music.play('camp');
    this.cameras.main.fadeIn(350);
    const wide = CONTENT.width >= 760;
    const scene = wide
      ? { x: CONTENT.x + CONTENT.width * 0.48, y: CONTENT.y + 60, w: CONTENT.width * 0.52 - 16, h: CONTENT.height - 90 }
      : { x: CONTENT.x + 8, y: CONTENT.y + 70, w: CONTENT.width - 16, h: Math.min(CONTENT.height * 0.42, 380) };

    this.drawSky();
    this.drawGround(scene);
    this.drawFire(scene);
    this.drawHeroes(scene);

    const cx = CONTENT.x + CONTENT.width / 2;
    // À esquerda, longe do botão ⚙ do canto.
    const left = CONTENT.x + 60;
    this.add.text(wide ? left : cx, CONTENT.y + 26, 'Acampamento', {
      fontFamily: FONT_TITLE, fontSize: '30px', color: COLORS.accent, fontStyle: 'bold',
    }).setOrigin(wide ? 0 : 0.5, 0.5);
    const nextId = currentStageId(this.save, DB);
    const next = nextId ? DB.stages[nextId] : undefined;
    const place = next ? DB.journey.find((n) => n.stageId === next.id)?.place : undefined;
    this.add.text(wide ? left : cx, CONTENT.y + 52, next ? `Próxima parada: ${place ?? next.name}` : 'O fim da estrada, por enquanto.', {
      fontFamily: FONT_UI, fontSize: fs(14), color: COLORS.textDim,
    }).setOrigin(wide ? 0 : 0.5, 0.5);

    this.menuX = wide ? CONTENT.x + 30 : CONTENT.x + 24;
    this.menuY = wide ? CONTENT.y + 110 : scene.y + scene.h + 34;
    this.menuW = wide ? scene.x - CONTENT.x - 50 : CONTENT.width - 48;
    if (wide) {
      // Fundo translúcido atrás do menu (as estrelas não atrapalham a leitura).
      this.add.rectangle(this.menuX - 16, this.menuY - 26, this.menuW + 20, CONTENT.y + CONTENT.height - this.menuY - 10, 0x0c0a14, 0.45)
        .setOrigin(0).setStrokeStyle(1, COLORS.panelBorder, 0.5);
    }
    this.note = this.add.text(cx, CONTENT.y + CONTENT.height - 14, '', {
      fontFamily: FONT_UI, fontSize: fs(14), color: '#ff9ec7', align: 'center', wordWrap: { width: CONTENT.width - 20 },
    }).setOrigin(0.5, 1).setDepth(20);
    this.mainMenu();
  }

  // --- Menus -----------------------------------------------------------------

  private alive(): RosterEntry[] {
    return this.save.roster.filter(isActiveMember);
  }

  private setMenu(step: string, options: TextMenuOption[], onPick: (id: string) => void, onCancel?: () => void): void {
    this.menu?.destroy();
    this.step = step;
    const narrow = CONTENT.width < 760;
    const spacing = fsize(narrow ? 34 : 32);
    this.menu = new TextMenu(this, this.menuX, this.menuY, options, onPick, spacing, {
      align: 'left', fontSize: narrow ? 17 : 18, width: this.menuW, onCancel,
    });
  }

  private mainMenu(): void {
    const pending = pendingTalks(this.save, DB).length;
    const nextId = currentStageId(this.save, DB);
    const options: TextMenuOption[] = [
      { id: 'talk', label: 'Conversar ao pé do fogo' },
      { id: 'bonds', label: pending > 0 ? `Laços ♥ (${pending} pronto${pending === 1 ? '' : 's'})` : 'Laços ♥ (nenhum pronto)', enabled: pending > 0 },
      { id: 'party', label: 'Time e comboio' },
      { id: 'skirmish', label: 'Escaramuça (treino)', enabled: this.alive().length > 0 },
      { id: 'glossary', label: 'Glossário e bestiário' },
    ];
    if (nextId) {
      const place = DB.journey.find((n) => n.stageId === nextId)?.place ?? DB.stages[nextId].name;
      options.push({ id: 'travel', label: `Seguir viagem: ${place}` });
    }
    options.push({ id: 'title', label: 'Salvar e voltar ao título' });
    this.setMenu('main', options, (id) => {
      if (id === 'talk') this.talkMenu();
      else if (id === 'bonds') this.bondsMenu();
      else if (id === 'party') this.leave(() => this.scene.start('Party', { save: this.save, returnTo: 'camp' } satisfies PartyData));
      else if (id === 'skirmish') this.leave(() => this.scene.start('Battle', { save: this.save, skirmish: skirmishSeed() } satisfies BattleData));
      else if (id === 'glossary') this.leave(() => this.scene.start('Glossary', { save: this.save, returnTo: 'camp' } satisfies GlossaryData));
      else if (id === 'travel') this.leave(() => this.scene.start('Journey', { save: this.save } satisfies JourneyData));
      else this.leave(() => this.scene.start('Title'));
    });
  }

  private talkMenu(): void {
    const segment = campSegment(this.save, DB);
    const options: TextMenuOption[] = this.alive()
      .filter((r) => campTalk(DB, r.characterId, segment))
      .map((r) => ({ id: r.characterId, label: DB.characters[r.characterId].name }));
    options.push({ id: 'back', label: 'Voltar' });
    this.setMenu('talk', options, (id) => {
      if (id === 'back') return this.mainMenu();
      const talk = campTalk(DB, id, segment);
      void this.showDialogue(talk?.lines ?? [], () => this.talkMenu());
    }, () => this.mainMenu());
  }

  private bondsMenu(): void {
    const pending = pendingTalks(this.save, DB);
    if (pending.length === 0) return this.mainMenu();
    const options: TextMenuOption[] = pending.map(({ bond, rank }) => ({
      id: bondKey(bond.a, bond.b),
      label: `${shortName(bond.a)} ♥ ${shortName(bond.b)} — conversa ${BOND_RANKS[rank]}`,
    }));
    options.push({ id: 'back', label: 'Voltar' });
    this.setMenu('bonds', options, (id) => {
      const item = pending.find(({ bond }) => bondKey(bond.a, bond.b) === id);
      if (!item) return this.mainMenu();
      void this.showDialogue(item.bond.talks[item.rank], () => {
        this.save = viewTalk(this.save, item.bond);
        writeSave(this.save);
        playSfx(this, 'levelup');
        this.heart();
        this.note?.setText(`Laço ${shortName(item.bond.a)} ♥ ${shortName(item.bond.b)} agora é ${BOND_RANKS[item.rank]}! Lado a lado na batalha, os dois lutam melhor.`);
        if (pendingTalks(this.save, DB).length > 0) this.bondsMenu();
        else this.mainMenu();
      });
    }, () => this.mainMenu());
  }

  /** Mostra um diálogo e, um instante depois de fechar, volta ao menu (sem herdar a tecla). */
  private async showDialogue(lines: Parameters<typeof runDialogue>[1], then: () => void): Promise<void> {
    this.menu?.destroy();
    this.menu = undefined;
    this.note?.setText('');
    await runDialogue(this, lines);
    this.time.delayedCall(120, then);
  }

  private leave(target: () => void): void {
    writeSave(this.save);
    this.cameras.main.fadeOut(300);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, target);
  }

  // --- Cenário ---------------------------------------------------------------

  private drawSky(): void {
    const g = this.add.graphics();
    g.fillGradientStyle(0x070a1c, 0x070a1c, 0x2a1a34, 0x2a1a34, 1).fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    const rand = new Phaser.Math.RandomDataGenerator(['camp']);
    for (let i = 0; i < 90; i++) {
      const star = this.add.rectangle(rand.between(0, GAME_WIDTH), rand.between(0, GAME_HEIGHT * 0.7), 2, 2, 0xfff4d6, rand.realInRange(0.3, 0.9));
      if (!MOTION.reduced && i % 3 === 0) {
        this.tweens.add({ targets: star, alpha: 0.1, duration: rand.between(900, 2600), yoyo: true, repeat: -1, delay: rand.between(0, 2000) });
      }
    }
    const mx = CONTENT.x + CONTENT.width - 60;
    const my = CONTENT.y + (CONTENT.width >= 760 ? 60 : 100);
    this.add.circle(mx, my, 26, 0xfff1c9, 0.12);
    this.add.circle(mx, my, 16, 0xfff1c9, 1);
    this.add.circle(mx + 6, my - 4, 14, 0x0c1024, 1);
  }

  private drawGround(r: { x: number; y: number; w: number; h: number }): void {
    const g = this.add.graphics();
    const groundY = r.y + r.h * 0.42;
    // Colinas e árvores ao fundo.
    g.fillStyle(0x10142a, 1);
    for (let hx = -GAME_WIDTH * 0.1; hx < GAME_WIDTH * 1.1; hx += r.w * 0.55) {
      g.fillEllipse(hx, groundY + 12, r.w * 0.8, r.h * (0.4 + ((hx / r.w) % 0.2)));
    }
    g.fillStyle(0x0b0e1e, 1);
    const tree = (tx: number, ty: number, s: number) => {
      g.fillTriangle(tx - s, ty, tx, ty - s * 2.6, tx + s, ty);
      g.fillTriangle(tx - s * 0.8, ty - s * 0.9, tx, ty - s * 3.2, tx + s * 0.8, ty - s * 0.9);
    };
    for (let tx = 14, i = 0; tx < GAME_WIDTH; tx += 46 + (i % 3) * 22, i++) tree(tx, groundY + 6, 10 + (i % 3) * 4);
    // Clareira iluminada pela fogueira.
    g.fillStyle(0x1b1712, 1).fillRect(0, groundY, GAME_WIDTH, GAME_HEIGHT - groundY);
    g.fillStyle(0x3a2a18, 0.85).fillEllipse(r.x + r.w / 2, r.y + r.h * 0.7, r.w * 0.95, r.h * 0.5);
    g.fillStyle(0x5a3e1e, 0.5).fillEllipse(r.x + r.w / 2, r.y + r.h * 0.7, r.w * 0.6, r.h * 0.3);
  }

  private drawFire(r: { x: number; y: number; w: number; h: number }): void {
    const x = r.x + r.w / 2;
    const y = r.y + r.h * 0.72;
    this.fireX = x;
    this.fireY = y;
    const glow = this.add.circle(x, y - 8, Math.min(r.w, r.h) * 0.42, 0xff8a1f, 0.13).setBlendMode(Phaser.BlendModes.ADD);
    // Pedras e lenha.
    const g = this.add.graphics().setDepth(y - 1);
    g.fillStyle(0x6b5a4a, 1);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.fillEllipse(x + Math.cos(a) * 24, y + 4 + Math.sin(a) * 8, 12, 8);
    }
    g.fillStyle(0x5a3416, 1);
    g.fillRect(x - 18, y - 2, 36, 6);
    g.fillStyle(0x7a4a22, 1);
    g.fillRect(x - 6, y - 8, 12, 14);
    // Chamas: três camadas que mudam de forma.
    const flame = (w: number, h: number, color: number) => this.add.triangle(x, y, 0, h, w, h, w / 2, 0, color).setOrigin(0.5, 1);
    const outer = flame(30, 40, 0xe8571c);
    const mid = flame(20, 29, 0xffa53a);
    const inner = flame(10, 16, 0xffe9a0);
    const flames = [outer, mid, inner];
    for (const f of flames) f.setPosition(x, y + 2).setDepth(y);
    glow.setDepth(y);
    if (MOTION.reduced) return;
    this.time.addEvent({
      delay: 110, loop: true, callback: () => {
        for (const [i, f] of flames.entries()) {
          f.setScale(0.85 + Math.random() * 0.3 - i * 0.03, 0.8 + Math.random() * 0.45);
          f.setX(x + (Math.random() - 0.5) * 3);
        }
        glow.setAlpha(0.1 + Math.random() * 0.06);
      },
    });
    this.time.addEvent({
      delay: 160, loop: true, callback: () => {
        const spark = this.add.rectangle(x + (Math.random() - 0.5) * 18, y - 18, 2, 2, Math.random() < 0.5 ? 0xffb347 : 0xffe08a).setDepth(y + 1);
        this.tweens.add({
          targets: spark, y: spark.y - 50 - Math.random() * 70, x: spark.x + (Math.random() - 0.5) * 40, alpha: 0,
          duration: 900 + Math.random() * 900, onComplete: () => spark.destroy(),
        });
      },
    });
  }

  /** Heróis vivos sentados em semicírculo atrás da fogueira, virados para ela. */
  private drawHeroes(r: { x: number; y: number; w: number; h: number }): void {
    const heroes = this.alive();
    const n = heroes.length;
    const rx = Math.min(r.w * 0.42, 60 + n * 22);
    const ry = Math.min(r.h * 0.26, 70);
    const scale = r.w < 420 ? 2 : 3;
    heroes.forEach((entry, i) => {
      // Ângulos de 200° a 340° (arco de trás) e o resto pela frente.
      const t = n === 1 ? 0.5 : i / (n - 1);
      const back = i % 2 === 0;
      const a = back ? Math.PI * (1.1 + t * 0.8) : Math.PI * (0.15 + t * 0.7);
      const hx = this.fireX + Math.cos(a) * rx;
      const hy = this.fireY - 6 + Math.sin(a) * ry;
      const ch = DB.characters[entry.characterId];
      const cls = DB.classes[rosterClassId(entry, DB)];
      const weapon = DB.weapons[entry.weaponId] ?? DB.weapons[ch.weaponId];
      const key = resolveUnitTexture(this, cls.sprite, weapon.type, 'player', ch.id);
      const img = this.add.image(hx, hy, key).setOrigin(0.5, 1).setScale(scale).setFlipX(hx > this.fireX).setDepth(hy);
      // Luz quente da fogueira de um lado.
      img.setTint(0xffd9b0);
      if (!MOTION.reduced) {
        this.tweens.add({ targets: img, scaleY: scale * 0.96, duration: 1400 + i * 130, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    });
  }

  /** Coração subindo da fogueira quando um laço sobe de nível. */
  private heart(): void {
    const h = this.add.text(this.fireX, this.fireY - 40, '♥', { fontFamily: FONT_UI, fontSize: '34px', color: '#ff6fa8' })
      .setOrigin(0.5).setDepth(1000);
    this.tweens.add({ targets: h, y: h.y - 70, alpha: 0, scale: 1.6, duration: 1400, ease: 'Sine.easeOut', onComplete: () => h.destroy() });
  }
}
