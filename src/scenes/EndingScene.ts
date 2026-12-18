import Phaser from 'phaser';
import { cycleOf, newGamePlus } from '../core/campaign';
import { type GameEnding, type HeroEpilogue, gameEnding } from '../core/ending';
import { DB } from '../data';
import { COLORS, CONTENT, FONT_TITLE, FONT_UI, GAME_HEIGHT, GAME_WIDTH, fs, fsize } from '../render/layout';
import { MOTION } from '../render/motion';
import { music } from '../render/music';
import { portraitTexture } from '../render/textures';
import { TextMenu } from '../render/TextMenu';
import { writeSave } from '../save/save';
import { clearSuspend } from '../save/suspend';
import type { EndingData, JourneyData, ResultData } from './scene-data';

export type EndingStage = 'beacons' | 'epilogues' | 'credits' | 'menu';

/** Uma página dos epílogos: um herói ou uma cena de laço A. */
type Page = { kind: 'hero'; hero: HeroEpilogue } | { kind: 'pair'; a: string; b: string; text: string };

const FATE_LABEL: Record<HeroEpilogue['fate'], string> = {
  alive: '',
  fallen: 'Caído em batalha',
  lost: 'Perdido no Cinzento',
  hollowed: 'Descansa, enfim',
};

const CREDITS = [
  ['Fire Crest', 'A Crista de Fogo'],
  ['Criação e roteiro', 'Pitossomos'],
  ['Código, mapas e falas', 'Pitossomos, com o Claude Code'],
  ['Arte em pixel e música', 'Desenhadas e tocadas pelo próprio jogo, no navegador'],
  ['Feito com', 'Phaser 3 · TypeScript · Vite'],
  ['E você', 'que acendeu os Sete Faróis'],
];

/**
 * O final do jogo: os Sete Faróis acendendo, um epílogo por herói (pelo
 * destino dele), as cenas dos laços no nível A, os créditos e o Novo Jogo+.
 * Enter (ou clique) avança; Esc pula direto para o menu.
 */
export class EndingScene extends Phaser.Scene {
  /** Fase atual do final (lida por testes de ponta a ponta). */
  stage: EndingStage = 'beacons';
  /** Menu do fim (lido por testes de ponta a ponta). */
  menu?: TextMenu;

  private data0!: EndingData;
  private ending!: GameEnding;
  private pages: Page[] = [];
  private page = 0;
  private layer?: Phaser.GameObjects.Container;
  /** Até quando (relógio real) Enter é ignorado: quem vem pulando diálogos não pula o final. */
  private armedAt = 0;

  constructor() {
    super('Ending');
  }

  /** Troca de orientação: redesenha a mesma página no tamanho novo. */
  relayout(): void {
    if (this.data0) this.scene.restart({ ...this.data0, resume: { stage: this.stage, page: this.page } });
  }

  create(data: EndingData): void {
    this.data0 = { save: data.save, result: data.result };
    this.ending = gameEnding(data.save, DB);
    this.pages = [
      ...this.ending.heroes.map((hero): Page => ({ kind: 'hero', hero })),
      ...this.ending.pairs.map((p): Page => ({ kind: 'pair', ...p })),
    ];
    this.menu = undefined;
    this.cameras.main.fadeIn(400);
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x120c0a).setOrigin(0);
    if (!data.resume) music.play('title');
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => this.onKey(ev));
    this.input.on('pointerdown', () => this.advance());
    this.armedAt = performance.now() + 600;
    const resume = data.resume;
    if (resume?.stage === 'epilogues') this.showPage(resume.page);
    else if (resume?.stage === 'credits') this.showCredits();
    else if (resume?.stage === 'menu') this.showMenu();
    else this.showBeacons(!!resume);
  }

  private onKey(ev: KeyboardEvent): void {
    if (this.stage === 'menu' || ev.repeat) return;
    if (['Enter', 'KeyZ', 'Space'].includes(ev.code)) this.advance();
    else if (['Escape', 'KeyX'].includes(ev.code) && performance.now() >= this.armedAt) this.showMenu();
  }

  private advance(): void {
    if (this.stage === 'menu' || performance.now() < this.armedAt) return;
    this.armedAt = performance.now() + 150;
    if (this.stage === 'beacons') this.showPage(0);
    else if (this.stage === 'epilogues') {
      if (this.page + 1 < this.pages.length) this.showPage(this.page + 1);
      else this.showCredits();
    } else if (this.stage === 'credits') this.showMenu();
  }

  /** Limpa a tela anterior e abre um container novo. */
  private fresh(): Phaser.GameObjects.Container {
    this.layer?.destroy();
    this.menu?.destroy();
    this.menu = undefined;
    this.layer = this.add.container(0, 0);
    return this.layer;
  }

  private hint(layer: Phaser.GameObjects.Container, text = 'Enter: continuar · Esc: pular'): void {
    layer.add(this.add.text(CONTENT.x + CONTENT.width / 2, CONTENT.y + CONTENT.height - 18, text, {
      fontFamily: FONT_UI, fontSize: fs(12), color: COLORS.textDim,
    }).setOrigin(0.5));
  }

  /** Os Sete Faróis acendem, um por um, sobre o caminho da jornada. */
  private showBeacons(instant: boolean): void {
    this.stage = 'beacons';
    const layer = this.fresh();
    const cx = CONTENT.x + CONTENT.width / 2;
    const narrow = CONTENT.width < 700;
    layer.add(this.add.text(cx, CONTENT.y + 44, 'Os Sete Faróis', {
      fontFamily: FONT_TITLE, fontSize: fs(34), color: '#ffb347', fontStyle: 'bold',
    }).setOrigin(0.5));
    const beacons = this.ending.beacons;
    // Em pé, duas fileiras (4 + 3); deitado, uma linha só.
    const perRow = narrow ? 4 : beacons.length;
    const gap = Math.min(120, (CONTENT.width - 40) / perRow);
    const top = CONTENT.y + (narrow ? 150 : 200);
    beacons.forEach((name, i) => {
      const row = Math.floor(i / perRow);
      const inRow = Math.min(perRow, beacons.length - row * perRow);
      const x = cx + (i % perRow - (inRow - 1) / 2) * gap;
      const y = top + row * 120;
      const glow = this.add.circle(x, y, 22, 0xffb347, 0.25).setScale(instant ? 1 : 0.2).setAlpha(instant ? 1 : 0);
      const flame = this.add.circle(x, y, 10, 0xffe6a0).setStrokeStyle(2, 0xff7a1f).setAlpha(instant ? 1 : 0.15);
      const label = this.add.text(x, y + 32, name, {
        fontFamily: FONT_UI, fontSize: fs(14), color: COLORS.text,
      }).setOrigin(0.5, 0).setAlpha(instant ? 1 : 0.3);
      layer.add([glow, flame, label]);
      if (!instant && !MOTION.reduced) {
        this.tweens.add({ targets: [flame, label], alpha: 1, duration: 300, delay: 400 + i * 450 });
        this.tweens.add({ targets: glow, alpha: 1, scale: 1, duration: 500, delay: 400 + i * 450, ease: 'Back.Out' });
      } else {
        flame.setAlpha(1); label.setAlpha(1); glow.setAlpha(1).setScale(1);
      }
    });
    const rows = Math.ceil(beacons.length / perRow);
    const line = this.add.text(cx, top + rows * 120 + 10, 'O sol nasceu inteiro sobre Aldrenn.\nOs Faróis brilham de novo, e o Cinzento recua para além do mapa.', {
      fontFamily: FONT_UI, fontSize: fs(16), color: COLORS.accent, align: 'center', lineSpacing: 6,
      wordWrap: { width: CONTENT.width - 40 },
    }).setOrigin(0.5, 0).setAlpha(instant || MOTION.reduced ? 1 : 0);
    layer.add(line);
    if (!instant && !MOTION.reduced) this.tweens.add({ targets: line, alpha: 1, duration: 600, delay: 400 + beacons.length * 450 });
    this.hint(layer);
  }

  /** Uma página de epílogo: retrato, nome, destino e texto. */
  private showPage(index: number): void {
    if (this.pages.length === 0) {
      this.showCredits();
      return;
    }
    this.stage = 'epilogues';
    this.page = Math.max(0, Math.min(index, this.pages.length - 1));
    const p = this.pages[this.page];
    const layer = this.fresh();
    const cx = CONTENT.x + CONTENT.width / 2;
    const narrow = CONTENT.width < 700;
    const heroes = this.ending.heroes.length;
    const header = p.kind === 'hero'
      ? `Epílogo · ${this.page + 1} de ${heroes}`
      : 'Laço A';
    layer.add(this.add.text(cx, CONTENT.y + 30, header, {
      fontFamily: FONT_UI, fontSize: fs(13), color: COLORS.textDim,
    }).setOrigin(0.5));
    const ids = p.kind === 'hero' ? [p.hero.characterId] : [p.a, p.b];
    const portraitTop = CONTENT.y + 60;
    const scale = narrow ? 3 : 3;
    ids.forEach((id, i) => {
      const ch = DB.characters[id];
      const fate = p.kind === 'hero' ? p.hero.fate : 'alive';
      const key = ch && portraitTexture(this, ch, fate === 'alive' ? 'happy' : 'sad');
      if (!key) return;
      const x = cx + (i - (ids.length - 1) / 2) * 140;
      const img = this.add.image(x, portraitTop, key).setOrigin(0.5, 0).setScale(scale);
      // Quem não voltou aparece desbotado.
      if (fate !== 'alive') img.setTint(0x9a9aa8).setAlpha(0.85);
      layer.add(img);
    });
    const nameY = portraitTop + 40 * scale + 14;
    const name = p.kind === 'hero' ? p.hero.name : `${DB.characters[p.a]?.name ?? p.a} e ${DB.characters[p.b]?.name ?? p.b}`;
    layer.add(this.add.text(cx, nameY, name, {
      fontFamily: FONT_TITLE, fontSize: fs(24), color: '#ffb347', fontStyle: 'bold', align: 'center',
      wordWrap: { width: CONTENT.width - 32 },
    }).setOrigin(0.5, 0));
    let y = nameY + fsize(34);
    if (p.kind === 'hero' && FATE_LABEL[p.hero.fate]) {
      layer.add(this.add.text(cx, y, FATE_LABEL[p.hero.fate], {
        fontFamily: FONT_UI, fontSize: fs(13), color: '#c8a2a2', fontStyle: 'italic',
      }).setOrigin(0.5, 0));
      y += fsize(22);
    }
    const text = p.kind === 'hero' ? p.hero.text : p.text;
    layer.add(this.add.text(cx, y + 6, text, {
      fontFamily: FONT_UI, fontSize: fs(16), color: COLORS.text, align: 'center', lineSpacing: 6,
      wordWrap: { width: Math.min(640, CONTENT.width - 48) },
    }).setOrigin(0.5, 0));
    if (!MOTION.reduced) {
      layer.setAlpha(0);
      this.tweens.add({ targets: layer, alpha: 1, duration: 250 });
    }
    this.hint(layer);
  }

  /** Créditos: cada linha aparece devagar, no lugar (nada passa da borda da tela). */
  private showCredits(): void {
    this.stage = 'credits';
    const layer = this.fresh();
    const cx = CONTENT.x + CONTENT.width / 2;
    const roll = this.add.container(0, 0);
    layer.add(roll);
    let y = 0;
    for (const [role, who] of CREDITS) {
      const big = role === 'Fire Crest';
      roll.add(this.add.text(cx, y, role, {
        fontFamily: big ? FONT_TITLE : FONT_UI, fontSize: fs(big ? 32 : 14), color: big ? '#ffb347' : COLORS.textDim,
        fontStyle: big ? 'bold' : 'normal',
      }).setOrigin(0.5, 0));
      y += fsize(big ? 40 : 20);
      const line = this.add.text(cx, y, who, {
        fontFamily: FONT_UI, fontSize: fs(big ? 18 : 16), color: COLORS.text, align: 'center',
        wordWrap: { width: CONTENT.width - 40 },
      }).setOrigin(0.5, 0);
      roll.add(line);
      y += line.height + fsize(big ? 26 : 16);
    }
    roll.add(this.add.text(cx, y + 6, 'Obrigado por jogar!', {
      fontFamily: FONT_TITLE, fontSize: fs(24), color: COLORS.accent, fontStyle: 'bold',
    }).setOrigin(0.5, 0));
    const height = y + 6 + fsize(30);
    roll.setY(CONTENT.y + Math.max(16, (CONTENT.height - 30 - height) / 2));
    if (!MOTION.reduced) {
      roll.list.forEach((o, i) => {
        const t = o as Phaser.GameObjects.Text;
        t.setAlpha(0);
        this.tweens.add({ targets: t, alpha: 1, duration: 500, delay: 200 + Math.floor(i / 2) * 700 });
      });
    }
    this.hint(layer, 'Enter: continuar');
  }

  /** Novo Jogo+, ver o time ou voltar ao título. */
  private showMenu(): void {
    if (this.stage === 'menu' && this.menu) return;
    this.stage = 'menu';
    const layer = this.fresh();
    const save = this.data0.save;
    const cx = CONTENT.x + CONTENT.width / 2;
    layer.add(this.add.text(cx, CONTENT.y + 70, 'Os Sete Faróis brilham de novo.', {
      fontFamily: FONT_TITLE, fontSize: fs(28), color: '#ffb347', fontStyle: 'bold', align: 'center',
      wordWrap: { width: CONTENT.width - 32 },
    }).setOrigin(0.5));
    layer.add(this.add.text(cx, CONTENT.y + 112, 'Obrigado por jogar!', {
      fontFamily: FONT_UI, fontSize: fs(18), color: COLORS.accent,
    }).setOrigin(0.5));
    const narrow = CONTENT.width < 700;
    const spacing = fsize(34);
    const options = [
      { id: 'ngplus', label: `Novo Jogo+ (NG+${cycleOf(save) + 1}): recomeçar com este time` },
      { id: 'team', label: 'Ver o time' },
      { id: 'title', label: 'Voltar ao título' },
    ];
    const menuY = CONTENT.y + CONTENT.height - 40 - (options.length - 1) * spacing;
    this.menu = new TextMenu(this, cx, menuY, options, (id) => {
      if (id === 'ngplus') {
        const ng = newGamePlus(save, DB);
        clearSuspend();
        writeSave(ng);
        this.go(() => this.scene.start('Journey', { save: ng } satisfies JourneyData));
      } else if (id === 'team') {
        this.go(() => this.scene.start('Result', { ...this.data0.result, fromParty: true } satisfies ResultData));
      } else {
        this.go(() => this.scene.start('Title'));
      }
    }, spacing, { fontSize: narrow ? 16 : 20 });
  }

  private go(target: () => void): void {
    this.cameras.main.fadeOut(300);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, target);
  }
}
