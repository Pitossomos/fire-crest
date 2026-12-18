import Phaser from 'phaser';
import { DB, lookup } from '../data';
import { type AttackOutcome, BattleState, type RangeInfo } from '../core/battle-state';
import { type Point, pointKey, samePoint } from '../core/grid';
import { buildPath } from '../core/pathfinding';
import type { Unit } from '../core/unit';
import { MapView } from '../render/MapView';
import { UnitSprite } from '../render/UnitSprite';
import { SidePanel } from '../render/SidePanel';
import { ActionMenu, type MenuOption } from '../render/ActionMenu';
import { showPhaseBanner } from '../render/PhaseBanner';
import { ForecastPanel } from '../render/ForecastPanel';
import { floatText, levelUpPopup, outcomeBanner } from '../render/effects';
import { dangerZone } from '../core/danger';
import { isHidden, visibleTiles } from '../core/fog';
import { actionOrder, planAction } from '../core/ai';
import { evaluate } from '../core/objectives';
import { type EventEffects, EventEngine } from '../core/events';
import { runDialogue } from './DialogueScene';
import type { ResultData } from './ResultScene';
import type { BattleData, EndingData } from './scene-data';
import {
  applyVictory, buildStageUnits, closingDialogue, currentStageId, devSaveForStage, isChapterDone, openingDialogue, startNextChapter,
} from '../core/campaign';
import { applySkirmish, generateSkirmish } from '../core/skirmish';
import { battleHeroes, highlightText, stageMvp } from '../core/records';
import { difficultyOf } from '../core/difficulty';
import { enemyFloor } from '../core/ngplus';
import { battleTrack } from '../core/battle-music';
import type { SaveData } from '../data/types';
import { loadSave, writeSave } from '../save/save';
import { clearSuspend, writeSuspend } from '../save/suspend';
import { restoreBattle, snapshotBattle } from '../core/suspend';
import { playSfx, toggleMute } from '../render/sfx';
import { music } from '../render/music';
import { critCutIn, damageNumber, healSparkles, hitStop, levelUpColumn, shake, sparkColors, sparks } from '../render/impact';
import { speechBubble } from '../render/SpeechBubble';
import { MOTION, timeScaleFor } from '../render/motion';
import { Ambience } from '../render/Ambience';
import { QuoteBook } from '../core/quotes';
import type { LevelUp } from '../core/leveling';
import { forecast } from '../core/combat';
import { MAP_AREA, TILE, VIEW } from '../render/layout';

/** Modos de interação do jogador. */
type Mode = 'idle' | 'selected' | 'moving' | 'menu' | 'inspect' | 'targeting' | 'busy';

interface Targeting {
  kind: 'attack' | 'heal';
  sel: Selection;
  targets: Unit[];
  index: number;
}

interface Selection {
  unit: Unit;
  origin: Point;
  range: RangeInfo;
  moveKeys: Set<string>;
}

/** Cor da faixa de crítico por facção. */
const FACTION_BAND = { player: 0x1f4f8a, enemy: 0x8a1f2a, ally: 0x2f7a3a } as const;

const HELP: Record<Mode, string> = {
  idle: 'Setas/WASD ou mouse: cursor · Z/Enter/clique: selecionar · E: encerrar turno · Q: zona de perigo · M: som',
  selected: 'Escolha o destino (azul). Vermelho = alcance da arma · X/Esc/botão direito: cancelar',
  moving: '',
  menu: '↑/↓: escolher · Z/Enter/clique: confirmar · X/Esc: voltar',
  inspect: 'Alcance de ameaça da unidade · X/Esc/clique: fechar',
  targeting: 'Escolha o alvo: setas/mouse alternam · Z/Enter/clique: atacar · X/Esc: voltar',
  busy: '',
};

/** Ajuda para o celular (botões virtuais e toque no mapa). */
const TOUCH_HELP: Record<Mode, string> = {
  idle: 'Toque numa unidade ou use o direcional · ✓ seleciona · ✓ no vazio: perigo e fim de turno · ⚙ tela',
  selected: 'Toque no destino (azul) · vermelho = alcance da arma · ✕ cancela',
  moving: '',
  menu: 'Toque na ação ou use ▲/▼ e ✓ · ✕ volta',
  inspect: 'Alcance de ameaça da unidade · ✕ fecha',
  targeting: 'Toque no alvo ou use ◀/▶ · ✓ ataca · ✕ volta',
  busy: '',
};

/** Primeiro nome do herói, sem título (Sir, Ser, Irmã). */
function shortName(characterId: string): string {
  const words = (DB.characters[characterId]?.name ?? characterId).split(' ');
  return words.find((w) => !['Sir', 'Ser', 'Irmã'].includes(w)) ?? words[0];
}

/**
 * Controlador da batalha: traduz entrada do jogador em comandos para o
 * BattleState (lógica pura) e mantém a visualização sincronizada.
 */
export class BattleScene extends Phaser.Scene {
  private state!: BattleState;
  private mapView!: MapView;
  private panel!: SidePanel;
  private menu!: ActionMenu;
  private sprites = new Map<string, UnitSprite>();
  private mode: Mode = 'idle';
  /** Zona de perigo visível (Q ou menu do mapa); continua ligada entre os turnos. */
  dangerOn = false;
  private cursor: Point = { x: 0, y: 0 };
  private selection?: Selection;
  private menuCancel?: () => void;
  private forecastPanel!: ForecastPanel;
  private eventEngine!: EventEngine;
  private quotes!: QuoteBook;
  private ambience?: Ambience;
  private save!: SaveData;
  private ended = false;
  /** Resultado final (lido por testes de ponta a ponta). */
  outcome?: 'victory' | 'defeat';
  private targeting?: Targeting;
  /** Troca de layout/zoom esperando a cena ficar ociosa. */
  private pendingRelayout = false;
  private inDialogue = false;
  /** A batalha é da campanha gravada e pode ser suspensa. */
  private canSuspend = false;
  /** Semente da escaramuça de treino (ausente nas fases da campanha). */
  private skirmish?: number;
  /** Turbo da fase inimiga (Enter/✓ durante o turno deles): 4×, sem cut-ins nem balões. */
  private turbo = false;
  /** Um painel que fecha com qualquer tecla está aberto (ex.: level-up). */
  private awaitingInput = false;
  /** Névoa do Cinzento: tiles à vista (ausente = fase sem névoa; lido por testes de ponta a ponta). */
  fogVisible?: Set<string>;

  constructor() {
    super('Battle');
  }

  /** Estado da batalha (somente leitura; usado por testes de ponta a ponta). */
  get battle(): BattleState {
    return this.state;
  }

  create(data: BattleData): void {
    // Sem save (atalho de desenvolvimento): campanha Casual começando na fase pedida.
    this.save = data.save ?? devSaveForStage(data.stageId ?? 'c1s1', DB);
    if (data.resume) {
      // Continuar uma batalha suspensa: estado, RNG e eventos de onde pararam.
      const back = restoreBattle(data.resume, this.save, DB);
      this.state = back.state;
      this.eventEngine = back.events;
    } else {
      const picked = data.skirmish !== undefined
        ? generateSkirmish(data.skirmish, this.save, DB)
        : lookup(DB.stages, currentStageId(this.save, DB) ?? data.stageId ?? 'c1s1', 'Fase');
      // ?fog=1 (desenvolvimento): a mesma fase, na névoa.
      const stage = data.fog ? { ...picked, fog: true } : picked;
      const units = buildStageUnits(stage, this.save, DB);
      // O treino já escala os inimigos pelo time; o piso do NG+ é só da campanha.
      const floor = data.skirmish !== undefined ? 0 : enemyFloor(units.filter((u) => u.faction === 'player'), this.save);
      this.state = new BattleState(stage, DB, {
        seed: data.seed, units, bonds: this.save.bonds, difficulty: difficultyOf(this.save), roster: this.save.roster, enemyFloor: floor,
      });
      this.eventEngine = new EventEngine(this.state);
    }
    const stage = this.state.stage;
    // Só suspende batalhas da campanha gravada (não as abertas por atalho de desenvolvimento).
    this.skirmish = data.skirmish;
    const stored = data.save && data.skirmish === undefined ? loadSave() : undefined;
    this.canSuspend = !!stored && stored.chapterId === this.save.chapterId && stored.mode === this.save.mode
      && stored.nextStageIndex === this.save.nextStageIndex;
    this.cameras.main.fadeIn(350);
    this.quotes = new QuoteBook(DB);
    this.sprites.clear();
    this.mode = 'busy';
    this.selection = undefined;

    this.mapView = new MapView(this, this.state.map);
    this.ambience = new Ambience(this, this.state.map, stage.timeOfDay);
    for (const u of this.state.livingUnits) this.sprites.set(u.id, new UnitSprite(this, u));
    this.panel = new SidePanel(this, stage.name, stage.objective.description);
    this.menu = new ActionMenu(this);
    this.forecastPanel = new ForecastPanel(this);
    this.targeting = undefined;
    this.pendingRelayout = false;
    this.ended = false;
    this.outcome = undefined;
    this.turbo = false;
    // Velocidade das animações: vale para tweens e temporizadores da cena e
    // acompanha a preferência (painel ⚙) e o turbo a cada quadro.
    this.events.on(Phaser.Scenes.Events.UPDATE, this.applySpeed, this);

    const lord = this.state.unitsOf('player').find((u) => u.isLord) ?? this.state.unitsOf('player')[0];
    this.fogVisible = undefined;
    this.refreshFog();
    if (lord) this.mapView.centerOn(lord.position);
    this.setCursor(lord ? lord.position : { x: 0, y: 0 });
    this.bindInput();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.events.off(Phaser.Scenes.Events.UPDATE, this.applySpeed, this);
      this.mapView.destroy();
      this.ambience?.destroy();
    });

    void (data.resume ? this.resumeIntro() : this.intro());
  }

  /** Batalha retomada: sem o diálogo de abertura, direto para o banner da fase. */
  private async resumeIntro(): Promise<void> {
    await this.wait(300);
    await this.announcePhase();
    this.setMode('idle');
    // Suspensa logo depois da última ação do turno: segue para a fase inimiga.
    if (this.state.phaseExhausted()) void this.runEndPhase();
  }

  /** Grava a batalha para continuar depois (só na vez do jogador, com a cena ociosa). */
  private suspend(): void {
    if (!this.canSuspend || this.ended || this.state.phase !== 'player') return;
    writeSuspend(snapshotBattle(this.state, this.eventEngine, this.save));
  }

  /** Diálogo de abertura → banner do turno 1 → eventos de início de turno. */
  private async intro(): Promise<void> {
    await this.wait(300);
    // A abertura também depende do save (o Corvin Esvaído no Clássico).
    await this.dialogue(openingDialogue(this.state.stage, this.save));
    await this.announcePhase();
    await this.runEvents(this.eventEngine.turnStart());
    this.setMode('idle');
  }

  /** Mostra os efeitos de eventos: reforços surgem, recrutas mudam de cor, diálogos rodam. */
  private async runEvents(effects: EventEffects[]): Promise<void> {
    for (const fx of effects) {
      for (const u of fx.spawned) {
        const sprite = new UnitSprite(this, u);
        this.sprites.set(u.id, sprite);
        this.refreshFog();
        // Reforços que chegam na névoa não se anunciam.
        if (this.fogHidden(u)) continue;
        this.mapView.ensureVisible(u.position, 2, false);
        await sprite.fadeIn();
      }
      for (const u of fx.recruited) {
        this.sprites.get(u.id)?.applyTexture();
        this.sprites.get(u.id)?.refresh();
        await floatText(this, u.x, u.y, 'Recrutado!', '#9cc0ff', 18);
      }
      for (const u of fx.rejoined) {
        this.sprites.get(u.id)?.applyTexture();
        this.sprites.get(u.id)?.refresh();
        await floatText(this, u.x, u.y, 'Voltou!', '#ffd27a', 18);
      }
      await this.dialogue(fx.dialogue);
      // A despedida: o Esvaído descansa e some devagar, depois da conversa.
      for (const u of fx.departed) {
        this.mapView.ensureVisible(u.position, 2, false);
        await this.sprites.get(u.id)?.dissolve();
      }
    }
    this.refreshPanel();
  }

  // -------------------------------------------------------------------------
  // Entrada
  // -------------------------------------------------------------------------

  private bindInput(): void {
    this.input.mouse?.disableContextMenu();
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => this.onKey(ev.code));
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.menu.isOpen) {
        this.menu.hoverAt(pointer.x, pointer.y);
        return;
      }
      if (this.mode === 'busy' || this.mode === 'moving') return;
      const tile = this.mapView.toTile(pointer.x, pointer.y);
      if (!tile || samePoint(tile, this.cursor)) return;
      if (this.mode === 'targeting') {
        const i = this.targeting!.targets.findIndex((t) => samePoint(t.position, tile));
        if (i >= 0) this.selectTarget(i);
        return;
      }
      this.setCursor(tile);
    });
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.ended) return;
      if (!pointer.rightButtonDown() && this.startTurbo()) return;
      if (pointer.rightButtonDown()) {
        this.cancel();
        return;
      }
      if (this.menu.isOpen) {
        // A linha inteira é clicável; na borda do menu, nada acontece; fora dele, cancela.
        if (this.menu.clickAt(pointer.x, pointer.y) === 'outside') this.cancel();
        return;
      }
      const tile = this.mapView.toTile(pointer.x, pointer.y);
      if (!tile) return;
      if (this.mode === 'targeting') {
        const i = this.targeting!.targets.findIndex((t) => samePoint(t.position, tile));
        if (i >= 0) {
          this.selectTarget(i);
          this.confirm();
        }
        return;
      }
      this.setCursor(tile);
      this.confirm();
    });
  }

  private onKey(code: string): void {
    if (code === 'KeyM') {
      this.panel.setHelp(toggleMute() ? 'Som desligado (M para ligar).' : 'Som ligado (M para desligar).');
      return;
    }
    if (this.ended) return;
    if (['Enter', 'KeyZ', 'Space'].includes(code) && this.startTurbo()) return;
    const dirs: Record<string, Point> = {
      ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 },
      ArrowDown: { x: 0, y: 1 }, KeyS: { x: 0, y: 1 },
      ArrowLeft: { x: -1, y: 0 }, KeyA: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 }, KeyD: { x: 1, y: 0 },
    };
    if (this.menu.isOpen) {
      if (code === 'ArrowUp' || code === 'KeyW') this.menu.moveSelection(-1);
      else if (code === 'ArrowDown' || code === 'KeyS') this.menu.moveSelection(1);
      else if (['Enter', 'KeyZ', 'Space'].includes(code)) this.menu.confirm();
      else if (['Escape', 'KeyX', 'Backspace'].includes(code)) this.cancel();
      return;
    }
    const d = dirs[code];
    if (d && this.mode === 'targeting') {
      const t = this.targeting!;
      this.selectTarget((t.index + (d.x + d.y > 0 ? 1 : -1) + t.targets.length) % t.targets.length);
      return;
    }
    if (d) {
      if (this.mode === 'busy' || this.mode === 'moving') return;
      const next = { x: this.cursor.x + d.x, y: this.cursor.y + d.y };
      if (this.state.map.inBounds(next)) {
        playSfx(this, 'cursor');
        this.setCursor(next);
      }
    } else if (['Enter', 'KeyZ', 'Space'].includes(code)) {
      this.confirm();
    } else if (['Escape', 'KeyX', 'Backspace'].includes(code)) {
      this.cancel();
    } else if (code === 'KeyE' && this.mode === 'idle') {
      void this.runEndPhase();
    } else if (code === 'KeyQ' && this.mode !== 'busy' && this.mode !== 'moving') {
      this.toggleDanger();
    }
  }

  // -------------------------------------------------------------------------
  // Ações
  // -------------------------------------------------------------------------

  private confirm(): void {
    const p = this.cursor;
    switch (this.mode) {
      case 'idle': {
        const u = this.visibleUnitAt(p);
        if (u && u.faction === this.state.phase && u.faction === 'player' && u.canAct()) this.select(u);
        else if (u) this.inspect(u);
        else this.openMapMenu();
        break;
      }
      case 'selected': {
        const sel = this.selection!;
        const other = this.visibleUnitAt(p);
        if (sel.moveKeys.has(pointKey(p))) {
          void this.moveSelected(p);
        } else if (other && other !== sel.unit && other.faction === 'player' && other.canAct()) {
          this.deselect();
          this.select(other);
        }
        break;
      }
      case 'inspect':
        this.clearInspect();
        break;
      case 'targeting': {
        const t = this.targeting!;
        if (t.kind === 'attack') void this.executeAttack(t.sel.unit, t.targets[t.index]);
        else void this.executeHeal(t.sel.unit, t.targets[t.index]);
        break;
      }
      default:
        break;
    }
  }

  private cancel(): void {
    if (this.mode !== 'idle' && this.mode !== 'busy') playSfx(this, 'cancel');
    if (this.menu.isOpen) {
      const back = this.menuCancel;
      this.menu.close();
      this.menuCancel = undefined;
      back?.();
      return;
    }
    if (this.mode === 'selected') this.deselect();
    else if (this.mode === 'inspect') this.clearInspect();
    else if (this.mode === 'targeting') this.cancelTargeting();
  }

  private select(unit: Unit): void {
    playSfx(this, 'select');
    const range = this.state.rangeFor(unit);
    this.selection = { unit, origin: unit.position, range, moveKeys: new Set(range.move.map(pointKey)) };
    this.mapView.showRanges(range.move, range.attack, unit.weapon.type === 'staff' ? 'heal' : 'attack');
    this.sprites.get(unit.id)?.setSelected(true);
    this.setMode('selected');
    this.refreshPanel();
  }

  private deselect(): void {
    if (this.selection) this.sprites.get(this.selection.unit.id)?.setSelected(false);
    this.selection = undefined;
    this.mapView.clearRanges();
    this.setMode('idle');
    this.refreshPanel();
  }

  private inspect(unit: Unit): void {
    const range = this.state.rangeFor(unit);
    this.mapView.showRanges(range.move, range.attack, unit.weapon.type === 'staff' ? 'heal' : 'attack');
    this.setMode('inspect');
  }

  private clearInspect(): void {
    this.mapView.clearRanges();
    this.setMode('idle');
  }

  private async moveSelected(to: Point): Promise<void> {
    const sel = this.selection!;
    this.setMode('moving');
    this.mapView.clearRanges();
    this.sprites.get(sel.unit.id)?.setSelected(false);
    const path = this.state.moveUnit(sel.unit, to);
    if (path.length > 1) playSfx(this, 'move');
    await this.sprites.get(sel.unit.id)?.walk(path);
    this.refreshFog();
    this.openUnitMenu(sel);
  }

  private openUnitMenu(sel: Selection): void {
    const u = sel.unit;
    const options: MenuOption[] = [];
    const targets = this.state.targetsInRange(u).filter((t) => !this.fogHidden(t));
    const healable = this.state.healTargets(u);
    const talks = this.eventEngine.talkOptions(u);
    if (this.state.canSeize(u)) options.push({ id: 'seize', label: 'Tomar' });
    if (targets.length > 0) options.push({ id: 'attack', label: 'Atacar' });
    if (healable.length > 0) options.push({ id: 'heal', label: 'Curar' });
    talks.forEach(([, other], i) => options.push({ id: `talk:${i}`, label: `Conversar (${other.name.split(' ')[0]})` }));
    if (this.state.canInvestigate(u)) options.push({ id: 'investigate', label: 'Investigar' });
    if (u.items.length > 0) options.push({ id: 'item', label: 'Item' });
    options.push({ id: 'wait', label: 'Esperar' });
    this.menuCancel = () => this.undoMove(sel);
    this.setMode('menu');
    const { x, y } = this.mapView.toScreen(u.position);
    this.menu.open(x + TILE + 6, y - 6, options, (id) => {
      this.menuCancel = undefined;
      if (id === 'wait') void this.finishAction(u);
      else if (id === 'attack') this.startTargeting('attack', sel, targets);
      else if (id === 'heal') this.startTargeting('heal', sel, healable);
      else if (id === 'item') this.openItemMenu(sel);
      else if (id === 'investigate') void this.executeInvestigate(u);
      else if (id.startsWith('talk:')) void this.executeTalk(u, talks[Number(id.slice(5))][0]);
      else if (id === 'seize') {
        this.state.seize(u);
        void this.finishAction(u);
      }
    });
  }

  private openItemMenu(sel: Selection): void {
    const u = sel.unit;
    const options: MenuOption[] = u.items.map((it, i) => ({
      id: String(i), label: `${it.def.name} (${it.uses})`, enabled: u.hp < u.maxHp,
    }));
    options.push({ id: 'back', label: 'Voltar' });
    this.menuCancel = () => this.openUnitMenu(sel);
    this.setMode('menu');
    this.panel.setHelp(u.hp < u.maxHp ? 'Escolha o item para usar.' : `${u.name} está com o HP cheio.`);
    const { x, y } = this.mapView.toScreen(u.position);
    this.menu.open(x + TILE + 6, y - 6, options, (id) => {
      this.menuCancel = undefined;
      if (id === 'back') {
        this.openUnitMenu(sel);
        return;
      }
      void this.executeItem(u, Number(id));
    });
  }

  private async executeInvestigate(unit: Unit): Promise<void> {
    this.setMode('busy');
    const out = this.state.investigate(unit);
    if (out.gained.length === 0) {
      playSfx(this, 'miss');
      this.panel.setHelp(out.text);
      await floatText(this, unit.x, unit.y, 'Nada aqui', '#cfd8e3', 16);
    } else {
      const rare = !!(out.cache?.weaponId || out.cache?.armorId);
      playSfx(this, rare ? 'levelup' : 'heal');
      for (const g of out.gained) await floatText(this, unit.x, unit.y, g, rare ? '#ffd34d' : '#9fe3b0', 16);
      await this.dialogue([{ speakerId: 'narrator', side: 'left', text: out.text }]);
    }
    this.refreshPanel();
    await this.finishAction(unit);
  }

  private async executeItem(unit: Unit, index: number): Promise<void> {
    this.setMode('busy');
    const amount = this.state.useItem(unit, index);
    playSfx(this, 'heal');
    this.sprites.get(unit.id)?.refresh();
    healSparkles(this, unit.x, unit.y);
    await floatText(this, unit.x, unit.y, `+${amount} HP`, '#7CFC9A', 18);
    await this.finishAction(unit);
  }

  private async executeTalk(unit: Unit, event: Parameters<EventEngine['talk']>[1]): Promise<void> {
    this.setMode('busy');
    const fx = this.eventEngine.talk(unit, event);
    await this.runEvents([fx]);
    await this.finishAction(unit);
  }

  private async executeHeal(healer: Unit, target: Unit): Promise<void> {
    this.targeting = undefined;
    this.mapView.clearRanges();
    this.setMode('busy');
    const out = this.state.healUnit(healer, target);
    playSfx(this, 'heal');
    this.sprites.get(target.id)?.refresh();
    healSparkles(this, target.x, target.y);
    await floatText(this, target.x, target.y, `+${out.amount} HP`, '#7CFC9A', 20);
    if (out.exp) {
      await floatText(this, healer.x, healer.y, `+${out.exp.amount} EXP`, '#9fe3b0', 16);
      await this.celebrateLevelUps(healer, out.exp.levelUps);
    }
    await this.announceBonds(out.bondsReady);
    this.refreshPanel();
    await this.finishAction(healer);
  }

  private startTargeting(kind: Targeting['kind'], sel: Selection, targets: Unit[]): void {
    this.targeting = { kind, sel, targets, index: 0 };
    const tiles = targets.map((t) => t.position);
    this.mapView.showRanges([], tiles, kind === 'heal' ? 'heal' : 'attack');
    this.setMode('targeting');
    this.selectTarget(0);
  }

  private selectTarget(i: number): void {
    const t = this.targeting!;
    t.index = i;
    const target = t.targets[i];
    this.cursor = target.position;
    this.mapView.moveCursor(target.position);
    this.mapView.ensureVisible(target.position);
    this.panel.setTerrain(this.state.map.terrainAt(target.position));
    this.panel.setUnit(target);
    if (t.kind === 'attack') {
      this.showForecast(t.sel.unit, target);
    } else {
      const amount = Math.min(target.maxHp - target.hp, (t.sel.unit.weapon.heal ?? 0) + Math.floor(t.sel.unit.stats.mag / 2));
      this.panel.setHelp(`Curar ${target.name}: +${amount} HP (${target.hp} → ${target.hp + amount}) · Z/Enter: confirmar · X/Esc: voltar`);
    }
  }

  private cancelTargeting(): void {
    const sel = this.targeting!.sel;
    this.targeting = undefined;
    this.forecastPanel.hide();
    this.mapView.clearRanges();
    this.setCursor(sel.unit.position);
    this.openUnitMenu(sel);
  }

  private async executeAttack(attacker: Unit, defender: Unit): Promise<void> {
    this.targeting = undefined;
    this.forecastPanel.hide();
    this.mapView.clearRanges();
    this.setMode('busy');
    const outcome = this.state.attack(attacker, defender);
    await this.playCombat(attacker, defender, outcome);
    await this.finishAction(attacker);
  }

  /** Anima os golpes, mortes, EXP e level-ups de um combate já resolvido. */
  private async playCombat(attacker: Unit, defender: Unit, outcome: AttackOutcome): Promise<void> {
    const byId = (id: string) => (id === attacker.id ? attacker : defender);
    // Primeiro encontro com um inimigo nomeado: diálogo; atacar um chefe: fala curta.
    const talk = this.quotes.bossTalk(attacker, defender);
    if (talk) await this.dialogue(talk);
    else if (defender.boss) await this.say(attacker, this.quotes.quote(attacker, 'bossAttack'));
    for (const strike of outcome.result.strikes) {
      const a = byId(strike.attackerId);
      const d = byId(strike.targetId);
      const aSprite = this.sprites.get(a.id)!;
      const dSprite = this.sprites.get(d.id)!;
      if (strike.hit && strike.crit && !this.turbo) {
        await critCutIn(this, a.name, this.quotes.quote(a, 'crit'), FACTION_BAND[a.faction]);
      }
      await aSprite.lunge(d.position);
      if (!strike.hit) {
        playSfx(this, 'miss');
        dSprite.dodge();
        await floatText(this, d.x, d.y, 'Errou', '#cfd8e3');
      } else {
        playSfx(this, strike.crit ? 'crit' : 'hit');
        dSprite.flash();
        sparks(this, d.x, d.y, sparkColors(a.weapon.type, a.weapon.magic), strike.crit);
        shake(this, strike.crit ? 'heavy' : 'light');
        await hitStop(this, strike.crit ? 120 : 60);
        dSprite.recoil(a.position);
        dSprite.refresh();
        await damageNumber(this, d.x, d.y, strike.damage, strike.crit);
      }
      this.refreshPanel();
    }
    for (const u of [attacker, defender]) {
      if (!u.isAlive()) {
        const last = this.quotes.quote(u, this.save.mode === 'casual' && !u.isLord ? 'retreat' : 'death');
        if (last && u.characterId) await this.dialogue([{ speakerId: u.characterId, side: 'left', text: last, mood: 'sad' }]);
        playSfx(this, 'death');
        await this.sprites.get(u.id)!.dissolve();
        await this.runEvents(this.eventEngine.unitDefeated(u));
      }
    }
    for (const gain of outcome.exp) {
      await floatText(this, gain.unit.x, gain.unit.y, `+${gain.amount} EXP`, '#9fe3b0', 16);
      await this.celebrateLevelUps(gain.unit, gain.levelUps);
    }
    for (const u of [attacker, defender]) await this.say(u, this.quotes.lowHp(u));
    await this.announceBonds(outcome.bondsReady);
    this.refreshSprites();
    this.refreshPanel();
  }

  /** Coração subindo quando um laço libera uma conversa para o acampamento. */
  private async announceBonds(keys: string[] | undefined): Promise<void> {
    for (const key of keys ?? []) {
      const [a, b] = key.split('+');
      const unit = this.state.units.find((u) => u.characterId === a && u.isAlive())
        ?? this.state.units.find((u) => u.characterId === b && u.isAlive());
      if (!unit) continue;
      playSfx(this, 'heal');
      await floatText(this, unit.x, unit.y, `Laço ${shortName(a)} ♥ ${shortName(b)} pronto!`, '#ff9ec7', 15);
    }
  }

  /** Coluna de luz, painel de atributos e a fala do herói para cada nível ganho. */
  private async celebrateLevelUps(unit: Unit, ups: LevelUp[]): Promise<void> {
    for (const up of ups) {
      playSfx(this, 'levelup');
      await levelUpColumn(this, unit.x, unit.y);
      // O painel fecha com qualquer tecla: essa tecla não deve ligar o turbo.
      this.awaitingInput = true;
      try {
        await levelUpPopup(this, unit, up);
      } finally {
        this.awaitingInput = false;
      }
    }
    if (ups.length) await this.say(unit, this.quotes.quote(unit, 'levelUp'));
  }

  /** Balão de fala sobre a unidade (se houver fala). */
  private async say(unit: Unit, text: string | undefined): Promise<void> {
    if (!text || !unit.isAlive() || this.turbo) return;
    this.mapView.ensureVisible(unit.position, 2, false);
    await speechBubble(this, unit.x, unit.y, text);
  }

  private undoMove(sel: Selection): void {
    this.state.undoMove(sel.unit, sel.origin);
    this.sprites.get(sel.unit.id)?.snap();
    this.refreshFog();
    this.setCursor(sel.origin);
    this.select(sel.unit);
  }

  private async finishAction(unit: Unit): Promise<void> {
    this.state.wait(unit);
    this.sprites.get(unit.id)?.refresh();
    this.selection = undefined;
    this.mapView.clearRanges();
    this.refreshPanel();
    if (this.checkOutcome()) return;
    if (unit.isAlive()) {
      this.setMode('busy');
      await this.runEvents(this.eventEngine.tileReached(unit));
    }
    this.setMode('idle');
    if (this.state.phaseExhausted()) void this.runEndPhase();
  }

  private openMapMenu(): void {
    this.setMode('menu');
    this.menuCancel = () => this.setMode('idle');
    const { x, y } = this.mapView.toScreen(this.cursor);
    this.menu.open(x + TILE + 6, y, [
      { id: 'danger', label: this.dangerOn ? 'Esconder zona de perigo' : 'Zona de perigo' },
      { id: 'end', label: 'Encerrar turno' },
      { id: 'cancel', label: 'Cancelar' },
    ], (id) => {
      this.menuCancel = undefined;
      if (id === 'end') void this.runEndPhase();
      else {
        this.setMode('idle');
        if (id === 'danger') this.toggleDanger();
      }
    });
  }

  /** Passa pelas fases não-jogador até voltar ao jogador. */
  private async runEndPhase(): Promise<void> {
    if (this.ended) return;
    this.setMode('busy');
    this.mapView.clearRanges();
    do {
      this.state.endPhase();
      await this.announceBonds(this.state.bondsReadyAtPhaseEnd);
      this.refreshSprites();
      await this.announcePhase();
      await this.showTerrainHeals();
      if (this.state.phase === 'player') await this.runEvents(this.eventEngine.turnStart());
      if (this.checkOutcome()) return;
      if (this.state.phase !== 'player' && (await this.runAiPhase())) return;
    } while (this.state.phase !== 'player');
    this.turbo = false;
    this.refreshSprites();
    const lord = this.state.unitsOf('player').find((u) => u.isLord);
    if (lord) this.setCursor(lord.position);
    this.setMode('idle');
  }

  /** Fase inimiga/aliada: cada unidade decide e age, com animação. Retorna true se a batalha acabou. */
  private async runAiPhase(): Promise<boolean> {
    if (!this.turbo) this.panel.setHelp(VIEW.touch ? '✓: acelerar a fase inimiga' : 'Z/Enter/clique: acelerar a fase inimiga');
    for (const unit of actionOrder(this.state, this.state.unitsOf(this.state.phase))) {
      if (!unit.isAlive() || !unit.canAct()) continue;
      const plan = planAction(this.state, unit);
      const sprite = this.sprites.get(unit.id)!;
      if (!samePoint(plan.moveTo, unit.position)) {
        // Na névoa, a câmera só acompanha quem está à vista.
        if (!this.fogHidden(unit)) this.mapView.ensureVisible(unit.position, 2, false);
        const path = this.state.moveUnit(unit, plan.moveTo);
        await sprite.walk(path, this.fogHidden(unit) ? 0 : 70);
        this.refreshFog();
      }
      if (plan.target) {
        // Quem ataca da névoa aparece antes do golpe.
        this.state.reveal(unit, plan.target);
        this.refreshFog();
        this.mapView.moveCursor(plan.target.position);
        this.mapView.ensureVisible(plan.target.position, 2, false);
        this.showForecast(unit, plan.target);
        await this.wait(550);
        this.forecastPanel.hide();
        const outcome = this.state.attack(unit, plan.target);
        await this.playCombat(unit, plan.target, outcome);
      }
      this.state.wait(unit);
      sprite.refresh();
      if (this.checkOutcome()) return true;
    }
    return false;
  }

  /** Aplica a velocidade das animações (preferência × turbo) aos tweens e temporizadores. */
  private applySpeed(): void {
    const k = timeScaleFor(MOTION.speed, this.turbo);
    if (this.time.timeScale !== k) this.time.timeScale = k;
    if (this.tweens.timeScale !== k) this.tweens.timeScale = k;
  }

  /** Liga o turbo se a fase inimiga estiver rodando (fora de diálogos). Retorna true se ligou agora. */
  private startTurbo(): boolean {
    if (this.turbo || this.mode !== 'busy' || this.state.phase === 'player' || this.inDialogue || this.awaitingInput) return false;
    this.turbo = true;
    this.panel.setHelp('⏩ Turbo: fase inimiga acelerada');
    return true;
  }

  private async showTerrainHeals(): Promise<void> {
    if (this.state.phaseHeals.length === 0) return;
    await Promise.all(this.state.phaseHeals.map((h) => floatText(this, h.unit.x, h.unit.y, `+${h.amount}`, '#7CFC9A', 18)));
    this.refreshSprites();
  }

  /** Verifica vitória/derrota e encerra a batalha se for o caso. */
  private checkOutcome(): boolean {
    if (this.ended) return true;
    const result = evaluate(this.state);
    if (result === 'ongoing') return false;
    this.ended = true;
    this.setMode('busy');
    void this.endBattle(result);
    return true;
  }

  private async endBattle(result: 'victory' | 'defeat'): Promise<void> {
    if (this.canSuspend) clearSuspend();
    this.turbo = false;
    this.menu.close();
    this.forecastPanel.hide();
    this.mapView.clearRanges();
    this.outcome = result;
    outcomeBanner(this, result === 'victory' ? 'Vitória!' : 'Derrota...', result === 'victory' ? 0x8a4a2a : 0x2a2230);
    this.panel.setHelp(result === 'victory'
      ? 'Fase concluída! Pressione Enter ou clique para continuar.'
      : 'Aren caiu e a Crista se apagou... Enter ou clique para continuar.');
    if (result === 'victory') music.play('victory', { then: 'camp' });
    else music.play('defeat');
    await this.wait(600);
    await this.waitForConfirm();
    let save = this.save;
    let highlight: string | undefined;
    if (result === 'victory') {
      const mvp = stageMvp(this.state.tally, battleHeroes(this.state.units));
      if (mvp) highlight = highlightText(DB.characters[mvp]?.name ?? mvp, this.state.tally.row(mvp));
      save = this.skirmish !== undefined ? applySkirmish(this.save, this.state) : applyVictory(this.save, this.state);
      // O fim da fase depende do resultado (a variante Esvaída do Corvin no Clássico).
      await this.dialogue(closingDialogue(this.state.stage, save));
      writeSave(save);
    }
    this.cameras.main.fadeOut(300);
    await this.wait(320);
    const resultData: ResultData = {
      result, stageName: this.state.stage.name, save, skirmish: this.skirmish !== undefined || undefined, highlight,
    };
    // A última fase do jogo: o final (Faróis, epílogos e créditos) antes do resumo.
    if (result === 'victory' && this.skirmish === undefined && isChapterDone(save, DB) && !startNextChapter(save, DB)) {
      this.scene.start('Ending', { save, result: resultData } satisfies EndingData);
      return;
    }
    this.scene.start('Result', resultData);
  }

  private wait(ms: number): Promise<void> {
    return new Promise((resolve) => this.time.delayedCall(ms, () => resolve()));
  }

  private waitForConfirm(): Promise<void> {
    return new Promise((resolve) => {
      const done = (ev?: KeyboardEvent) => {
        if (ev && !['Enter', 'KeyZ', 'Space'].includes(ev.code)) return;
        this.input.keyboard?.off('keydown', done);
        this.input.off('pointerdown', click);
        resolve();
      };
      const click = () => done();
      this.input.keyboard?.on('keydown', done);
      this.input.on('pointerdown', click);
    });
  }

  /** Marcha na fase do jogador; tensão (ou tema do chefe, se houver um vivo) nas outras. */
  private playPhaseMusic(): void {
    music.play(battleTrack(this.state.phase, this.state.stage.bossTheme, this.state.units.some((u) => u.boss && u.isAlive())));
  }

  private async announcePhase(): Promise<void> {
    this.panel.setTurn(this.state.turn, this.state.phase);
    const label = { player: 'Fase do Jogador', enemy: 'Fase Inimiga', ally: 'Fase Aliada' }[this.state.phase];
    playSfx(this, 'phase');
    this.playPhaseMusic();
    await showPhaseBanner(this, this.state.phase === 'player' ? `Turno ${this.state.turn} — ${label}` : label, this.state.phase);
  }

  // -------------------------------------------------------------------------
  // Visualização
  // -------------------------------------------------------------------------

  /** Liga/desliga a zona de perigo (tudo que os inimigos alcançam no próximo turno). */
  private toggleDanger(): void {
    this.dangerOn = !this.dangerOn;
    this.refreshDanger();
    this.panel.setHelp(this.dangerOn
      ? 'Zona de perigo ligada: laranja = inimigos alcançam no próximo turno (Q desliga).'
      : 'Zona de perigo desligada (Q liga).');
  }

  private refreshDanger(): void {
    this.mapView.showDanger(this.dangerOn ? dangerZone(this.state, 'enemy', (u) => !this.fogHidden(u)) : undefined);
  }

  private setMode(mode: Mode): void {
    if (mode === 'idle' && this.mode !== 'idle') this.suspend();
    this.mode = mode;
    if (mode === 'idle') this.refreshDanger();
    this.panel.setHelp((VIEW.touch ? TOUCH_HELP : HELP)[mode]);
    this.mapView.setCursorVisible(mode !== 'busy' && mode !== 'moving');
    if (mode !== 'targeting') this.forecastPanel?.hide();
    if (mode === 'idle' && this.pendingRelayout) {
      this.pendingRelayout = false;
      this.time.delayedCall(0, () => this.relayout());
    }
  }

  /** Roda um diálogo; enquanto ele está aberto, a batalha pode se reorganizar com segurança. */
  private async dialogue(lines: Parameters<typeof runDialogue>[1]): Promise<void> {
    this.inDialogue = true;
    try {
      if (this.pendingRelayout) this.relayout();
      await runDialogue(this, lines);
    } finally {
      this.inDialogue = false;
    }
  }

  /**
   * Reorganiza a tela após trocar a orientação ou o zoom. Seleções e menus
   * abertos são desfeitos (como o botão Voltar); durante animações e turnos
   * inimigos, a troca espera a cena ficar ociosa.
   */
  relayout(): void {
    if (this.ended || !this.state) return;
    for (let i = 0; i < 4 && ['selected', 'inspect', 'targeting', 'menu'].includes(this.mode); i++) this.cancel();
    // Fora do ocioso, só é seguro redesenhar enquanto a batalha espera um
    // diálogo (nenhuma animação em curso); senão, espera.
    if (this.mode !== 'idle' && !this.inDialogue) {
      this.pendingRelayout = true;
      return;
    }
    this.pendingRelayout = false;
    this.rebuildView();
  }

  /** Recria mapa, unidades e painéis a partir do estado (que não muda). */
  private rebuildView(): void {
    this.tweens.killAll();
    this.mapView.destroy();
    this.ambience?.destroy();
    this.menu.close();
    this.forecastPanel.hide();
    this.children.removeAll(true);
    const stage = this.state.stage;
    this.mapView = new MapView(this, this.state.map);
    this.ambience = new Ambience(this, this.state.map, stage.timeOfDay);
    this.sprites.clear();
    for (const u of this.state.units) if (u.isAlive()) this.sprites.set(u.id, new UnitSprite(this, u));
    this.fogVisible = undefined;
    this.refreshFog();
    this.panel = new SidePanel(this, stage.name, stage.objective.description);
    this.panel.setTurn(this.state.turn, this.state.phase);
    this.menu = new ActionMenu(this);
    this.forecastPanel = new ForecastPanel(this);
    this.mapView.centerOn(this.cursor);
    this.setCursor(this.cursor);
    this.setMode(this.mode);
    this.refreshDanger();
  }

  private setCursor(p: Point): void {
    this.cursor = p;
    this.mapView.moveCursor(p);
    this.mapView.ensureVisible(p);
    this.panel.setTerrain(this.state.map.terrainAt(p));
    this.refreshPanel();
    if (this.mode === 'selected' && this.selection) {
      if (this.selection.moveKeys.has(pointKey(p))) this.mapView.showPath(buildPath(this.selection.range.reach, p));
      else this.mapView.clearPath();
    }
  }

  /** Previsão de combate, posicionada para não cobrir os combatentes. */
  private showForecast(attacker: Unit, defender: Unit): void {
    const half = MAP_AREA.height / 2;
    const onTop = this.mapView.toScreen(attacker.position).y < half && this.mapView.toScreen(defender.position).y < half;
    this.forecastPanel.show(forecast(this.state.map, attacker, defender, attacker.position, this.state.support), onTop);
  }

  private refreshPanel(): void {
    this.panel.setUnit(this.visibleUnitAt(this.cursor) ?? this.selection?.unit);
  }

  private refreshSprites(): void {
    for (const s of this.sprites.values()) s.refresh();
    this.refreshFog();
    this.refreshDanger();
  }

  /** Unidade no tile, se o jogador a vê (inimigos na névoa contam como tile vazio). */
  private visibleUnitAt(p: Point): Unit | undefined {
    const u = this.state.unitAt(p);
    return u && !this.fogHidden(u) ? u : undefined;
  }

  /** O inimigo está escondido na névoa agora? */
  fogHidden(unit: Unit): boolean {
    return isHidden(unit, this.fogVisible);
  }

  /** Recalcula a visão: escurece o que está fora dela e esconde os inimigos na névoa. */
  private refreshFog(): void {
    if (!this.state.stage.fog) return;
    const vis = visibleTiles(this.state)!;
    const same = this.fogVisible && vis.size === this.fogVisible.size && [...vis].every((k) => this.fogVisible!.has(k));
    if (!same) {
      this.fogVisible = vis;
      this.mapView.showFog(vis);
    }
    for (const u of this.state.livingUnits) this.sprites.get(u.id)?.setFogHidden(this.fogHidden(u));
  }
}
