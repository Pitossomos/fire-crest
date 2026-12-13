import Phaser from 'phaser';
import { CODEX_TABS, CODEX_TAB_NAMES, type CodexEntry, type CodexTab, codexEntries } from '../core/codex';
import { DB } from '../data';
import { COLORS, CONTENT, FONT_TITLE, FONT_UI, GAME_HEIGHT, GAME_WIDTH, fs, fsize } from '../render/layout';
import { TextMenu, type TextMenuOption } from '../render/TextMenu';
import { playSfx } from '../render/sfx';
import { portraitTexture } from '../render/textures';
import { loadSave } from '../save/save';
import type { CampData, GlossaryData } from './scene-data';

/** Geometria: lista à esquerda e detalhes à direita, ou empilhados no retrato. */
interface GlossaryGeometry {
  tabsY: number;
  listX: number; listY: number; listW: number; rows: number;
  panelX: number; panelY: number; panelW: number; panelH: number;
}

function geometry(spacing: number): GlossaryGeometry {
  const { x, y, width, height } = CONTENT;
  const tabsY = y + 76;
  const listY = y + 120;
  if (width >= 760) {
    const panelX = x + Math.round(width * 0.42);
    const rows = Math.max(4, Math.floor((y + height - 40 - listY) / spacing));
    return { tabsY, listX: x + 36, listY, listW: panelX - x - 66, rows, panelX, panelY: listY - 14, panelW: x + width - panelX - 40, panelH: height - (listY - y) - 30 };
  }
  // Retrato: lista em cima (até 10 linhas), detalhes embaixo.
  const rows = 10;
  const panelY = listY + rows * spacing + 10;
  return { tabsY, listX: x + 30, listY, listW: width - 60, rows, panelX: x + 30, panelY, panelW: width - 60, panelH: y + height - panelY - 40 };
}

/**
 * Consulta: glossário de termos, todas as classes e o bestiário (só o que
 * já foi enfrentado). ←/→ troca de aba; ↑/↓ percorre a lista; Esc volta.
 */
export class GlossaryScene extends Phaser.Scene {
  /** Menu atual (lido por testes de ponta a ponta). */
  menu?: TextMenu;
  /** Aba atual (lida por testes de ponta a ponta). */
  tab: CodexTab = 'terms';
  /** Entradas da aba atual (lidas por testes de ponta a ponta). */
  entries: CodexEntry[] = [];
  private page = 0;
  private opened!: GlossaryData;
  private geo!: GlossaryGeometry;
  private spacing = 30;
  private tabTexts: Phaser.GameObjects.Text[] = [];
  private details!: Phaser.GameObjects.Text;
  /** Retrato e cabeçalho ao lado dele, só nas entradas com retrato. */
  private portrait?: Phaser.GameObjects.Image;
  private header!: Phaser.GameObjects.Text;
  private empty!: Phaser.GameObjects.Text;

  constructor() {
    super('Glossary');
  }

  /** Troca de orientação: redesenha no tamanho novo, na mesma aba. */
  relayout(): void {
    if (this.opened) this.scene.restart({ ...this.opened, tab: this.tab });
  }

  create(data: GlossaryData): void {
    this.opened = data;
    this.tab = data.tab ?? 'terms';
    this.page = 0;
    this.spacing = fsize(CONTENT.width < 760 ? 32 : 30);
    this.geo = geometry(this.spacing);
    const geo = this.geo;
    const cx = CONTENT.x + CONTENT.width / 2;
    this.cameras.main.fadeIn(200);
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x15111b).setOrigin(0);
    this.add.rectangle(geo.panelX - 16, geo.panelY - 12, geo.panelW + 32, geo.panelH, COLORS.panel, 1)
      .setOrigin(0).setStrokeStyle(2, COLORS.panelBorder);
    this.add.text(cx, CONTENT.y + 30, 'Consulta', {
      fontFamily: FONT_TITLE, fontSize: '32px', color: COLORS.accent, fontStyle: 'bold',
    }).setOrigin(0.5);

    // Abas clicáveis, também trocadas com ←/→.
    const tabW = Math.min(180, (CONTENT.width - 40) / CODEX_TABS.length);
    this.tabTexts = CODEX_TABS.map((t, i) => {
      const tx = cx + (i - (CODEX_TABS.length - 1) / 2) * tabW;
      return this.add.text(tx, geo.tabsY, CODEX_TAB_NAMES[t], {
        fontFamily: FONT_UI, fontSize: fs(17), color: COLORS.textDim, padding: { x: 10, y: 4 },
      }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => this.setTab(t));
    });
    this.details = this.add.text(geo.panelX, geo.panelY, '', {
      fontFamily: FONT_UI, fontSize: fs(14), color: COLORS.text, lineSpacing: 5, wordWrap: { width: geo.panelW },
    });
    this.header = this.add.text(geo.panelX, geo.panelY, '', {
      fontFamily: FONT_UI, fontSize: fs(14), color: COLORS.text, lineSpacing: 5, wordWrap: { width: geo.panelW },
    }).setOrigin(0, 0.5);
    this.empty = this.add.text(geo.listX, geo.listY, '', {
      fontFamily: FONT_UI, fontSize: fs(14), color: COLORS.textDim, wordWrap: { width: geo.listW },
    }).setOrigin(0, 0.5);
    this.add.text(cx, CONTENT.y + CONTENT.height - 14, '←/→ abas · ↑/↓ e Enter · Esc volta', {
      fontFamily: FONT_UI, fontSize: fs(13), color: COLORS.textDim,
    }).setOrigin(0.5, 1);

    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      const i = CODEX_TABS.indexOf(this.tab);
      if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') this.setTab(CODEX_TABS[(i + CODEX_TABS.length - 1) % CODEX_TABS.length]);
      else if (ev.code === 'ArrowRight' || ev.code === 'KeyD') this.setTab(CODEX_TABS[(i + 1) % CODEX_TABS.length]);
    });
    this.setTab(this.tab, true);
  }

  /** Troca de aba (volta para a primeira página). */
  setTab(tab: CodexTab, silent = false): void {
    if (!silent && tab !== this.tab) playSfx(this, 'cursor');
    this.tab = tab;
    this.page = 0;
    const save = this.opened.save ?? loadSave();
    this.entries = codexEntries(tab, save?.seen, DB);
    this.tabTexts.forEach((t, i) => {
      const on = CODEX_TABS[i] === tab;
      t.setColor(on ? COLORS.accent : COLORS.textDim).setFontStyle(on ? 'bold' : 'normal');
      t.setText(on ? `[ ${CODEX_TAB_NAMES[CODEX_TABS[i]]} ]` : CODEX_TAB_NAMES[CODEX_TABS[i]]);
    });
    this.showPage();
  }

  private showPage(focus?: string): void {
    this.menu?.destroy();
    const per = this.geo.rows - 1; // uma linha para "Voltar"
    // Com mais de uma página, reserva outra linha para "Mais…".
    const size = this.entries.length <= per ? per : per - 1;
    const pages = Math.max(1, Math.ceil(this.entries.length / size));
    const slice = this.entries.slice(this.page * size, (this.page + 1) * size);
    const options: TextMenuOption[] = slice.map((e) => ({ id: e.id, label: e.title }));
    if (pages > 1) options.push({ id: 'more', label: `Mais… (${this.page + 1}/${pages})` });
    options.push({ id: 'back', label: 'Voltar' });
    this.empty.setText(this.entries.length === 0 ? 'Nenhum inimigo enfrentado ainda.\nVença uma batalha para registrar.' : '');
    const top = this.entries.length === 0 ? this.geo.listY + this.spacing * 2 : this.geo.listY;
    this.menu = new TextMenu(this, this.geo.listX, top, options, (id) => {
      if (id === 'back') return this.leave();
      if (id === 'more') {
        this.page = (this.page + 1) % pages;
        return this.showPage();
      }
      this.showEntry(id);
      this.menu?.rearm();
    }, this.spacing, {
      align: 'left', fontSize: CONTENT.width < 760 ? 16 : 17, width: this.geo.listW,
      onHover: (id) => this.showEntry(id), onCancel: () => this.leave(),
    });
    this.showEntry(focus ?? slice[0]?.id);
  }

  private showEntry(id: string | undefined): void {
    const e = this.entries.find((x) => x.id === id);
    if (e || id === undefined || this.entries.length === 0) this.setPortrait(e?.portraitId);
    if (!e) {
      if (id === undefined || this.entries.length === 0) this.details.setText(this.tab === 'bestiary' ? 'O bestiário anota cada classe inimiga e cada inimigo nomeado das batalhas vencidas.' : '');
      return;
    }
    const body = e.lines.flatMap((l) => [l, '']).join('\n').trimEnd();
    if (this.portrait) {
      this.header.setText([e.title, e.subtitle].join('\n'));
      this.details.setText(body);
    } else {
      this.details.setText([e.title, e.subtitle, '', body].join('\n'));
    }
  }

  /**
   * Retrato no canto do painel, com título e subtítulo ao lado e o texto logo
   * abaixo. Sem retrato, o texto ocupa o painel desde o topo.
   */
  private setPortrait(characterId: string | undefined): void {
    this.portrait?.destroy();
    this.portrait = undefined;
    this.header.setText('');
    const { panelX, panelY, panelW } = this.geo;
    const ch = characterId ? DB.characters[characterId] : undefined;
    const key = ch ? portraitTexture(this, ch) : undefined;
    if (!key) {
      this.details.setPosition(panelX, panelY);
      return;
    }
    const size = Math.round(Math.min(96, panelW * 0.3));
    this.portrait = this.add.image(panelX, panelY, key).setOrigin(0).setDisplaySize(size, size);
    this.header.setPosition(panelX + size + 14, panelY + size / 2).setWordWrapWidth(panelW - size - 14);
    this.details.setPosition(panelX, panelY + size + 12);
  }

  private leave(): void {
    this.cameras.main.fadeOut(200);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      if (this.opened.returnTo === 'camp' && this.opened.save) this.scene.start('Camp', { save: this.opened.save } satisfies CampData);
      else this.scene.start('Title');
    });
  }
}
