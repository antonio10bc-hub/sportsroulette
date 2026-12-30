// PENALTIS, sin pantalla. En cada tanda uno para y los demás chutan; todos eligen a la vez sin ver lo de los otros, así el retraso de la red no cuenta.
import { F, ent, campana, mejores, tandas } from './util.js';
export const ABIERTO = 4.6, ESPERA = .35, VUELO = .62, VER = 2.2, ALCANCE = [1.05, .85];
export const porteria = m => m?.pgr ? { w: 3.9, h: 2.9 } : { w: 2.7, h: 2.2 };   // medio ancho y alto. pgr: portería gigante
export const nuevo = (j, T, lim, rnd = Math.random) => ({ j, lim, oro: false, fin: false, gan: [], k: 0, tot: tandas(lim - T, 6.4, j.length), po: j[0], T0: T, cie: T + ABIERTO, v: 0, di: [Math.round((rnd() * 2 - 1) * 180), Math.round(60 + rnd() * 100)], b: Object.fromEntries(j.map(id => [id, { t: null, r: 0, pts: 0, no: false }])) });
export const puntos = (m, id) => m.b[id]?.pts || 0;
export function jugada(m, id, a, T) { const b = m.b[id]; if (!b || b.no || b.t || m.fin || m.v || T < m.T0 - .4 || T > m.cie + .4) return false; b.t = [ent(a.x, -600, 600), ent(a.y, 0, 500)]; return true; }
export function manos(m) { const { w, h } = porteria(m), t = m.b[m.po]?.t || [0, 90]; return [ent(t[0], -w * 100, w * 100), ent(t[1], 40, h * 100)]; }   // dónde llega el portero
// 0 no ha chutado · 1 gol · 2 parada · 3 fuera
function acaba(m, t) { if (!t) return 0; const { w, h } = porteria(m), [x, y] = t; if (Math.abs(x) > w * 100 || y > h * 100) return 3; if (!m.j.includes(m.po)) return 1; const [a, b] = manos(m), k = m.mur ? 1.7 : 1, p = (x - a) / 100 / ALCANCE[0] / k, q = (y - b) / 100 / ALCANCE[1] / k; return p * p + q * q < 1 ? 2 : 1; }
export const lejos = (m, id) => { const t = m.b[id]?.t; return t ? Math.round(Math.sqrt((t[0] - m.di[0]) ** 2 + (t[1] - m.di[1]) ** 2)) : 9999; };
export function tick(m, T, apunta) {
  if (m.fin) return false; const L = m.j.filter(id => !m.b[id].no);
  if (!m.v) { if (!(L.every(id => m.b[id].t) || T > m.cie + .4)) return false; m.v = +(T + ESPERA).toFixed(2); if (!m.oro) for (const id of L) { if (id === m.po) continue; const b = m.b[id]; b.r = acaba(m, b.t); if (b.r === 1) { b.pts++; apunta?.(id, 'goles', 1); } if (b.r === 2) apunta?.(m.po, 'paradas', 1); } return true; }
  if (T < m.v + VUELO + VER) return false; if (m.oro) { m.fin = true; m.gan = mejores(L, id => -lejos(m, id)); return true; }
  if (++m.k >= m.tot) { const g = mejores(m.j, id => puntos(m, id)); if (g.length === 1) { m.fin = true; m.gan = g; return true; } m.oro = true; for (const id of m.j) m.b[id].no = !g.includes(id); }   // empate: todos a la vez, sin portero, a la diana
  m.po = m.oro ? '' : m.j[m.k % m.j.length]; m.v = 0; m.T0 = T + .2; m.cie = m.T0 + ABIERTO; for (const id of m.j) Object.assign(m.b[id], { t: null, r: 0 }); return true;
}
export const abierta = m => m.k < m.tot - 1, corta = m => { m.fin = true; m.gan = mejores(m.j, id => puntos(m, id)); };
export function bot(m, id, T, rnd, mal = 1) {
  const b = m.b[id]; if (!b || b.no || b.t || m.v || m.fin || T < m.T0 + .9 || rnd() < .92 && T < m.cie - .6) return null; const { w, h } = porteria(m), s = rnd() < .5 ? -1 : 1;
  if (m.oro) return { x: m.di[0] + campana(rnd) * 90, y: m.di[1] + campana(rnd) * 70 }; if (id === m.po) return { x: s * w * 100 * (.35 + rnd() * .5), y: 40 + rnd() * 110 };
  return { x: s * w * 100 * (.25 + rnd() * .6) + campana(rnd) * 45 * mal, y: h * 100 * (.15 + rnd() * .65) + campana(rnd) * 40 * mal };
}
export const sana = m => [m.k, m.tot, m.T0, m.cie, m.v].every(F) && typeof m.po === 'string' && Array.isArray(m.di) && m.di.length === 2 && m.di.every(F) && !!m.b && m.j.every(id => { const b = m.b[id]; return b && F(b.pts) && F(b.r) && (b.t === null || Array.isArray(b.t) && b.t.length === 2 && b.t.every(F)); }) && (!m.b[m.po]?.t || m.b[m.po].t.every(F));
