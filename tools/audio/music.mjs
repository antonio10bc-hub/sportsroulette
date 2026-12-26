// Música de Sports Roulette: día de deporte al sol. Ukelele, marimba, silbido, palmas y un bajo que empuja.
// Cada pista es una vuelta completa que se repite sin costura.
import { track } from './arranger.mjs';

const EIGHTHS = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5];

export const TRACKS = {
  // Portada y sala: paseo hacia el campo, con silbido
  lobby: () => track({ bpm: 120, swing: 0.58, seed: 11, chords: ['C6', 'Am7', 'Fmaj7', 'G7', 'C6', 'Em7', 'Fmaj7', 'G7sus4 G7', 'Am7', 'Em7', 'Fmaj7', 'C6', 'Dm7', 'G7', 'C6', 'Dm7 G7'] }, (a) => {
    const { S } = a;
    a.bassline([[0, 'r', 0.8], [1.5, '5', 0.4], [2, '8', 0.8], [3, '5', 0.8]], { gain: 0.72, v: 0.74 });
    a.comp(S.uke, [0.5, 1, 2.5, 3], { center: 67, len: 0.25, v: 0.5, gain: 0.44, pan: -0.3, roll: 0.012 });
    a.melody(S.marimba, 0, ['E5 .5 G5 .5 C6 .5 G5 .5 r .5 E5 .5 G5 1', 'A5 .5 G5 .5 E5 .5 C5 .5 r 2', 'A4 .5 C5 .5 F5 .5 A5 .5 r .5 G5 .5 F5 1', 'D5 .5 F5 .5 B5 1 r 2', 'E5 .5 G5 .5 C6 .5 G5 .5 r .5 C6 .5 E6 1', 'D6 .5 B5 .5 G5 1 r 2', 'A5 .5 C6 .5 A5 .5 F5 .5 r .5 A5 .5 G5 1', 'D5 1 G5 1 r 2'], { v: 0.72, gain: 0.64, pan: 0.12 });
    a.melody(S.whistle, 8, ['E6 1.5 C6 .5 A5 2', 'G5 1.5 B5 .5 E5 2', 'A5 1 C6 .5 A5 .5 F5 1 A5 1', 'G5 3 r 1', 'F5 1 A5 1 D6 1.5 C6 .5', 'B5 1 G5 1 D6 2', 'C6 3 r 1', 'r 4'], { v: 0.44, gain: 0.42, pan: 0.04 });
    a.melody(S.vibes, 14, ['r 1 G5 .5 C6 .5 E6 .5 C6 .5 G5 1', 'F5 .5 A5 .5 C6 1 B5 .5 G5 .5 D5 1'], { v: 0.6, gain: 0.46, pan: 0.24 });
    a.groove(S.snap, [[1, 0.5], [3, 0.55]], { gain: 0.5, pan: 0.12 });
    a.groove(S.shaker, EIGHTHS.map((b) => [b, b % 1 ? 0.42 : 0.28]), { gain: 0.42, pan: 0.34, from: 4 });
    a.groove(S.kick, [[0, 0.48], [2, 0.42]], { gain: 0.52 });
    a.groove((v) => S.bongo(290, v), [[2.5, 0.4], [3.5, 0.5]], { gain: 0.36, pan: -0.18, from: 8 });
  }),

  // Partida: ritmo de marcador apretado, sin tapar los efectos
  game: () => track({ bpm: 132, swing: 0.52, seed: 23, reverb: 0.8, chords: ['G6', 'G6', 'Em7', 'Em7', 'Cmaj7', 'Cmaj7', 'D7', 'D7', 'G6', 'Bm7', 'Em7', 'Em7', 'Cmaj7', 'D7', 'G6', 'D7sus4 D7', 'Cmaj7', 'D7', 'Bm7', 'Em7', 'Cmaj7', 'D7', 'G6', 'Am7 D7'] }, (a) => {
    const { S } = a;
    a.bassline([[0, 'r', 0.45], [0.5, 'r', 0.4], [1.5, '8', 0.45], [2, 'r', 0.45], [3, '5', 0.45], [3.5, 'a', 0.4]], { gain: 0.76, v: 0.78 });
    a.comp(S.epiano, [0.5, 1.5, 2.5, 3.5], { center: 66, len: 0.18, v: 0.4, gain: 0.28, pan: -0.28 });
    a.comp(S.uke, [1, 3], { center: 69, len: 0.2, v: 0.5, gain: 0.34, pan: 0.3, from: 8 });
    a.melody(S.marimba, 0, ['D5 .5 G5 .5 r .5 D5 .5 G5 .5 A5 .5 B5 1', 'r 4', 'E5 .5 G5 .5 r .5 E5 .5 G5 .5 A5 .5 B5 1', 'r 2 A5 .5 G5 .5 E5 1', 'E5 .5 G5 .5 r .5 E5 .5 G5 .5 B5 .5 C6 1', 'r 4', 'D5 .5 F#5 .5 r .5 A5 .5 C6 .5 A5 .5 F#5 1', 'r 4'], { v: 0.7, gain: 0.62, pan: 0.1 });
    a.melody(S.vibes, 8, ['B5 1 G5 .5 D5 .5 r 2', 'A5 1 F#5 .5 D5 .5 r 2', 'G5 .5 A5 .5 B5 1 r 2', 'r 4', 'C6 1 B5 .5 G5 .5 r 2', 'A5 .5 F#5 .5 D5 1 r 2', 'B5 1 D6 1 r 2', 'r 4'], { v: 0.62, gain: 0.54, pan: 0.16 });
    a.melody(S.whistle, 16, ['E6 1.5 D6 .5 B5 2', 'A5 1 F#5 1 A5 2', 'D6 1.5 B5 .5 F#5 2', 'G5 3 r 1', 'E5 1 G5 1 C6 1 B5 1', 'A5 1.5 B5 .5 C6 2', 'B5 3 r 1', 'r 4'], { v: 0.4, gain: 0.36, pan: 0 });
    a.groove(S.kick, [[0, 0.56], [1, 0.34], [2, 0.52], [3, 0.34]], { gain: 0.54 });
    a.groove(S.clap, [[1, 0.42], [3, 0.46]], { gain: 0.28, send: 0.25, from: 4 });
    a.groove(S.hat, EIGHTHS.map((b) => [b, b % 1 ? 0.5 : 0.28]), { gain: 0.5, pan: 0.3 });
    a.groove((v) => S.bongo(310, v), [[1.5, 0.5], [2.5, 0.4], [3.5, 0.55]], { gain: 0.36, pan: -0.24, every: 2, on: 1 });
  }),

  // Ronda especial: todos a la vez y más deprisa
  especial: () => track({ bpm: 152, swing: 0.5, seed: 31, reverb: 0.75, chords: ['Am7', 'Am7', 'Fmaj7', 'G7', 'Am7', 'Am7', 'Dm7', 'E7', 'Fmaj7', 'G7', 'Em7', 'Am7', 'Fmaj7', 'G7', 'Am7', 'E7'] }, (a) => {
    const { S } = a;
    a.bassline([[0, 'r', 0.4], [0.5, '8', 0.4], [1, 'r', 0.4], [1.5, '8', 0.4], [2, 'r', 0.4], [2.5, '8', 0.4], [3, '5', 0.4], [3.5, 'a', 0.4]], { gain: 0.72, v: 0.76 });
    a.comp(S.pizz, [0, 0.5, 1.5, 2, 3], { center: 64, len: 0.16, v: 0.55, gain: 0.4, pan: -0.28 });
    a.melody(S.marimba, 0, ['A5 .5 C6 .5 E6 .5 C6 .5 A5 .5 C6 .5 E5 1', 'r 2 E5 .5 G5 .5 A5 1', 'A5 .5 C6 .5 F6 .5 C6 .5 A5 1 r 1', 'B5 .5 D6 .5 G5 1 r 2', 'A5 .5 C6 .5 E6 .5 C6 .5 A5 .5 C6 .5 E5 1', 'r 2 E5 .5 G5 .5 A5 1', 'F5 .5 A5 .5 D6 1 A5 .5 F5 .5 D5 1', 'E5 .5 G#5 .5 B5 1 r 2'], { v: 0.74, gain: 0.62, pan: 0.12 });
    a.melody(S.vibes, 8, ['C6 1.5 A5 .5 F5 2', 'D6 1.5 B5 .5 G5 2', 'E6 1 B5 1 G5 1 E5 1', 'A5 2 r 2', 'C6 1 F6 1 E6 1 C6 1', 'D6 1 B5 1 D6 2', 'C6 .5 B5 .5 A5 1 r 2', 'B5 .5 G#5 .5 E5 1 r 2'], { v: 0.66, gain: 0.56, pan: 0.18 });
    a.melody(S.glock, 14, ['r 2 E6 .5 A6 .5 C7 1', 'r 4'], { v: 0.4, gain: 0.34, pan: 0.3 });
    a.groove(S.kick, [[0, 0.6], [1, 0.5], [2, 0.6], [3, 0.5]], { gain: 0.54 });
    a.groove(S.clap, [[1, 0.46], [3, 0.5]], { gain: 0.3, send: 0.25 });
    a.groove(S.shaker, EIGHTHS.map((b) => [b, b % 1 ? 0.5 : 0.3]), { gain: 0.44, pan: 0.34 });
    a.groove((v) => S.bongo(330, v), [[0.5, 0.4], [1.5, 0.5], [2.75, 0.4], [3.5, 0.55]], { gain: 0.36, pan: -0.22 });
  }),

  // Final: vuelta de honor
  final: () => track({ bpm: 126, swing: 0.56, seed: 41, chords: ['C6', 'G7', 'Am7', 'Fmaj7', 'C6', 'Em7', 'Dm7 G7', 'C6'] }, (a) => {
    const { S } = a, tune = ['G5 .5 C6 .5 E6 1 D6 .5 C6 .5 G5 1', 'B5 .5 D6 .5 G5 1 r 2', 'C6 .5 E6 .5 A5 .5 C6 .5 r .5 B5 .5 A5 1', 'A5 1 C6 1 F6 2', 'E6 .5 D6 .5 C6 .5 G5 .5 r .5 E5 .5 G5 1', 'B5 .5 G5 .5 E5 1 r 2', 'F5 .5 A5 .5 D6 1 B5 .5 D6 .5 G6 1', 'C6 1 r 3'];
    a.bassline([[0, 'r', 0.9], [1, '5', 0.8], [2, '8', 0.9], [3, 'a', 0.8]], { gain: 0.76 });
    a.comp(S.uke, [0.5, 1.5, 2.5, 3.5], { center: 67, len: 0.28, v: 0.58, gain: 0.46, pan: -0.3 });
    a.melody(S.vibes, 0, tune, { v: 0.74, gain: 0.6, pan: 0.12 });
    a.melody(S.marimba, 0, tune, { v: 0.7, gain: 0.5, pan: 0.2, up: -12 });
    a.melody(S.glock, 7, ['r 1 G5 .5 C6 .5 E6 1 r 1'], { v: 0.5, gain: 0.5, pan: 0.35 });
    a.groove(S.kick, [[0, 0.55], [2, 0.5]], { gain: 0.56 });
    a.groove(S.clap, [[1, 0.45], [3, 0.5]], { gain: 0.32, send: 0.3 });
    a.groove(S.shaker, EIGHTHS.map((b) => [b, b % 1 ? 0.5 : 0.3]), { gain: 0.48, pan: 0.36 });
  }),
};
