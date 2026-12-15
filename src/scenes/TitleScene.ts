import Phaser from 'phaser';
import {
  canNewGamePlus, currentChapter, cycleOf, devSaveForStage, isChapterDone, newCampaign, newCampaignAt, newGamePlus, startNextChapter,
} from '../core/campaign';
import { DB } from '../data';
import type { Difficulty, GameMode, SaveData } from '../data/types';
import { difficultyLabel, difficultyOf } from '../core/difficulty';
import { COLORS, CONTENT, FONT_TITLE, FONT_UI, GAME_HEIGHT, GAME_WIDTH, fs } from '../render/layout';
import { openViewOptions } from '../render/screen';
import { TextMenu, type TextMenuOption } from '../render/TextMenu';
import { isMuted, toggleMute } from '../render/sfx';
import { music } from '../render/music';
import { clearSave, loadSave, writeSave } from '../save/save';
import { clearSuspend, loadSuspend } from '../save/suspend';
import { canRestore } from '../core/suspend';
import type { BattleData, CampData, GlossaryData, JourneyData } from './scene-data';

/** Lê parâmetros de desenvolvimento da URL (?stage=c1s3&seed=42). */
export function urlParams(): { stage?: string; seed?: number } {
  try {
    const q = new URLSearchParams(window.location.search);
    const seed = q.get('seed');
    return { stage: q.get('stage') ?? undefined, seed: seed ? Number(seed) : undefined };
  } catch {
    return {};
  }
}

/** Tela de título: novo jogo (Clássico/Casual), continuar e brasas subindo. */
export class TitleScene extends Phaser.Scene {
  /** Menu atual (lido por testes de ponta a ponta). */
  menu?: TextMenu;

  constructor() {
    super('Title');
  }

  /** Troca de orientação: redesenha a tela no tamanho novo. */
  relayout(): void {
    this.scene.restart();
  }

  create(): void {
    const cx = CONTENT.x + CONTENT.width / 2;
    // O bloco foi desenhado para 540 de altura; em telas mais altas (retrato) fica centralizado.
    const dy = Math.max(0, Math.round((CONTENT.height - 560) / 2)) + CONTENT.y;
    const narrow = CONTENT.width < 700;
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x0d0b12, 0x0d0b12, 0x3a1410, 0x3a1410, 1);
    bg.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    this.cameras.main.fadeIn(400);
    music.play('title');

    for (let i = 0; i < 40; i++) this.spawnEmber(true);
    this.time.addEvent({ delay: 180, loop: true, callback: () => this.spawnEmber(false) });

    this.add.text(cx, dy + 120, 'FIRE CREST', {
      fontFamily: FONT_TITLE, fontSize: narrow ? '64px' : '72px', color: '#ffb347', fontStyle: 'bold',
      stroke: '#3a1410', strokeThickness: 8,
    }).setOrigin(0.5);
    this.add.text(cx, dy + 184, 'A Crista de Fogo', {
      fontFamily: FONT_TITLE, fontSize: '26px', color: COLORS.text, fontStyle: 'italic',
    }).setOrigin(0.5);
    const chapters = DB.chapterOrder.map((id) => `Cap. ${DB.chapters[id].order} — ${DB.chapters[id].name}`);
    this.add.text(cx, dy + 226, narrow ? chapters.join('\n') : chapters.join(' · '), {
      fontFamily: FONT_UI, fontSize: fs(16), color: COLORS.textDim, align: 'center',
    }).setOrigin(0.5);

    // Atalho de desenvolvimento: ?stage=c1s4 abre a fase direto (roster novo, modo Casual).
    const params = urlParams();
    if (params.stage && DB.stages[params.stage]) {
      const save = devSaveForStage(params.stage, DB);
      this.time.delayedCall(50, () => this.scene.start('Battle', { save, seed: params.seed }));
      return;
    }

    // Save com o capítulo concluído segue direto para o próximo capítulo.
    const loaded = loadSave();
    const save = loaded && DB.chapters[loaded.chapterId]
      ? (isChapterDone(loaded, DB) ? startNextChapter(loaded, DB) : loaded)
      : undefined;
    const mode = (m: GameMode) => (m === 'classic' ? 'Clássico' : 'Casual');
    const tags = (sv: SaveData, cycle = cycleOf(sv)) => [
      mode(sv.mode),
      ...(difficultyOf(sv) === 'hard' ? [difficultyLabel('hard')] : []),
      ...(cycle > 0 ? [`NG+${cycle}`] : []),
    ].join(' · ');
    const options: TextMenuOption[] = [];
    // Arco vencido: em vez de "Continuar", o Novo Jogo+ com o time de agora.
    const finished = loaded && DB.chapters[loaded.chapterId] && canNewGamePlus(loaded, DB) ? loaded : undefined;
    if (finished) {
      options.push({ id: 'ngplus', label: `Novo Jogo+ (${tags(finished, cycleOf(finished) + 1)})` });
    }
    // Batalha suspensa da fase que o save vai jogar: "Continuar" volta direto para ela.
    const suspended = save ? loadSuspend() : undefined;
    const resume = save && suspended && canRestore(suspended, save, DB) ? suspended : undefined;
    // Snapshot velho (outra fase, ou de antes de uma atualização do jogo): descarta.
    if (suspended && !resume) clearSuspend();
    if (save) {
      const ch = currentChapter(save, DB);
      options.push({
        id: 'continue',
        label: resume
          ? `Continuar batalha — Cap. ${ch.order}, Fase ${save.nextStageIndex + 1}, turno ${resume.turn}`
          : `Continuar (Cap. ${ch.order}, Fase ${save.nextStageIndex + 1} · ${tags(save)})`,
      });
    }
    options.push({ id: 'classic', label: 'Novo jogo — Clássico (permadeath)' });
    options.push({ id: 'casual', label: 'Novo jogo — Casual (caídos voltam)' });
    options.push({ id: 'chapters', label: 'Começar num capítulo (time pronto)' });
    options.push({ id: 'glossary', label: 'Glossário e bestiário' });
    options.push({ id: 'view', label: 'Opções de tela' });

    const menuY = dy + (narrow ? 290 : 280);
    const showMain = (): void => {
      this.menu?.destroy();
      this.menu = new TextMenu(this, cx, menuY, options, onPick, narrow ? 44 : options.length > 6 ? 32 : 38, { fontSize: narrow ? 17 : 20 });
    };
    // Começar direto num capítulo (a partir do 2º), com o time pré-montado.
    const showChapters = (): void => {
      this.menu?.destroy();
      const list: TextMenuOption[] = DB.chapterOrder.slice(1).flatMap((cid) => [
        { id: `ch:${cid}:classic`, label: `Capítulo ${DB.chapters[cid].order} — Clássico` },
        { id: `ch:${cid}:casual`, label: `Capítulo ${DB.chapters[cid].order} — Casual` },
      ]);
      list.push({ id: 'back', label: 'Voltar' });
      this.menu = new TextMenu(this, cx, menuY, list, onPick, narrow ? 44 : 32, { fontSize: narrow ? 17 : 20, onCancel: showMain });
    };
    // Depois de escolher o modo (e o capítulo), a dificuldade: vale para a campanha toda.
    let pending: { mode: GameMode; chapterId: string; from: () => void } | undefined;
    const showDifficulty = (m: GameMode, chapterId: string, from: () => void): void => {
      pending = { mode: m, chapterId, from };
      this.menu?.destroy();
      const list: TextMenuOption[] = [
        { id: 'diff:normal', label: 'Normal' },
        { id: 'diff:hard', label: 'Difícil (inimigos mais fortes)' },
        { id: 'diff:back', label: 'Voltar' },
      ];
      this.menu = new TextMenu(this, cx, menuY, list, onPick, narrow ? 44 : 38, { fontSize: narrow ? 17 : 20, onCancel: from });
    };
    const onPick = (id: string): void => {
      if (id === 'ngplus' && finished) {
        clearSuspend();
        const ng = newGamePlus(finished, DB);
        writeSave(ng);
        this.start(ng, 'Journey');
      } else if (id === 'diff:back') {
        pending?.from();
      } else if (id.startsWith('diff:') && pending) {
        this.start(this.newGame(pending.mode, pending.chapterId, id.slice(5) as Difficulty), 'Journey');
      } else if (id === 'chapters') {
        showChapters();
      } else if (id === 'back') {
        showMain();
      } else if (id === 'view') {
        openViewOptions(this.game);
        this.menu?.rearm();
      } else if (id === 'glossary') {
        this.cameras.main.fadeOut(200);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
          this.scene.start('Glossary', { save, returnTo: 'title' } satisfies GlossaryData);
        });
      } else if (id === 'continue' && save && resume) {
        this.cameras.main.fadeOut(300);
        this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
          this.scene.start('Battle', { save, resume } satisfies BattleData);
        });
      } else if (id === 'continue' && save) {
        writeSave(save);
        // Com o time já formado, a pausa entre fases é no acampamento.
        this.start(save, save.roster.length > 0 ? 'Camp' : 'Journey');
      } else if (id.startsWith('ch:')) {
        const [, cid, m] = id.split(':');
        showDifficulty(m as GameMode, cid, showChapters);
      } else {
        showDifficulty(id as GameMode, 'c1', showMain);
      }
    };
    showMain();

    const help = this.add.text(cx, CONTENT.y + CONTENT.height - 28,
      `↑/↓ e Enter, ou clique · M: som ${isMuted() ? 'desligado' : 'ligado'}`, {
        fontFamily: FONT_UI, fontSize: fs(13), color: COLORS.textDim,
      }).setOrigin(0.5);
    this.input.keyboard?.on('keydown-M', () => help.setText(`↑/↓ e Enter, ou clique · M: som ${toggleMute() ? 'desligado' : 'ligado'}`));
  }

  private newGame(mode: GameMode, chapterId: string, difficulty: Difficulty): SaveData {
    clearSave();
    clearSuspend();
    const fresh = chapterId === 'c1' ? newCampaign(mode) : newCampaignAt(mode, chapterId, DB);
    // O normal não grava o campo: o save fica igual ao de antes da dificuldade.
    const save: SaveData = difficulty === 'hard' ? { ...fresh, difficulty } : fresh;
    writeSave(save);
    return save;
  }

  private start(save: SaveData, target: 'Camp' | 'Journey'): void {
    this.cameras.main.fadeOut(300);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      if (target === 'Camp') this.scene.start('Camp', { save } satisfies CampData);
      else this.scene.start('Journey', { save, seed: urlParams().seed } satisfies JourneyData);
    });
  }

  private spawnEmber(anywhere: boolean): void {
    const x = Phaser.Math.Between(0, GAME_WIDTH);
    const y = anywhere ? Phaser.Math.Between(0, GAME_HEIGHT) : GAME_HEIGHT + 10;
    const size = Phaser.Math.Between(2, 4);
    const color = Phaser.Utils.Array.GetRandom([0xff8a1f, 0xffb347, 0xffd34d, 0xc8433a]);
    const ember = this.add.rectangle(x, y, size, size, color, 0.9);
    this.tweens.add({
      targets: ember,
      y: y - Phaser.Math.Between(200, 500),
      x: x + Phaser.Math.Between(-60, 60),
      alpha: 0,
      duration: Phaser.Math.Between(2500, 5500),
      onComplete: () => ember.destroy(),
    });
  }
}
