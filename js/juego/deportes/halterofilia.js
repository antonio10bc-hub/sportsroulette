// HALTEROFILIA, sin pantalla. Cada móvil lleva su barra y cuenta por dónde va; aquí se suman los kilos y se vigila que nadie levante más rápido de lo posible.
import { F, dos } from './util.js';
export const kg = i => 40 + 20 * i, suma = n => n * 40 + 10 * n * (n - 1), TOQUES = i => 7 + i * 1.3, MINIMO = .7;   // kilos de la barra i, suma de las n primeras y toques que pide
export const nuevo = (j, T, lim, rnd = Math.random) => ({ j, lim, T0: T, fin: false, gan: [], b: Object.fromEntries(j.map(id => [id, { k: 0, h: 0, q: 0, c: 0, T, t: T, r: dos(rnd()) }])) });   // k: levantadas · h: altura · q: inclinación · c: veces que se ha caído
export const puntos = (m, id) => suma(m.b[id]?.k || 0);
const val = b => b.k * 1e6 - b.T;   // con los mismos kilos, gana quien llegó antes
export function jugada(m, id, a, T, apunta) {
  const b = m.b[id], h = +a.h, q = +a.q; if (!b || m.fin || T < m.T0 - .2 || T > m.lim + .4 || !F(h + q)) return false; b.t = +T.toFixed(2); b.q = +Math.max(-1, Math.min(1, q)).toFixed(2); b.c = Math.max(b.c, Math.min(b.c + 1, a.c | 0));
  if (a.k === b.k + 1 && T > b.T + MINIMO) { apunta?.(id, 'kilos', kg(b.k)); b.k++; b.h = 0; b.T = +T.toFixed(2); return true; } b.h = +Math.max(0, Math.min(1, h)).toFixed(2); return 'lento';
}
export function tick(m, T) { if (m.fin || T < m.lim + .5) return false; corta(m); return true; }
export function corta(m) { const L = [...m.j].sort((a, b) => val(m.b[b]) - val(m.b[a])); m.fin = true; m.gan = m.b[L[0]]?.k ? L.slice(0, 1) : [...m.j]; }
export function bot(m, id, T, rnd, mal = 1) {
  const b = m.b[id]; if (!b || m.fin || T < m.T0 || T > m.lim) return null; const dt = T - b.t; if (dt < .3) return null; if (rnd() < (.012 + b.k * .004) * mal * mal) return { k: b.k, h: 0, q: 0, c: b.c + 1 };
  const h = b.h + dt * (2.7 + b.r * .8 + rnd() * 1.4) / TOQUES(b.k) / (1 + (mal - 1) * .25); return h >= 1 ? { k: b.k + 1, h: 1, q: 0, c: b.c } : { k: b.k, h, q: Math.max(-.7, Math.min(.7, b.q * .6 + (rnd() - .5) * .7)), c: b.c };
}
export const sana = m => F(m.T0) && !!m.b && m.j.every(id => { const b = m.b[id]; return b && [b.k, b.h, b.q, b.c, b.T, b.t].every(F); });
