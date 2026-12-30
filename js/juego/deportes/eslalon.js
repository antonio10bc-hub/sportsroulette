// ESLALON (especial), sin pantalla. Como las vallas: cada móvil baja lo suyo y cuenta por dónde va. Pasar las puertas da velocidad; saltárselas la quita.
import { F, dos } from './util.js';
export { tick, corta, orden } from './vallas.js';
export const META = 232, N = 26, PUERTA = i => 16 + i * 8, HUECO = 1.15, BORDE = 3.5, TOPE = 9.6, MAXV = 10.8;
export const nuevo = (j, T, lim, rnd = Math.random) => ({ j, lim, T0: T, n: j.length, fin: false, gan: [], seg: [], px: Array.from({ length: N }, (_, i) => dos((i % 2 ? 1 : -1) * (.5 + rnd() * 1.9))), b: Object.fromEntries(j.map(id => [id, { d: 0, v: 0, x: 0, T, c: 0, m: 0, r: dos(rnd()) }])) });
export const puntos = (m, id) => Math.round(m.b[id]?.d || 0);
export const alud = (s, atras) => Math.max(0, s - 2) * 7.3 - 13 - atras;   // AVALANCHA: por dónde viene a los s segundos. atras: lo que retrocede cada vez que te pilla
export function jugada(m, id, a, T, apunta) {
  const b = m.b[id], d = +a.d, v = +a.v, x = +a.x; if (!b || b.m || m.fin || T < m.T0 - .2 || !F(d + v + x)) return false; const c = (a.c | 0) & (1 << N) - 1; for (let k = c & ~b.c; k; k &= k - 1) apunta?.(id, 'puertas', 1);
  b.c |= c; b.d = dos(Math.max(b.d, Math.min(d, (T - m.T0 + .9) * MAXV, META))); b.v = dos(Math.max(0, Math.min(MAXV, v))); b.x = dos(Math.max(-BORDE, Math.min(BORDE, x))); b.T = dos(T); if (b.d >= META) { b.m = Math.max(T - 1.2, Math.min(T, F(+a.te) ? +a.te : T)); b.v = 0; return true; } return 'lento';
}
export function bot(m, id, T, rnd, mal = 1) {
  const b = m.b[id]; if (!b || b.m || m.fin || T < m.T0) return null; const dt = T - b.T; if (dt < .3) return null; let v = b.v + (6.9 - (mal - 1) * .8 + b.r * 1.5 + rnd() * 1.1 - b.v) * Math.min(1, dt * 1.3), d = b.d + v * dt, c = b.c;
  for (let i = 0; i < N; i++) if (PUERTA(i) > b.d && PUERTA(i) <= d && rnd() < .13 * mal) { c |= 1 << i; v *= .55; } const i = Math.min(N - 1, Math.max(0, Math.ceil((d - 16) / 8))), k = c >> i & 1 ? -1 : 1; return { d, v, c, x: b.x + (m.px[i] * k - b.x) * .6, te: T };
}
export const sana = m => F(m.T0) && F(m.n) && Array.isArray(m.seg) && Array.isArray(m.px) && m.px.length === N && m.px.every(F) && !!m.b && m.j.every(id => { const b = m.b[id]; return b && [b.d, b.v, b.x, b.T, b.c, b.m].every(F); });
