import { TRACKS, type TrackId } from '../data/music';
import { type ParsedTrack, type ScoreEvent, parseTrack } from './music-score';
import { isMuted } from './sfx';

/**
 * Toca a trilha sonora por síntese (WebAudio), no mesmo AudioContext do Phaser.
 * Um agendador com antecedência (lookahead) marca as notas ~150 ms à frente,
 * então a música não engasga com o jogo. Falha em silêncio sem WebAudio.
 */

const LOOKAHEAD = 0.15;
const TICK_MS = 25;
const FADE = 0.4;
/** Volume de cada voz (antes do volume geral). */
const VOICE_GAIN = { lead: 0.32, harmony: 0.2, bass: 0.42, drums: 0.5 };
const DEFAULT_WAVES = { lead: 'square', harmony: 'triangle', bass: 'triangle' } as const;

interface Playing {
  id: TrackId;
  track: ParsedTrack;
  gain: GainNode;
  /** Instante (ctx) do passo 0 da passada atual. */
  start: number;
  index: number;
  waves: { lead: OscillatorType; harmony: OscillatorType; bass: OscillatorType };
  /** Faixa que volta a tocar quando uma vinheta termina. */
  then?: TrackId;
}

const parsed = new Map<TrackId, ParsedTrack>();
function getTrack(id: TrackId): ParsedTrack {
  let t = parsed.get(id);
  if (!t) {
    t = parseTrack(TRACKS[id]);
    parsed.set(id, t);
  }
  return t;
}

export class MusicPlayer {
  private ctx?: AudioContext;
  private master?: GainNode;
  private noise?: AudioBuffer;
  private playing?: Playing;
  private timer?: ReturnType<typeof setInterval>;
  private volume = 6;
  private wasMuted = false;

  /** Liga o tocador ao AudioContext do jogo (pode ser chamado de novo). */
  attach(ctx: AudioContext | undefined): void {
    if (!ctx || this.ctx === ctx) return;
    try {
      this.ctx = ctx;
      this.master = ctx.createGain();
      this.master.gain.value = this.masterLevel();
      this.master.connect(ctx.destination);
      const len = Math.floor(ctx.sampleRate * 0.3);
      this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
      this.timer ??= setInterval(() => this.tick(), TICK_MS);
    } catch {
      this.ctx = undefined;
    }
  }

  get current(): TrackId | undefined {
    return this.playing?.id;
  }

  /** Volume de 0 a 10. */
  setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(10, Math.round(v)));
    this.applyMaster();
  }

  /** Começa uma faixa (com troca suave). Não reinicia se ela já está tocando. */
  play(id: TrackId, opts: { then?: TrackId } = {}): void {
    if (this.playing?.id === id) return;
    this.fadeOutCurrent();
    const ctx = this.ctx;
    if (!ctx || !this.master) {
      this.playing = undefined;
      this.pending = id;
      return;
    }
    try {
      const gain = ctx.createGain();
      gain.gain.value = 1;
      gain.connect(this.master);
      const def = TRACKS[id];
      this.playing = {
        id,
        track: getTrack(id),
        gain,
        start: ctx.currentTime + 0.08,
        index: 0,
        waves: { ...DEFAULT_WAVES, ...def.waves },
        then: opts.then,
      };
      this.pending = undefined;
    } catch {
      this.playing = undefined;
    }
  }

  /** Para a música com fade. */
  stop(): void {
    this.fadeOutCurrent();
    this.playing = undefined;
    this.pending = undefined;
  }

  /** Faixa pedida antes de haver AudioContext (começa quando houver). */
  private pending?: TrackId;

  private masterLevel(): number {
    return isMuted() ? 0 : 0.11 * (this.volume / 10);
  }

  private applyMaster(): void {
    if (!this.ctx || !this.master) return;
    try {
      this.master.gain.setTargetAtTime(this.masterLevel(), this.ctx.currentTime, 0.05);
    } catch {
      /* ignora */
    }
  }

  private fadeOutCurrent(): void {
    const p = this.playing;
    if (!p || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      p.gain.gain.cancelScheduledValues(now);
      p.gain.gain.setValueAtTime(p.gain.gain.value, now);
      p.gain.gain.linearRampToValueAtTime(0, now + FADE);
      const g = p.gain;
      setTimeout(() => g.disconnect(), (FADE + LOOKAHEAD + 0.6) * 1000);
    } catch {
      /* ignora */
    }
  }

  private tick(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    if (this.wasMuted !== isMuted()) {
      this.wasMuted = isMuted();
      this.applyMaster();
    }
    if (this.pending && !this.playing) this.play(this.pending);
    const p = this.playing;
    // Contexto travado (antes do primeiro toque) ou aba em segundo plano: espera.
    if (!p || ctx.state !== 'running') {
      if (p) p.start = ctx.currentTime + 0.08;
      return;
    }
    const now = ctx.currentTime;
    const horizon = now + LOOKAHEAD;
    const step = p.track.stepSeconds;
    let guard = 0;
    while (guard++ < 256) {
      if (p.index >= p.track.events.length) {
        const end = p.start + p.track.length * step;
        if (end > horizon) break;
        if (p.track.loop) {
          p.start = end;
          p.index = 0;
          continue;
        }
        // Vinheta terminou.
        const then = p.then;
        this.playing = undefined;
        if (then) this.play(then);
        return;
      }
      const ev = p.track.events[p.index];
      const t = p.start + ev.step * step;
      if (t > horizon) break;
      if (t < now - 0.05) {
        // Atrasou (aba voltou do segundo plano): ressincroniza sem tocar em rajada.
        p.start += now - t + 0.02;
        continue;
      }
      this.voice(p, ev, t, ev.len * step);
      p.index++;
    }
  }

  private voice(p: Playing, ev: ScoreEvent, t: number, dur: number): void {
    const ctx = this.ctx!;
    try {
      if (ev.drum) {
        this.drum(p.gain, ev.drum, t);
        return;
      }
      if (ev.voice === 'drums' || ev.freq === undefined) return;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = p.waves[ev.voice];
      osc.frequency.value = ev.freq;
      const level = VOICE_GAIN[ev.voice];
      const end = t + Math.max(0.05, dur * 0.92);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(level, t + 0.012);
      g.gain.setValueAtTime(level * 0.8, t + Math.min(0.08, dur * 0.4));
      g.gain.exponentialRampToValueAtTime(0.0001, end);
      osc.connect(g).connect(p.gain);
      osc.start(t);
      osc.stop(end + 0.02);
    } catch {
      /* ignora uma nota */
    }
  }

  private drum(out: GainNode, kind: 'k' | 's' | 'h', t: number): void {
    const ctx = this.ctx!;
    const level = VOICE_GAIN.drums;
    if (kind === 'k') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.12);
      g.gain.setValueAtTime(level * 1.6, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(g).connect(out);
      osc.start(t);
      osc.stop(t + 0.18);
      return;
    }
    if (!this.noise) return;
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    src.buffer = this.noise;
    filter.type = 'highpass';
    filter.frequency.value = kind === 's' ? 1200 : 7000;
    const len = kind === 's' ? 0.12 : 0.035;
    g.gain.setValueAtTime(level * (kind === 's' ? 0.9 : 0.35), t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(filter).connect(g).connect(out);
    src.start(t);
    src.stop(t + len + 0.02);
  }
}

/** Tocador único do jogo. */
export const music = new MusicPlayer();
