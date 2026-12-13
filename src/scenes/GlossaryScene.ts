import Phaser from 'phaser';
import { type CodexEntry, type CodexTab, bestiaryEntries, classEntries, glossaryEntries } from '../core/codex';
import { DB } from '../data';
import { COLORS, CONTENT, FONT_TITLE, FONT_UI, fs, fsize } from '../render/layout';
import { scrollWindow } from '../render/menu-geometry';
import { playSfx } from '../render/sfx';
import { portraitTexture } from '../render/textures';
import { loadSave } from '../save/save';
import type { CampData, GlossaryData } from './scene-data';

const TABS: [CodexTab, string][] = [['terms', 'Termos'], ['classes', 'Classes'], ['bestiary', 'Bestiário']];

/**
 * Consulta: glossário de regras e terrenos, todas as classes e o bestiário
 * (só o que o grupo já enfrentou). Abas com ←/→ (ou toque), lista com ↑/↓
 * (ou toque) e Esc/✕ para voltar. Em paisagem, lista à esquerda e página à
 * direita; em retrato, lista em cima e página embaixo.
 */
export class GlossaryScene extends Phaser.Scene {
  /** Aba, entradas e seleção atuais (lidos por testes de ponta a ponta). */
  tab: CodexTab = 'terms';
  entries: CodexEntry[] = [];
  index = 0;
  private data0!: GlossaryData;
  private listObjects: Phaser.GameObjects.GameObject[] = [];
  private detailObjects: Phaser.GameObjects.GameObject[] = [];
  private tabTexts: Phaser.GameObjects.Text[] = [];
  private tabLine?: Phaser.GameObjects.Rectangle;
  private list = { x: 0, y: 0, w: 0, h: 0, row: 30 };
  private detail = { x: 0, y: 0, w: 0, h: 0 };
  private rowHits: { y: number; i: number }[] = [];
  private tabHits: { x: number; w: number; tab: CodexTab }[] = [];
  private tabY = 0;
  private leaving = false;

  constructor() {
    super('Glossary');
  }

  /** Troca de orientação: redesenha na mesma aba e seleção. */
  relayout(): void {
    if (this.data0) this.scene.restart({ ...this.data0, tab: this.tab, index: this.index } satisfies GlossaryData);
  }

  create(data: GlossaryData): void {
    this.data0 = data;
    this.leaving = false;
    this.cameras.main.fadeIn(250);
    const wide = CONTENT.width >= 760;
    const cx = CONTENT.x + CONTENT.width / 2;
    this.add.text(cx, CONTENT.y + 24, 'Consulta', {
      fontFamily: FONT_TITLE, fontSize: fs(30), color: COLORS.accent,
    }).setOrigin(0.5);

    // Abas
    this.tabY = CONTENT.y + 64;
    this.tabTexts = [];
    this.tabHits = [];
    const tabW = Math.min(170, (CONTENT.width - 16) / 3);
    TABS.forEach(([id, label], i) => {
      const x = cx + (i - 1) * tabW;
      const t = this.add.text(x, this.tabY, label, { fontFamily: FONT_UI, fontSize: fs(wide ? 19 : 17), color: COLORS.text }).setOrigin(0.5);
      this.tabTexts.push(t);
      this.tabHits.push({ x: x - tabW / 2, w: tabW, tab: id });
    });
    this.tabLine = this.add.rectangle(0, this.tabY + 15, 10, 2, 0xffb347);

    const top = this.tabY + 26;
    const bottom = CONTENT.y + CONTENT.height - 30;
    const row = fsize(wide ? 30 : 32);
    if (wide) {
      const lw = Math.round(CONTENT.width * 0.36);
      this.list = { x: CONTENT.x + 24, y: top + 10, w: lw, h: bottom - top - 10, row };
      this.detail = { x: CONTENT.x + 24 + lw + 24, y: top + 10, w: CONTENT.width - lw - 72, h: bottom - top - 10 };
    } else {
      const lh = Math.round((bottom - top) * 0.4);
      this.list = { x: CONTENT.x + 16, y: top + 6, w: CONTENT.width - 32, h: lh, row };
      this.detail = { x: CONTENT.x + 16, y: top + lh + 18, w: CONTENT.width - 32, h: bottom - top - lh - 24 };
    }
    this.add.rectangle(this.detail.x - 10, this.detail.y - 8, this.detail.w + 20, this.detail.h + 12, COLORS.panel, 0.85)
      .setOrigin(0, 0).setStrokeStyle(2, COLORS.panelBorder);

    this.add.text(cx, CONTENT.y + CONTENT.height - 12, wide
      ? '←/→: abas · ↑/↓: escolher · Esc: voltar'
      : 'Toque nas abas e na lista · ✕: voltar', {
      fontFamily: FONT_UI, fontSize: fs(13), color: COLORS.textDim,
    }).setOrigin(0.5);

    this.input.keyboard?.on('keydown', this.onKey, this);
    this.input.on('pointerdown', this.onPointer, this);
    this.input.on('wheel', (_p: unknown, _o: unknown, _dx: number, dy: number) => this.move(dy > 0 ? 1 : -1));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.input.keyboard?.off('keydown', this.onKey, this);
      this.input.off('pointerdown', this.onPointer, this);
      this.input.off('wheel');
    });

    this.showTab(data.tab ?? 'terms', data.index ?? 0);
  }

  private entriesFor(tab: CodexTab): CodexEntry[] {
    if (tab === 'terms') return glossaryEntries(DB);
    if (tab === 'classes') return classEntries(DB);
    return bestiaryEntries(this.data0.save ?? loadSave(), DB);
  }

  private showTab(tab: CodexTab, index = 0): void {
    this.tab = tab;
    this.entries = this.entriesFor(tab);
    this.index = Math.max(0, Math.min(index, this.entries.length - 1));
    TABS.forEach(([id], i) => {
      const label = TABS[i][1] + (id === 'bestiary' ? ` (${this.entriesFor('bestiary').length})` : '');
      this.tabTexts[i].setText(label).setColor(id === tab ? COLORS.accent : COLORS.textDim);
      if (id === tab) this.tabLine?.setPosition(this.tabTexts[i].x, this.tabY + this.tabTexts[i].height / 2 + 2).setSize(this.tabTexts[i].width, 2);
    });
    this.drawList();
    this.drawDetail();
  }

  private drawList(): void {
    for (const o of this.listObjects) o.destroy();
    this.listObjects = [];
    this.rowHits = [];
    const { x, y, w, h, row } = this.list;
    if (this.entries.length === 0) return;
    const visible = Math.max(3, Math.floor(h / row));
    const { start, end } = scrollWindow(this.entries.length, this.index, visible);
    for (let i = start; i < end; i++) {
      const ry = y + (i - start) * row + row / 2;
      const selected = i === this.index;
      this.listObjects.push(this.add.text(x, ry, `${selected ? '▶ ' : '  '}${this.entries[i].title}`, {
        fontFamily: FONT_UI, fontSize: fs(16), color: selected ? COLORS.accent : COLORS.text,
      }).setOrigin(0, 0.5));
      this.rowHits.push({ y: ry, i });
    }
    if (start > 0) this.listObjects.push(this.add.text(x + w - 8, y, '▲', { fontFamily: FONT_UI, fontSize: fs(13), color: COLORS.textDim }).setOrigin(1, 0));
    if (end < this.entries.length) {
      this.listObjects.push(this.add.text(x + w - 8, y + visible * row, '▼', { fontFamily: FONT_UI, fontSize: fs(13), color: COLORS.textDim }).setOrigin(1, 1));
    }
  }

  private drawDetail(): void {
    for (const o of this.detailObjects) o.destroy();
    this.detailObjects = [];
    const { x, y, w } = this.detail;
    const e = this.entries[this.index];
    if (!e) {
      this.detailObjects.push(this.add.text(x, y, 'Nenhum inimigo enfrentado ainda.\n\nVença uma fase para registrar aqui as classes e os chefes que estavam nela.', {
        fontFamily: FONT_UI, fontSize: fs(15), color: COLORS.textDim, wordWrap: { width: w },
      }));
      return;
    }
    let textX = x;
    let textW = w;
    const ch = e.portraitId ? DB.characters[e.portraitId] : undefined;
    const key = ch ? portraitTexture(this, ch) : undefined;
    if (key) {
      const size = Math.min(96, w * 0.28);
      this.detailObjects.push(this.add.image(x, y, key).setOrigin(0, 0).setDisplaySize(size, size));
      textX = x + size + 14;
      textW = w - size - 14;
    }
    const title = this.add.text(textX, y, e.title, { fontFamily: FONT_TITLE, fontSize: fs(22), color: COLORS.accent, wordWrap: { width: textW } });
    this.detailObjects.push(title);
    let ty = y + title.height + 2;
    if (e.subtitle) {
      const sub = this.add.text(textX, ty, e.subtitle, { fontFamily: FONT_UI, fontSize: fs(14), color: COLORS.textDim, wordWrap: { width: textW } });
      this.detailObjects.push(sub);
      ty += sub.height + 10;
    }
    if (key) ty = Math.max(ty, y + Math.min(96, w * 0.28) + 10);
    const body = this.add.text(x, ty, e.body.join('\n\n'), {
      fontFamily: FONT_UI, fontSize: fs(15), color: COLORS.text, wordWrap: { width: w }, lineSpacing: 3,
    });
    this.detailObjects.push(body);
  }

  private move(delta: number): void {
    if (this.entries.length === 0) return;
    const next = Math.max(0, Math.min(this.entries.length - 1, this.index + delta));
    if (next === this.index) return;
    this.index = next;
    playSfx(this, 'cursor');
    this.drawList();
    this.drawDetail();
  }

  private switchTab(delta: number): void {
    const i = TABS.findIndex(([id]) => id === this.tab);
    playSfx(this, 'cursor');
    this.showTab(TABS[(i + delta + TABS.length) % TABS.length][0]);
  }

  private onKey(ev: KeyboardEvent): void {
    if (this.leaving) return;
    if (['ArrowUp', 'KeyW'].includes(ev.code)) this.move(-1);
    else if (['ArrowDown', 'KeyS'].includes(ev.code)) this.move(1);
    else if (['ArrowLeft', 'KeyA', 'KeyQ'].includes(ev.code)) this.switchTab(-1);
    else if (['ArrowRight', 'KeyD', 'KeyE', 'Tab'].includes(ev.code)) this.switchTab(1);
    else if (ev.code === 'PageDown') this.move(5);
    else if (ev.code === 'PageUp') this.move(-5);
    else if (['Escape', 'KeyX', 'Backspace'].includes(ev.code)) this.back();
  }

  private onPointer(pointer: Phaser.Input.Pointer): void {
    if (this.leaving) return;
    if (Math.abs(pointer.y - this.tabY) < 18) {
      const hit = this.tabHits.find((t) => pointer.x >= t.x && pointer.x < t.x + t.w);
      if (hit && hit.tab !== this.tab) {
        playSfx(this, 'cursor');
        this.showTab(hit.tab);
      }
      return;
    }
    const { x, w, row } = this.list;
    if (pointer.x < x - 10 || pointer.x > x + w) return;
    const hit = this.rowHits.find((r) => Math.abs(pointer.y - r.y) <= row / 2);
    if (hit) this.move(hit.i - this.index);
  }

  private back(): void {
    this.leaving = true;
    playSfx(this, 'cancel');
    this.cameras.main.fadeOut(200);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      if (this.data0.returnTo === 'camp' && this.data0.save) this.scene.start('Camp', { save: this.data0.save } satisfies CampData);
      else this.scene.start('Title');
    });
  }
}
