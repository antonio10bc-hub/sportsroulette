// TORO MECÁNICO (especial), sin pantalla. La hora y el lado de cada sacudida están decididos desde el principio, así el toro va igual en todos los móviles.
import { F } from './util.js';
import { corta } from './comba.js';
export { corta };
export const TARDE = .12, AMAGO = .42;
export function nuevo(j, T, lim, rnd = Math.random) { const tk = [], la = []; let t = T + 2.8, d = 2.05; while (t < lim + 1) { tk.push(+t.toFixed(2)); la.push(rnd() < .5 ? -1 : 1); d = Math.max(.92, d * .955); t += d * (.94 + rnd() * .16); } return { j, lim, T0: T, n: j.length, fin: false, gan: [], seg: [], k: 0, tk, la, b: Object.fromEntries(j.map(id => [id, { s: [], k: -1, q: -1, v: 1, vk: -1, i: 0 }])) }; }
export const aviso = k => Math.max(.5, 1.15 * Math.pow(.965, k));   // segundos desde que se empieza a inclinar hasta que te tira
export const amaga = (m, k) => !!m.fur && k > 1 && k * 5 % 3 === 0;   // fur: TORO FURIOSO. A veces hace como que va a un lado y se va al otro
// cuánto y hacia dónde se inclina ahora: de −1 a 1
export function inclina(m, T) { const k = m.tk.findIndex(t => t > T - .28); if (k < 0) return { k, i: 0 }; const u = T - (m.tk[k] - aviso(k)), A = aviso(k); if (u <= 0) return { k, i: 0 }; const f = amaga(m, k) ? AMAGO * A : 0; if (u < f) return { k, i: -m.la[k] * .55 * Math.sin(u / f * Math.PI) }; if (T > m.tk[k]) return { k, i: m.la[k] * (1 - (T - m.tk[k]) / .28) }; const p = (u - f) / (A - f); return { k, i: m.la[k] * Math.min(1, .3 * Math.min(1, p * 5) + .7 * p * p) }; }
export const aguanta = (m, s, k) => s.some(([q, l]) => q === k && l === -m.la[k]);   // hay que ir al lado contrario; vale lo último que hiciste
export const vuelve = (m, k) => { const i = m.tk.findIndex(t => t > m.tk[k] + 5); return i < 0 ? m.tk.length : i; };   // segunda vida, como en la comba
export const puntos = (m, id) => m.b[id]?.k < 0 ? m.k : m.b[id]?.k || 0;
export function jugada(m, id, a, T, apunta) { const b = m.b[id], te = +a.te, k = a.k, s = a.s === 1 ? 1 : -1; if (!b || b.k >= 0 || m.fin || !Number.isInteger(k) || !(k >= 0 && k < m.tk.length) || !F(te) || te > T + .6 || te < T - 1.2 || te > m.tk[k] + TARDE + .02 || te < m.tk[k] - aviso(k) - .05) return false; const y = b.s.find(q => q[0] === k); if (y) y[1] = s; else { b.s.push([k, s]); if (b.s.length > 3) b.s.shift(); if (s === -m.la[k]) apunta?.(id, 'sacudidas', 1); } return 'lento'; }
export function tick(m, T) {
  if (m.fin) return false; let ch = false;
  while (m.k < m.tk.length && T > m.tk[m.k] + .9) { for (const id of m.j) { const b = m.b[id]; if (b.k < 0 && m.k >= b.i && !aguanta(m, b.s, m.k)) { if (b.v) { b.v = 0; b.vk = m.k; b.i = vuelve(m, m.k); } else b.k = m.k; ch = true; } } m.k++; if (m.j.filter(id => m.b[id].k < 0).length < 2) break; }
  if (m.j.filter(id => m.b[id].k < 0).length < 2 || T > m.lim || m.k >= m.tk.length) { corta(m); return true; } return ch;
}
export function bot(m, id, T, rnd, mal = 1) { const b = m.b[id]; if (!b || b.k >= 0 || m.fin) return null; const k = m.tk.findIndex(t => t > T); if (k < 0 || k === b.q || T < m.tk[k] - .3) return null; b.q = k; return { k, s: rnd() < (.015 + k * .009) * mal * mal ? m.la[k] : -m.la[k], te: T }; }
export const sana = m => [m.T0, m.k, m.n].every(F) && Array.isArray(m.seg) && Array.isArray(m.tk) && m.tk.length < 220 && m.tk.every(F) && Array.isArray(m.la) && m.la.length === m.tk.length && m.la.every(l => l === 1 || l === -1) && !!m.b && m.j.every(id => { const b = m.b[id]; return b && [b.k, b.v, b.vk, b.i].every(F) && Array.isArray(b.s) && b.s.length <= 3 && b.s.every(q => Array.isArray(q) && q.length === 2 && q.every(F)); });
