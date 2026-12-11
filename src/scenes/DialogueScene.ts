import Phaser from 'phaser';
import { DB } from '../data';
import { NARRATOR_ID } from '../data/characters';
import type { CharacterDef, DialogueLine, Mood } from '../data/types';
import { COLORS, CONTENT, FONT_TITLE, FONT_UI, GAME_HEIGHT, GAME_WIDTH, fs, fsize } from '../render/layout';
import { portraitTexture, resolveUnitTexture } from '../render/textures';
import type { PortraitFrame } from '../render/portrait-art';

interface DialogueData {
  lines: DialogueLine[];
  onDone: () => void;
}

/** Caixa de texto no pé da área livre (calculada a cada abertura: a tela muda com a orientação). */
let BOX = { x: 20, y: 384, w: 920, h: 140 };
const PORTRAIT = 152;
/** Escala inteira do retrato de 40 px dentro da moldura. */
const PORTRAIT_SCALE = 3;
const CHARS_PER_SECOND = 55;

/**
 * Cena sobreposta de diálogo: retrato, nome, texto com efeito de máquina de
 * escrever. Z/Enter/Espaço/clique avança; Esc pula tudo.
 */
export class DialogueScene extends Phaser.Scene {
  private lines: DialogueLine[] = [];
  private index = 0;
  private onDone: () => void = () => {};
  private body!: Phaser.GameObjects.Text;
  private nameText!: Phaser.GameObjects.Text;
  private namePlate!: Phaser.GameObjects.Rectangle;
  private portrait!: Phaser.GameObjects.Image;
  private portraitFrame!: Phaser.GameObjects.Rectangle;
  private hint!: Phaser.GameObjects.Text;
  private typing?: Phaser.Time.TimerEvent;
  /** Personagem e humor da fala atual (para animar boca e piscada). */
  private speaker?: CharacterDef;
  private mood: Mood = 'neutral';
  private nextBlink = 0;
  private animTick = 0;
  private fullText = '';
  private finished = false;

  constructor() {
    super('Dialogue');
  }

  create(data: DialogueData): void {
    this.lines = data.lines;
    this.onDone = data.onDone;
    this.index = 0;
    this.finished = false;
    const h = fsize(140);
    BOX = { x: CONTENT.x + 20, y: GAME_HEIGHT - h - 16, w: CONTENT.width - 40, h };

    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.35).setOrigin(0);
    this.portraitFrame = this.add.rectangle(0, BOX.y - PORTRAIT - 8, PORTRAIT, PORTRAIT, COLORS.panel, 0.95)
      .setOrigin(0).setStrokeStyle(3, COLORS.panelBorder);
    this.portrait = this.add.image(0, BOX.y - PORTRAIT / 2 - 8, '__DEFAULT').setScale(8);
    // Boca mexendo enquanto o texto é escrito; piscada de vez em quando.
    this.nextBlink = this.time.now + 2500;
    this.time.addEvent({ delay: 110, loop: true, callback: () => this.animatePortrait() });
    this.add.rectangle(BOX.x, BOX.y, BOX.w, BOX.h, COLORS.panel, 0.96).setOrigin(0).setStrokeStyle(3, COLORS.panelBorder);
    this.namePlate = this.add.rectangle(0, BOX.y - 18, 220, 30, 0x5c4630, 1).setOrigin(0, 0).setStrokeStyle(2, 0xffb347);
    this.nameText = this.add.text(0, BOX.y - 13, '', { fontFamily: FONT_TITLE, fontSize: fs(18), color: COLORS.accent, fontStyle: 'bold' });
    this.body = this.add.text(BOX.x + 22, BOX.y + 24, '', {
      fontFamily: FONT_UI, fontSize: fs(18), color: COLORS.text, lineSpacing: 8,
      wordWrap: { width: BOX.w - 44 },
    });
    this.hint = this.add.text(BOX.x + BOX.w - 16, BOX.y + BOX.h - 10, '▼  Z/Enter/clique · Esc pula', {
      fontFamily: FONT_UI, fontSize: fs(12), color: COLORS.textDim,
    }).setOrigin(1, 1);

    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (['Enter', 'KeyZ', 'Space'].includes(ev.code)) this.advance();
      else if (ev.code === 'Escape') this.finish();
    });
    this.input.on('pointerdown', () => this.advance());
    this.showLine();
  }

  /** Troca de orientação: reabre a partir da fala atual, no tamanho novo. */
  relayout(): void {
    if (this.finished) return;
    this.typing?.remove();
    this.scene.restart({ lines: this.lines.slice(this.index), onDone: this.onDone } satisfies DialogueData);
  }

  private showLine(): void {
    const line = this.lines[this.index];
    if (!line) {
      this.finish();
      return;
    }
    const narrator = line.speakerId === NARRATOR_ID;
    const ch = DB.characters[line.speakerId];
    const left = line.side === 'left';

    this.portrait.setVisible(!narrator && !!ch);
    this.portraitFrame.setVisible(!narrator && !!ch);
    this.namePlate.setVisible(!narrator);
    this.nameText.setVisible(!narrator);
    if (!narrator && ch) {
      const cls = DB.classes[ch.classId];
      const weapon = DB.weapons[ch.weaponId];
      const px = left ? BOX.x + 16 : BOX.x + BOX.w - PORTRAIT - 16;
      this.portraitFrame.setX(px);
      this.speaker = ch;
      this.mood = line.mood ?? 'neutral';
      const bust = portraitTexture(this, ch, this.mood);
      if (bust) {
        // Retrato de busto: escala inteira, apoiado na base da moldura.
        this.portrait.setTexture(bust).setScale(PORTRAIT_SCALE).setOrigin(0.5, 1)
          .setPosition(px + PORTRAIT / 2, BOX.y - 8 - 3).setFlipX(!left);
      } else {
        this.portrait.setTexture(resolveUnitTexture(this, cls.sprite, weapon.type, ch.villain ? 'enemy' : 'player', ch.id))
          .setScale(8).setOrigin(0.5).setPosition(px + PORTRAIT / 2, BOX.y - PORTRAIT / 2 - 8).setFlipX(!left);
      }
      const nx = left ? BOX.x + 16 : BOX.x + BOX.w - 236;
      this.namePlate.setX(nx);
      this.nameText.setX(nx + 12).setText(ch.name);
    } else {
      this.speaker = undefined;
      if (!narrator) this.nameText.setText(line.speakerId);
    }
    this.body.setFontStyle(narrator ? 'italic' : 'normal').setColor(narrator ? '#e6d3a8' : COLORS.text);

    this.fullText = line.text;
    this.body.setText('');
    this.hint.setVisible(false);
    this.typing?.remove();
    let shown = 0;
    this.typing = this.time.addEvent({
      delay: 1000 / CHARS_PER_SECOND,
      repeat: this.fullText.length - 1,
      callback: () => {
        shown++;
        this.body.setText(this.fullText.slice(0, shown));
        if (shown >= this.fullText.length) this.hint.setVisible(true);
      },
    });
  }

  /** Troca o quadro do retrato: boca aberta/fechada ao falar, olhos fechados ao piscar. */
  private animatePortrait(): void {
    const ch = this.speaker;
    if (!ch?.look || !this.portrait.visible) return;
    this.animTick++;
    const typing = this.body.text.length < this.fullText.length;
    let frame: PortraitFrame = 'base';
    if (typing) {
      frame = this.animTick % 2 === 0 ? 'talk' : 'base';
    } else if (this.time.now >= this.nextBlink) {
      frame = 'blink';
      if (this.time.now >= this.nextBlink + 130) this.nextBlink = this.time.now + Phaser.Math.Between(2800, 5200);
    }
    const key = portraitTexture(this, ch, this.mood, frame);
    if (key && this.portrait.texture.key !== key) this.portrait.setTexture(key);
  }

  private advance(): void {
    if (this.finished) return;
    if (this.body.text.length < this.fullText.length) {
      this.typing?.remove();
      this.body.setText(this.fullText);
      this.hint.setVisible(true);
      return;
    }
    this.index++;
    this.showLine();
  }

  private finish(): void {
    if (this.finished) return;
    this.finished = true;
    this.typing?.remove();
    const done = this.onDone;
    this.scene.stop();
    done();
  }
}

/** Mostra um diálogo por cima da cena atual e resolve quando terminar. */
export function runDialogue(scene: Phaser.Scene, lines: DialogueLine[]): Promise<void> {
  if (lines.length === 0) return Promise.resolve();
  return new Promise((resolve) => {
    scene.scene.launch('Dialogue', { lines, onDone: resolve } satisfies DialogueData);
    scene.scene.bringToTop('Dialogue');
  });
}
