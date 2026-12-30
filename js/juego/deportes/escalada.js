// ESCALADA (especial), sin pantalla. La misma pared para todos: en cada paso hay que agarrarse a la izquierda (0) o a la derecha (1).
import { F, dos } from './util.js';
export { tick, corta, orden } from './vallas.js';
export const META = 90, TOPE = 11;   // presas hasta arriba y cuántas por segundo como mucho
// nunca más de tres seguidas del mismo lado
export const nuevo = (j, T, lim, rnd = Math.random) => { const r = []; while (r.length < META) { const l = r.length, x = rnd() < .5 ? 0 : 1; r.push(l > 2 && r[l - 1] === x && r[l - 2] === x && r[l - 3] === x ? 1 - x : x); } return { j, lim, T0: T, n: j.length, fin: false, gan: [], seg: [], r: r.join(''), b: Object.fromEntries(j.map(id => [id, { d: 0, v: 0, T, m: 0, c: 0, r: dos(rnd()) }])) }; };
export const puntos = (m, id) => m.b[id]?.d || 0, lado = (m, i) => +m.r[i];
export const rota = (m, i) => !!m.cae && i > 2 && i * 7 % 5 < 2;   // PRESAS QUE SE CAEN: ahí hay dos, y la agrietada no aguanta
export function jugada(m, id, a, T, apunta) {
  const b = m.b[id], d = a.d | 0; if (!b || b.m || m.fin || T < m.T0 - .2) return false; const c = Math.max(b.c, Math.min(99, a.c | 0)); if (c > b.c) apunta?.(id, 'resbalones', c - b.c); b.c = c;
  b.d = Math.max(b.d, Math.min(d, Math.floor((T - m.T0 + .9) * TOPE), META)); b.T = dos(T); if (b.d >= META) { b.m = Math.max(T - 1.2, Math.min(T, F(+a.te) ? +a.te : T)); return true; } return 'lento';
}
export function bot(m, id, T, rnd, mal = 1) { const b = m.b[id]; if (!b || b.m || m.fin || T < m.T0 + .4) return null; const dt = T - b.T, p = (1 + (mal - 1) * .3) / (2.9 + b.r * .9); if (dt < p * (.8 + rnd() * .5)) return null; return rnd() < .03 * mal ? { d: b.d, c: b.c + 1, te: T } : { d: b.d + 1, c: b.c, te: T }; }
export const sana = m => F(m.T0) && F(m.n) && Array.isArray(m.seg) && typeof m.r === 'string' && /^[01]{90}$/.test(m.r) && !!m.b && m.j.every(id => { const b = m.b[id]; return b && [b.d, b.T, b.m, b.c].every(F); });
