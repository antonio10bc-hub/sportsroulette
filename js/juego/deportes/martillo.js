// LANZAMIENTO DE MARTILLO, sin pantalla. Tres tiros y cuenta el más largo. De cada tiro llegan la fuerza (0 … 100) y hacia dónde salió (grados; 0 es recto).
import { F, ent, dos, campana, mejores } from './util.js';
export const TIROS = 3, VUELO = 1.9, SECTOR = 30, ORO = 11;
// pol: martillo pollo. En cada tiro tira hacia un lado, el mismo para todos, y vuela un poco más o menos
export const desvio = (m, n) => m.pol ? m.vi[Math.min(3, n)] : 0;
export function cae(m, t, n) { const k = desvio(m, n), a = t.a + k * 15, d = Math.round((12 + t.v * .62) * (1 - Math.abs(k) * .12) * 100); return { d: Math.abs(a) > SECTOR ? 0 : d, a, l: d }; }   // en centímetros; 0: nulo
export const nuevo = (j, T, lim, rnd = Math.random) => ({ j, lim, T0: T, oro: false, fin: false, gan: [], vi: [0, 1, 2, 3].map(() => dos((rnd() < .5 ? -1 : 1) * (.5 + rnd() * .5))), b: Object.fromEntries(j.map(id => [id, { h: [], m: 0, listo: T, ya: false, o: -1 }])) });
export const puntos = (m, id) => m.b[id]?.m || 0;
export function jugada(m, id, a, T, apunta) {
  const b = m.b[id]; if (!b || b.ya || m.fin || T < b.listo - .4 || T > m.lim + .4) return false; const t = { v: ent(a.v, 0, 100), a: ent(a.a, -180, 180) }, r = cae(m, t, b.h.length);
  b.h.push([t.v, t.a, dos(T)]); b.listo = T + VUELO + 1.2; if (m.oro) { b.o = r.d; b.ya = true; return true; } b.m = Math.max(b.m, r.d); apunta?.(id, 'metros', Math.round(r.d / 100), true); if (b.h.length >= TIROS) b.ya = true; return true;
}
export function tick(m, T) {
  if (m.fin) return false; const L = m.j.map(id => m.b[id]); if (L.some(b => T < b.listo) || !(L.every(b => b.ya) || T > m.lim + .4)) return false;
  const g = m.oro ? mejores(m.j.filter(id => m.b[id].o !== -2), id => m.b[id].o) : mejores(m.j, id => puntos(m, id)); if (g.length === 1 || m.oro) { m.fin = true; m.gan = g; return true; }
  m.oro = true; m.lim = T + ORO; for (const id of m.j) Object.assign(m.b[id], { ya: !g.includes(id), o: g.includes(id) ? -1 : -2, listo: T + .3 }); return true;
}
export const abierta = m => m.j.some(id => m.b[id].h.length < TIROS - 1), corta = m => { m.fin = true; m.gan = mejores(m.j, id => puntos(m, id)); };
export function bot(m, id, T, rnd, mal = 1) { const b = m.b[id]; if (!b || b.ya || m.fin || T < b.listo + 3 || rnd() < .93) return null; return { v: 62 - (mal - 1) * 12 + rnd() * 36, a: campana(rnd) * 24 * mal - desvio(m, b.h.length) * 12 }; }
export const sana = m => F(m.T0) && Array.isArray(m.vi) && m.vi.length === 4 && m.vi.every(F) && !!m.b && m.j.every(id => { const b = m.b[id]; return b && [b.m, b.listo, b.o].every(F) && Array.isArray(b.h) && b.h.length <= TIROS + 1 && b.h.every(h => Array.isArray(h) && h.length === 3 && h.every(F)); });
