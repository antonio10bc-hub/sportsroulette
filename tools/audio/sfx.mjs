// Efectos de Cubilete: dados de resina, cubilete de cuero, tapete y lapiz.
import { SR, bass, biquad, block, clap, epiano, glock, kick, marimba, mix, modal, noiseHit, rnd, triangle, vibes } from './synth.mjs';
import { NOTES, UI, notes, paper, slide, whoosh } from './ui-kit.mjs';

// Dado contra dado: clic de resina. Contra el borde: mas madera. Sobre el tapete: apagado
const click = (f) => mix([modal(f, [[1, 1, 0.03], [1.83, 0.7, 0.022], [3.1, 0.4, 0.013]], 0.045), 0.75], [noiseHit(0.007, 0.005, [['bp', 4600, 0.8]]), 0.45]);
const wood = (f) => mix([modal(f, [[1, 1, 0.075], [2.4, 0.4, 0.035], [4.3, 0.15, 0.016]], 0.09), 0.8], [noiseHit(0.01, 0.007, [['bp', 2600, 0.8]]), 0.4], [modal(170, [[1, 1, 0.08]], 0.09), 0.4]);
const felt = (f) => mix([modal(f, [[1, 1, 0.06], [1.6, 0.4, 0.035]], 0.08, { glide: 0.4 }), 0.9], [noiseHit(0.03, 0.022, [['bp', 900, 0.6]]), 0.5]);
// Trazos de lapiz: raspa mas al empezar cada uno
const pencil = (strokes) => mix(...strokes.map(([at, dur, f]) => [whoosh(dur, f, f * 1.35, { q: 0.8, peak: 0.35 }), 1, at]));
const shake = (n, len) => mix(...Array.from({ length: n }, (_, i) => [click(1500 + rnd() * 1300), 0.35 + rnd() * 0.5, (i / n) * len + rnd() * 0.018]), ...Array.from({ length: 4 }, (_, i) => [felt(260 + rnd() * 60), 0.6, (i / 4) * len]));
const hand = (list, gap, extra = []) => mix([notes(marimba, list, gap, 0.9), 0.75], [notes(glock, list.map(up), gap, 0.5), 0.35], ...extra);
const up = (n) => n.replace(/\d/, (d) => +d + 1);
const chordHit = (list, at) => list.map((n) => [vibes(n, 0.7, 0.75), 0.5, at]);

const carton = (v = 1) => mix([modal(150, [[1, 1, 0.09], [1.7, 0.6, 0.06], [2.9, 0.3, 0.03]], 0.12, { glide: 0.3 }), 0.8 * v], [noiseHit(0.05, 0.035, [['bp', 1100, 0.6]]), 0.6 * v]);
const alegre = (l, gap, extra = []) => mix([notes(marimba, l, gap, 0.9), 0.75], [notes(glock, l.map(up), gap, 0.5), 0.35], ...extra);

// Silbato de árbitro: dos tonos muy juntos y la bolita dando vueltas dentro
const pito = (dur) => { const x = new Float32Array(Math.ceil(dur * SR)); let p = 0, q = 0; for (let i = 0; i < x.length; i++) { const t = i / SR, b = Math.sin(2 * Math.PI * 34 * t); p += 2 * Math.PI * (2620 + 70 * b) / SR; q += 2 * Math.PI * (2790 + 70 * b) / SR; x[i] = (Math.sin(p) + 0.8 * Math.sin(q) + (rnd() - 0.5) * 0.5) * (0.72 + 0.28 * b) * Math.min(1, t / 0.012, (dur - t) / 0.05) * 0.3; } return x; };
// Grada que se levanta: ruido con forma de vocal, muchas voces sueltas y palmas
const grada = (dur) => { const n = Math.ceil(dur * SR), a = new Float32Array(n), env = (t) => Math.min(1, t / 0.18) * Math.max(0, 1 - t / dur) ** 1.3; for (let i = 0; i < n; i++) a[i] = rnd() * 2 - 1; const b = Float32Array.from(a); biquad(a, 'bp', 760, 1.6); biquad(b, 'bp', 1450, 2); const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = (a[i] + b[i] * 0.6) * env(i / SR) * (0.85 + 0.15 * Math.sin(i / SR * 41));
  return mix([x, 0.9], ...Array.from({ length: 14 }, () => { const f = 380 + rnd() * 420, d = 0.4 + rnd() * 0.6; return [slide(f, f * (1.15 + rnd() * 0.3), d, { attack: 0.09, h2: 0.6, wob: 0.03, wobHz: 6 }), 0.035, rnd() * 0.25]; }), ...Array.from({ length: 26 }, () => [clap(0.3 + rnd() * 0.3), 0.13, 0.1 + rnd() * (dur - 0.4)])); };

export const SFX = {
  ...UI,
  ...NOTES,
  // Dados
  throw1: [() => mix([shake(9, 0.3), 1], [whoosh(0.2, 500, 2400), 0.5, 0.24]), -18],
  throw2: [() => mix([shake(8, 0.27), 1], [whoosh(0.2, 550, 2600), 0.5, 0.21]), -18],
  wall1: [() => wood(720), -19], wall2: [() => wood(840), -19], wall3: [() => wood(640), -19],
  click1: [() => click(1900), -21], click2: [() => click(2250), -21], click3: [() => click(1650), -21],
  settle: [() => mix(...[0, 0.05, 0.1, 0.15, 0.2].map((t, i) => [felt(300 + i * 18), 0.8, t], ), ...[0, 0.05, 0.1, 0.15, 0.2].map((t) => [click(1800 + rnd() * 500), 0.22, t])), -21],
  keep: [() => mix([click(1700), 0.8], [slide(460, 760, 0.07), 0.45]), -20],
  unkeep: [() => mix([felt(280), 0.8], [click(1500), 0.4], [slide(640, 400, 0.07), 0.35]), -20],
  // Jugadas, de menos a mas
  trio: [() => hand(['A4', 'D5', 'F#5'], 0.075), -18],
  full: [() => hand(['A4', 'D5', 'F#5', 'A5'], 0.075, [[clap(0.5), 0.35, 0.225]]), -17],
  escalera: [() => hand(['D5', 'E5', 'F#5', 'A5', 'B5', 'D6'], 0.06, [[triangle(0.5), 0.5, 0.3]]), -17],
  poker: [() => mix([hand(['D5', 'F#5', 'A5', 'D6'], 0.08), 0.9], ...chordHit(['D5', 'F#5', 'A5'], 0.36), [clap(0.6), 0.45, 0.36], [clap(0.6), 0.4, 0.52], [kick(0.9), 0.6, 0.36]), -16],
  repoker: [() => mix([hand(['A4', 'D5', 'F#5', 'A5', 'D6'], 0.08), 0.9], ...chordHit(['D5', 'F#5', 'A5', 'D6'], 0.44), [notes(glock, ['D6', 'F#6', 'A6', 'D7', 'A6', 'D7'], 0.075, 0.6), 0.5, 0.46], ...[0.44, 0.6, 0.69, 0.78, 0.94].map((t) => [clap(0.55 + rnd() * 0.15), 0.42, t]), [kick(1), 0.7, 0.44], [kick(0.9), 0.6, 0.78], [triangle(0.6), 0.6, 0.44]), -14],
  // Cartilla
  write: [() => mix([pencil([[0, 0.07, 2300], [0.09, 0.06, 2700], [0.17, 0.1, 2400]]), 0.7], [notes(marimba, ['D5', 'A5'], 0.08, 0.8), 0.6, 0.14]), -18],
  writebig: [() => mix([pencil([[0, 0.07, 2300], [0.09, 0.06, 2700], [0.17, 0.1, 2400]]), 0.6], [notes(marimba, ['D5', 'F#5', 'A5', 'D6'], 0.065, 0.9), 0.7, 0.12], [glock('A6', 0.5, 0.6), 0.5, 0.33]), -17],
  scratch: [() => mix([pencil([[0, 0.13, 1900], [0.16, 0.15, 2100]]), 0.9], [notes(marimba, ['F4', 'D4'], 0.12, 0.6), 0.6, 0.18]), -18],
  // Mesa
  join: [() => mix([click(1800), 0.5], [notes(marimba, ['D5', 'F#5', 'A5'], 0.06, 0.8), 0.8, 0.02]), -18],
  joinbot: [() => mix([click(2100), 0.5], [notes(vibes, ['A5', 'E5', 'B5'], 0.07, 0.7), 0.8, 0.02]), -19],
  leave: [() => mix([click(1500), 0.4], [notes(marimba, ['F#5', 'D5'], 0.08, 0.6), 0.8, 0.02]), -20],
  start: [() => mix([shake(10, 0.34), 0.6], [kick(0.9), 0.6, 0.38], [notes(marimba, ['D5', 'F#5', 'A5', 'D6'], 0.07, 0.9), 0.8, 0.38], [glock('F#6', 0.6, 0.6), 0.5, 0.66]), -15],
  pass: [() => mix([whoosh(0.24, 500, 2200), 0.4], [notes(vibes, ['A4', 'D5', 'F#5'], 0.09, 0.7), 0.8, 0.1]), -19],
  turn: [() => mix([block(760, 0.7), 0.5], [notes(marimba, ['A4', 'D5'], 0.09, 0.8), 0.8]), -19],
  victory: [() => mix([kick(1), 0.7], [notes(marimba, ['A4', 'D5', 'F#5', 'A5'], 0.1, 0.9), 0.8], ...['D5', 'F#5', 'A5', 'D6'].map((n) => [marimba(n, 1, 0.9), 0.5, 0.5]), ...['D4', 'A4', 'F#5'].map((n) => [epiano(n, 1, 0.6), 0.5, 0.5]), [notes(glock, ['D6', 'F#6', 'A6', 'D7'], 0.07, 0.6), 0.5, 0.52], [kick(1), 0.8, 0.5], ...[0.5, 0.76, 0.89, 1.02].map((t) => [clap(0.6), 0.4, t]), [triangle(0.6), 0.5, 0.5]), -14],
  // Deporte
  silbato: [() => mix([pito(0.11), 1], [pito(0.42), 1, 0.17]), -20],
  ovacion: [() => grada(1.7), -21],
  // Caras: risa, llanto, enfado, sorpresa, chulería y amor
  cara1: [() => mix(...[0, 1, 2, 3].map((i) => [slide(620 - i * 50, 470 - i * 40, 0.09, { h2: 0.5 }), 0.8, i * 0.105])), -19],
  cara2: [() => slide(640, 300, 0.62, { h2: 0.4, wob: 0.07, wobHz: 8 }), -20],
  cara3: [() => mix([slide(190, 130, 0.36, { h2: 0.9, wob: 0.22, wobHz: 28 }), 1], [block(240, 0.8), 0.5]), -19],
  cara4: [() => mix([slide(420, 1150, 0.2, { h2: 0.3 }), 0.8], [glock('E6', 0.3, 0.5), 0.4, 0.16]), -20],
  cara5: [() => notes(marimba, ['G4', 'B4', 'D5', 'G5'], 0.055, 0.8), -20],
  cara6: [() => mix([notes(glock, ['E6', 'G6', 'C7'], 0.09, 0.6), 0.7], [vibes('C5', 0.5, 0.5), 0.5]), -20],
  // Final de partida (el de Maleza)
  igual: [() => mix([block(440, 0.8), 0.7], [block(440, 0.7), 0.6, 0.11]), -20],
  fin: [() => mix([alegre(['G4', 'B4', 'D5', 'G5', 'D5', 'G5', 'B5'], 0.1), 1], [kick(1), 0.6, 0.6], [triangle(0.6), 0.6, 0.6], [notes(glock, ['G6', 'B6', 'D7'], 0.08, 0.6), 0.5, 0.68]), -16],
  cuenta: [() => mix(...Array.from({ length: 11 }, (_, i) => [block(700 + i * 45, 0.5), 0.4, (i / 11) ** 0.75 * 0.62]), [marimba('G5', 0.4, 0.9), 0.7, 0.68], [glock('D6', 0.4, 0.5), 0.35, 0.68]), -20],
  puesto: [() => mix([carton(0.7), 0.7], [notes(marimba, ['D5', 'G5'], 0.05, 0.85), 0.7, 0.02]), -20],
  redoble: [() => mix(...Array.from({ length: 38 }, (_, i) => [noiseHit(0.07, 0.05, [['bp', 1900, 0.6], ['hp', 500]]), 0.12 + 0.5 * (i / 38) ** 1.6 + (i % 2 ? 0 : 0.05), i * 0.045]), [slide(110, 210, 1.7, { attack: 0.4 }), 0.12]), -19],
  campeon: [() => mix([kick(1), 0.8], [clap(0.7), 0.45], ...['G4', 'D5', 'G5', 'B5'].map((n) => [marimba(n, 1, 0.95), 0.45]), [bass('G2', 0.5, 0.9), 0.5],
    [notes(marimba, ['G5', 'G5', 'G5', 'B5', 'A5', 'B5'], 0.13, 0.9), 0.7, 0.3], [notes(glock, ['G6', 'G6', 'G6', 'B6', 'A6', 'B6'], 0.13, 0.5), 0.35, 0.3], [bass('D2', 0.4, 0.8), 0.45, 0.69],
    ...['G4', 'B4', 'D5', 'G5', 'D6'].map((n) => [marimba(n, 1, 0.95), 0.45, 1.12]), ...['G5', 'B5', 'D6'].map((n) => [vibes(n, 1.2, 0.7), 0.35, 1.12]), [bass('G2', 1, 0.9), 0.55, 1.12], [kick(1), 0.8, 1.12], [triangle(0.7), 0.6, 1.12],
    ...[1.12, 1.3, 1.42, 1.54].map((t) => [clap(0.6), 0.4, t]), [notes(glock, ['D6', 'G6', 'B6', 'D7', 'G7'], 0.07, 0.6), 0.5, 1.2]), -15],
  dato: [() => mix([paper(0.14), 0.5], [marimba('G5', 0.4, 0.85), 0.7, 0.05], [glock('G6', 0.4, 0.4), 0.3, 0.05]), -20],
};
