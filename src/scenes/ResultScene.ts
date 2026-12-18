import Phaser from 'phaser';
import {
  canPromote, currentChapter, currentStageId, cycleOf, isActiveMember, isChapterDone, newGamePlus, rosterClassId, startNextChapter,
} from '../core/campaign';
import { DB } from '../data';
import type { SaveData } from '../data/types';
import { COLORS, CONTENT, FONT_TITLE, FONT_UI, GAME_HEIGHT, GAME_WIDTH, fs, fsize } from '../render/layout';
import { TextMenu, type TextMenuOption } from '../render/TextMenu';
import { writeSave } from '../save/save';
import { clearSuspend } from '../save/suspend';
import type { CampData, EndingData, JourneyData, PartyData, ResultData } from './scene-data';

export type { ResultData } from './scene-data';


/** Tela entre fases: resumo do time, promoções (nível 5+) e próxima fase/capítulo. */
export class ResultScene extends Phaser.Scene {
  /** Menu atual (lido por testes de ponta a ponta). */
  menu?: TextMenu;

  constructor() {
    super('Result');
  }

  private lastData?: ResultData;
  /** Topo dos cartões do time: desce quando o subtítulo quebra em mais linhas (retrato). */
  private rosterTop = 112;

  /** Troca de orientação: redesenha a tela no tamanho novo (sem repetir o som). */
  relayout(): void {
    if (this.lastData) this.scene.restart({ ...this.lastData, fromParty: true });
  }

  create(data: ResultData): void {
    this.lastData = data;
    this.cameras.main.fadeIn(250);
    const save = data.save;
    const victory = data.result === 'victory';
    const chapter = currentChapter(save, DB);
    const chapterDone = victory && !data.skirmish && isChapterDone(save, DB);
    const cx = CONTENT.x + CONTENT.width / 2;
    this.add.rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, victory ? 0x1d1410 : 0x120f18).setOrigin(0);

    const title = chapterDone ? `Fim do Capítulo ${chapter.order}` : data.skirmish ? (victory ? 'Treino vencido!' : 'Treino perdido') : victory ? 'Vitória!' : 'Derrota...';
    this.add.text(cx, 34, title, {
      fontFamily: FONT_TITLE, fontSize: '38px', color: victory ? '#ffb347' : '#c8a2a2', fontStyle: 'bold',
    }).setOrigin(0.5);
    const subtitle = chapterDone ? `${chapter.name} — ${chapter.ending ?? 'mais um Farol voltou a arder.'}` : data.stageName;
    // O subtítulo quebra a linha na largura da tela; o que vem embaixo desce junto.
    const sub = this.add.text(cx, 62, subtitle, {
      fontFamily: FONT_UI, fontSize: fs(15), color: COLORS.textDim, align: 'center', wordWrap: { width: CONTENT.width - 32 },
    }).setOrigin(0.5, 0);
    const below = Math.round(sub.y + sub.height);
    // A mensagem da tela do time tem prioridade; sem ela, o destaque da fase.
    const note = data.message ?? (victory ? data.highlight : undefined);
    if (note) {
      this.add.text(cx, below + 14, note, {
        fontFamily: FONT_UI, fontSize: fs(15), color: data.message ? '#7CFC9A' : COLORS.accent, align: 'center', wordWrap: { width: CONTENT.width - 32 },
      }).setOrigin(0.5);
    }
    this.rosterTop = Math.max(112, below + (note ? 34 : 12));

    if (victory) {
      this.drawRoster(save);
    } else if (data.skirmish) {
      this.add.text(cx, 200, 'Foi só um treino: ninguém se feriu de verdade.\nO time volta ao acampamento como estava.', {
        fontFamily: FONT_UI, fontSize: fs(18), color: COLORS.text, align: 'center', lineSpacing: 10,
      }).setOrigin(0.5);
    } else {
      this.add.text(cx, 200, 'Aren caiu, e a Crista se apagou.\nMas toda brasa pode ser reacesa.', {
        fontFamily: FONT_UI, fontSize: fs(18), color: COLORS.text, align: 'center', lineSpacing: 10,
      }).setOrigin(0.5);
    }

    const menuTop = this.mainMenu(data, chapterDone);
    if (chapterDone && !startNextChapter(save, DB)) {
      // Fim da campanha disponível: encerramento do arco logo abaixo do time,
      // sem encostar no menu (que cresce com o Novo Jogo+).
      const rows = Math.ceil(save.roster.length / (CONTENT.width < 700 ? 2 : 4));
      const end = this.add.text(cx, 0, arcEndText(DB.chapters[save.chapterId].order), {
        fontFamily: FONT_UI, fontSize: fs(15), color: COLORS.accent, align: 'center', wordWrap: { width: CONTENT.width - 40 },
      }).setOrigin(0.5, 1);
      end.setY(Math.min(this.rosterTop + rows * 78 + 22 + end.height, menuTop - 4));
    }
  }

  private go(target: () => void): void {
    this.cameras.main.fadeOut(220);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, target);
  }

  /** Monta o menu e devolve o topo da primeira linha. */
  private mainMenu(data: ResultData, chapterDone: boolean): number {
    const save = data.save;
    const victory = data.result === 'victory';
    const options: TextMenuOption[] = [];
    const nextChapter = chapterDone ? startNextChapter(save, DB) : undefined;
    if (data.skirmish) {
      options.push({ id: 'next', label: 'Voltar ao acampamento' });
    } else if (victory && !chapterDone) {
      options.push({ id: 'next', label: `Acampar e seguir: ${DB.stages[currentStageId(save, DB)!]?.name ?? '—'}` });
    } else if (nextChapter) {
      options.push({ id: 'chapter', label: `Acampar e seguir: ${DB.chapters[nextChapter.chapterId].name}` });
    }
    if (!victory && !data.skirmish) options.push({ id: 'retry', label: 'Tentar de novo' });
    if (victory) {
      const ready = save.roster.filter((r) => canPromote(r, DB)).length;
      if (ready > 0) options.push({ id: 'promote', label: `Promover heróis ✦ (${ready} pronto${ready === 1 ? '' : 's'})` });
      options.push({ id: 'manage', label: 'Gerenciar time (itens, armas, armaduras)' });
    }
    // Fim do jogo: rever o final, ou recomeçar a jornada no Cap. 1 com os inimigos à altura.
    if (chapterDone && !nextChapter) {
      options.push({ id: 'ending', label: 'Rever o final' });
      options.push({ id: 'ngplus', label: `Novo Jogo+ (NG+${cycleOf(save) + 1}): recomeçar com este time` });
    }
    options.push({ id: 'title', label: victory && !(chapterDone && !nextChapter) ? 'Salvar e voltar ao título' : 'Voltar ao título' });

    // No fim do jogo o menu tem duas linhas a mais (o final e o Novo Jogo+): fica mais compacto.
    const spacing = fsize(chapterDone && !nextChapter ? 28 : 32);
    const narrow = CONTENT.width < 700;
    const menuY = CONTENT.y + CONTENT.height - 22 - options.length * spacing;
    this.menu = new TextMenu(this, CONTENT.x + CONTENT.width / 2, menuY, options, (id) => {
      if (id === 'manage' || id === 'promote') {
        const focus = id === 'promote' ? 'promote' as const : undefined;
        this.go(() => this.scene.start('Party', { save, result: { ...data, message: undefined }, focus } satisfies PartyData));
        return;
      }
      if (id === 'chapter' && nextChapter) {
        writeSave(nextChapter);
        this.go(() => this.scene.start('Camp', { save: nextChapter } satisfies CampData));
        return;
      }
      if (id === 'ending') {
        this.go(() => this.scene.start('Ending', { save, result: { ...data, message: undefined } } satisfies EndingData));
        return;
      }
      if (id === 'ngplus') {
        const ng = newGamePlus(save, DB);
        clearSuspend();
        writeSave(ng);
        this.go(() => this.scene.start('Journey', { save: ng } satisfies JourneyData));
        return;
      }
      if (id === 'next') {
        this.go(() => this.scene.start('Camp', { save } satisfies CampData));
        return;
      }
      if (id === 'title') {
        this.go(() => this.scene.start('Title'));
        return;
      }
      this.go(() => this.scene.start('Battle', { save }));
    }, spacing, { fontSize: narrow ? 16 : 20 });
    return menuY - spacing / 2;
  }

  private drawRoster(save: SaveData): void {
    const cols = CONTENT.width < 700 ? 2 : 4;
    const rows = Math.ceil(save.roster.length / cols);
    const cardW = Math.min(222, Math.floor((CONTENT.width - 32 - (cols - 1) * 10) / cols));
    const cardH = 70;
    if (save.roster.some((r) => canPromote(r, DB))) {
      this.add.text(CONTENT.x + CONTENT.width - 16, this.rosterTop + rows * 78, 'Borda verde: pronto para promover (nível 5+) · ★ avançada · ★★ mestra', {
        fontFamily: FONT_UI, fontSize: '11px', color: '#7CFC9A',
      }).setOrigin(1, 0);
    }
    // Quem saiu do time na fase que acabou de terminar (a traição do Corvin).
    const cleared = DB.chapters[save.chapterId]?.stageIds[save.nextStageIndex - 1];
    const justLeft = (cleared && DB.stages[cleared]?.leavesOnClear) || [];
    save.roster.forEach((r, i) => {
      const ch = DB.characters[r.characterId];
      const cls = DB.classes[rosterClassId(r, DB)];
      const x = CONTENT.x + 16 + (i % cols) * (cardW + 10);
      const y = this.rosterTop + Math.floor(i / cols) * (cardH + 8);
      const ready = canPromote(r, DB);
      const active = isActiveMember(r);
      this.add.rectangle(x, y, cardW, cardH, COLORS.panel, 1).setOrigin(0)
        .setStrokeStyle(2, !active ? 0x4a2a2a : ready ? 0x7cfc9a : COLORS.panelBorder);
      const star = (cls.tier ?? 1) > 2 ? ' ★★' : (cls.tier ?? 1) > 1 ? ' ★' : '';
      this.add.text(x + 8, y + 5, `${ch.name}${star}`, { fontFamily: FONT_UI, fontSize: '13px', color: active ? COLORS.accent : '#8a6a6a' });
      const s = r.stats;
      const first = ch.name.split(' ')[0];
      const lines = active
        ? [`${cls.name}  Nv ${r.level}`, `HP ${s.hp} FOR ${s.str} MAG ${s.mag} HAB ${s.skl}`, `VEL ${s.spd} SOR ${s.lck} DEF ${s.def} RES ${s.res}`]
        : r.away && r.alive && r.lost ? [`${first} se perdeu`, 'no Cinzento.']
        : r.away && r.alive ? (justLeft.includes(r.characterId) ? [`${first} partiu na névoa`, 'com a brasa do Farol.'] : [`${first} está do outro`, 'lado da névoa.'])
          : r.away ? ['O Cinzento ergueu', `o corpo de ${first}.`]
            : ['Caiu em batalha.', 'Sua chama não será esquecida.'];
      // Três linhas de 11px cabem nos 70px do cartão sem encostar na borda de baixo.
      this.add.text(x + 8, y + 22, lines.join('\n'), { fontFamily: FONT_UI, fontSize: '11px', color: COLORS.text, lineSpacing: 1 });
    });
  }
}

const COUNT = ['nenhum', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete'];

/** Encerramento da campanha: quantos dos Sete Faróis já brilham (um por capítulo). */
function arcEndText(lit: number): string {
  const n = Math.max(0, Math.min(7, lit));
  if (n === 7) return 'Os Sete Faróis brilham de novo: obrigado por jogar!';
  const left = 7 - n;
  const rest = left === 1 ? 'O último espera' : `Os outros ${COUNT[left]} esperam`;
  return `Fim do arco: ${COUNT[n]} dos Sete Faróis brilham. ${rest}: obrigado por jogar!`;
}
