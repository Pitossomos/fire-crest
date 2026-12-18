/**
 * Trilha sonora em texto (gerada por síntese no navegador, sem arquivos).
 * A notação está descrita em `src/render/music-score.ts`; o passo é uma colcheia
 * e cada compasso 4/4 tem 8 passos.
 */

export type Voice = 'lead' | 'harmony' | 'bass' | 'drums';
export type Drum = 'k' | 's' | 'h';

export interface TrackDef {
  /** Batidas (semínimas) por minuto. */
  bpm: number;
  /** Volta ao início quando acaba (falso = vinheta tocada uma vez). */
  loop: boolean;
  channels: Partial<Record<Voice, string>>;
  /** Forma de onda de cada voz melódica (padrão: lead square, harmony triangle, bass triangle). */
  waves?: Partial<Record<Exclude<Voice, 'drums'>, OscillatorType>>;
}

export type TrackId = 'title' | 'player' | 'enemy' | 'boss' | 'final' | 'tide' | 'herald' | 'avatar' | 'camp' | 'journey' | 'victory' | 'defeat';

export const TRACKS: Record<TrackId, TrackDef> = {
  // Ré menor, lento e épico: arpejos sob uma melodia que sobe.
  title: {
    bpm: 80,
    loop: true,
    channels: {
      lead: 'D4:2 A4:2 D5:4 | C5:2 Bb4:2 F4:4 | G4:2 A4:2 Bb4:2 C5:2 | E5:2 C#5:2 A4:4 |'
        + ' D5:2 F5:2 A5:4 | G5:2 F5:2 D5:4 | E5:2 F5:2 G5:2 E5:2 | C#5:2 E5:2 A4:4',
      harmony: '[ [D3 F3 A3 F3]*2 [Bb2 D3 F3 D3]*2 [C3 E3 G3 E3]*2 [A2 C#3 E3 C#3]*2 ]*2',
      bass: '[ D2:4 D3:4 Bb1:4 Bb2:4 C2:4 C3:4 A1:4 A2:4 ]*2',
      drums: '[ k:4 . k s:2 ]*8',
    },
  },
  // Dó maior, marcha heroica para a fase do jogador.
  player: {
    bpm: 116,
    loop: true,
    channels: {
      lead: 'E4:2 G4:2 C5:3 B4 | A4:2 C5:2 E5:4 | D5:2 C5:2 A4:2 F4:2 | G4:3 A4 B4:2 D5:2 |'
        + ' E5:2 D5 C5 G4:2 E4:2 | A4:2 B4 C5 E5:2 A4:2 | F4:2 A4:2 B4:2 D5:2 | C5:6 .:2',
      harmony: 'G3:4 G3:4 | A3:4 A3:4 | A3:4 A3:4 | B3:4 B3:4 | G3:4 G3:4 | C4:4 C4:4 | A3:4 B3:4 | G3:8',
      bass: 'C3:2 G2:2 C3:2 G2:2 | A2:2 E2:2 A2:2 E2:2 | F2:2 C3:2 F2:2 C3:2 | G2:2 D3:2 G2:2 D3:2 |'
        + ' C3:2 G2:2 C3:2 G2:2 | A2:2 E2:2 A2:2 E2:2 | F2:2 C3:2 G2:2 D3:2 | C3:2 G2:2 C3:4',
      drums: '[ k h s h k k s h ]*8',
    },
  },
  // Lá menor, tenso, para o turno inimigo.
  enemy: {
    bpm: 132,
    loop: true,
    channels: {
      lead: 'A4 . A4 C5 E5:2 D5 C5 | C5:2 A4:2 F4:2 A4:2 | D5 . D5 F5 E5:2 D5 C5 | B4:3 G#4 E4:4 |'
        + ' A4 . A4 C5 E5:2 A5:2 | G5 F5 E5 D5 C5:2 A4:2 | D5:2 F5:2 E5:2 D5:2 | G#4:2 B4:2 E5:4',
      harmony: '[ E4:8 C4:8 D4:8 G#3:8 ]*2',
      bass: '[ [A2 A2 A3 A2]*2 [F2 F2 F3 F2]*2 [D2 D2 D3 D2]*2 [E2 E2 E3 E2]*2 ]*2',
      drums: '[ k h s h k k s s ]*8',
    },
  },
  // Mi menor, rápido, para as fases de chefe.
  boss: {
    bpm: 152,
    loop: true,
    channels: {
      lead: 'E5 E5 . E5 G5:2 F#5 E5 | D5:2 E5:2 C5:4 | D5 D5 . D5 F#5:2 E5 D5 | D#5:2 F#5:2 B4:4 |'
        + ' E5 G5 B5:2 A5 G5 F#5:2 | E5:2 G5:2 C5:2 E5:2 | F#5:2 A5:2 D5:2 F#5:2 | D#5 E5 F#5 A5 B5:4',
      harmony: '[ B3:8 G3:8 A3:8 F#3:8 ]*2',
      bass: '[ [E2 E3]*4 [C2 C3]*4 [D2 D3]*4 [B1 B2]*4 ]*2',
      drums: '[ k h s h k k s k ]*8',
    },
  },
  // Dó menor, órgão e serra: o chefe final do arco (Catedral Solar).
  final: {
    bpm: 144,
    loop: true,
    waves: { lead: 'sawtooth', harmony: 'square', bass: 'triangle' },
    channels: {
      lead: 'C5:2 Eb5:2 G5:3 F5 | Eb5:2 D5:2 C5:4 | Ab4:2 C5:2 Eb5:3 D5 | B4:2 D5:2 G4:4 |'
        + ' C5 Eb5 G5:2 C6:2 Bb5 Ab5 | G5:2 F5:2 Eb5:4 | F5:2 Ab5:2 G5:2 F5:2 | D5 Eb5 F5 B4 C5:4',
      harmony: '[ G3:8 Ab3:8 Eb4:8 D4:8 ]*2',
      bass: '[ [C2 C3]*4 [Ab1 Ab2]*4 [Eb2 Eb3]*4 [G1 G2]*4 ]*2',
      drums: '[ k h s h k s s k ]*8',
    },
  },
  // Ré menor, canção de marujo em ritmo de vaga: a Almirante (Farol das Marés).
  tide: {
    bpm: 140,
    loop: true,
    waves: { lead: 'square', harmony: 'triangle', bass: 'triangle' },
    channels: {
      lead: 'D5:2 A4 D5 F5:2 E5 D5 | C5:2 A4:2 F4:4 | D5:2 F5 G5 A5:2 G5 F5 | E5:2 C5:2 A4:4 |'
        + ' Bb4:2 D5 F5 A5:2 G5 F5 | G5:2 E5:2 C5:4 | D5 E5 F5 G5 A5:2 C#5:2 | D5:6 A4:2',
      harmony: '[ F3:8 C4:8 ]*2 Bb3:8 C4:8 A3:8 A3:8',
      bass: '[ [D2 A2]*4 [F2 C3]*4 ]*2 [Bb1 F2]*4 [C2 G2]*4 [A1 E2]*4 [D2 A2]*4',
      drums: '[ k h h s h h k s ]*8',
    },
  },
  // Fá# menor, frio e sozinho: o Corvin, Arauto do Cinzento (Farol da Névoa).
  // O sexto grau abaixado (Sol natural) deixa a melodia sem chão.
  herald: {
    bpm: 132,
    loop: true,
    waves: { lead: 'triangle', harmony: 'square', bass: 'sawtooth' },
    channels: {
      lead: 'F#5:3 E5 C#5:2 A4:2 | B4:2 C#5:2 D5:4 | E5:3 D5 C#5:2 B4:2 | C#5:6 .:2 |'
        + ' A5:2 G#5 F#5 E5:2 C#5:2 | D5:2 E5:2 F#5:4 | G5:2 F#5:2 E5:2 C#5:2 | F#5:6 .:2',
      harmony: '[ C#4:8 D4:8 B3:8 C#4:8 ]*2',
      bass: '[ [F#2 C#3]*4 [D2 A2]*4 [B1 F#2]*4 [C#2 G#2]*4 ]*2',
      drums: '[ k h h s k h s h ]*8',
    },
  },
  // Mi frígio, pesado e sem ar: o avatar do Cinzento, no coração do Farol do Sol.
  // O Fá natural (segundo grau abaixado) puxa tudo para baixo; a melodia só
  // sobe no fim, como a luz voltando.
  avatar: {
    bpm: 144,
    loop: true,
    waves: { lead: 'sawtooth', harmony: 'square', bass: 'sawtooth' },
    channels: {
      lead: 'E5:2 F5:2 E5:2 B4:2 | C5:3 B4 A4:2 G4:2 | F4:2 G4:2 A4:2 B4:2 | E4:6 .:2 |'
        + ' E5:2 G5:2 F5:2 E5:2 | D5:2 C5:2 B4:4 | C5:2 D5:2 E5:2 F5:2 | E5:6 .:2',
      harmony: '[ E4:8 F4:8 D4:8 B3:8 ]*2',
      bass: '[ [E2 B2]*4 [F2 C3]*4 [D2 A2]*4 [E2 B2]*4 ]*2',
      drums: '[ k k s h k s k s ]*8',
    },
  },
  // Fá maior, calmo: flauta e violão à beira da fogueira.
  camp: {
    bpm: 76,
    loop: true,
    waves: { lead: 'triangle', harmony: 'square', bass: 'sine' },
    channels: {
      lead: 'A4:3 G4 F4:2 C5:2 | D5:4 C5:2 A4:2 | Bb4:2 A4:2 G4:2 F4:2 | G4:6 .:2 |'
        + ' A4:2 C5:2 F5:3 E5 | D5:2 C5:2 A4:4 | G4:2 Bb4:2 A4:2 G4:2 | F4:6 .:2',
      harmony: '[ [F3 A3 C4 A3]*2 [D3 F3 A3 F3]*2 [Bb2 D3 F3 D3]*2 [C3 E3 G3 E3]*2 ]*2',
      bass: '[ F2:8 D2:8 Bb1:8 C2:8 ]*2',
    },
  },
  // Sol maior, aventura, para o mapa da jornada.
  journey: {
    bpm: 108,
    loop: true,
    channels: {
      lead: 'D5:2 B4 D5 G5:4 | F#5:2 E5 D5 A4:4 | B4:2 C5 D5 E5:2 G5:2 | E5:2 D5:2 C5:2 B4:2 |'
        + ' D5:2 G5:2 B5:3 A5 | F#5:2 A5:2 D5:4 | E5:2 F#5 G5 B4:4 | C5:2 D5:2 E5:2 F#5:2',
      harmony: '[ B3:8 A3:8 B3:8 G3:8 ]*2',
      bass: '[ G2:2 D3:2 G2:2 D3:2 D2:2 A2:2 D2:2 A2:2 E2:2 B2:2 E2:2 B2:2 C2:2 G2:2 C2:2 G2:2 ]*2',
      drums: '[ k h h k s h h h ]*8',
    },
  },
  // Vinheta de vitória.
  victory: {
    bpm: 140,
    loop: false,
    channels: {
      lead: 'G4 C5 E5 G5:3 E5 G5:4 | A5:2 G5:2 E5:2 C5:2 | D5:2 E5:2 C5:9',
      harmony: 'E4:8 G4:8 F4:4 G4:4 E4:8',
      bass: 'C3:4 G2:4 E3:4 C3:4 F2:4 G2:4 C3:8',
      drums: '[ k:2 s:2 ]*6 k k s s k:4',
    },
  },
  // Vinheta de derrota.
  defeat: {
    bpm: 84,
    loop: false,
    channels: {
      lead: 'A4:2 G4:2 E4:2 C4:2 D4:3 B3 A3:8',
      harmony: 'C4:8 A3:4 G#3:8',
      bass: 'A2:8 F2:4 E2:8',
    },
  },
};
