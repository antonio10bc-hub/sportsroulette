// BALONCESTO, sin pantalla. Triples sin parar: cada tiro lleva dirección (x) y fuerza (v, 50 es la buena) y de ahí sale si entra.
export const VUELO = .95, PAUSA = .85, DOBLE = 10, ORO = 8;
export const aro = (m, T) => { if (m.mov) { const q = Math.max(0, T - m.T0); return Math.min(1.8, q * 1.2) * Math.sin(q * 1.5); } const s = T - m.T0 - 14; return s <= 0 ? 0 : Math.min(1.7, s * .2) * Math.sin(s * .9); };   // el aro se pone a andar. mov: canasta móvil, no para desde el principio y va más rápida
export const tam = (m, T) => m.loc ? 1 + .5 * Math.sin(Math.max(0, T - m.T0) * 2) : 1;   // loc: aro loco, crece y encoge (de 0,5 a 1,5)
// r: 4 limpia · 3 toca el aro y entra · 2 entra tras el tablero · 1 toca el aro y sale · 0 ni toca · -1 rebota en el tablero y sale. El tablero está detrás del aro: lo que va largo SIEMPRE da en él
export const TABLA = .4, ANCHO = 1.45;
export const DOS = 1.6;   // dob: dos canastas, una a cada lado. Cuenta la que quede más cerca del tiro
export const centros = (m, T) => m.dob ? [aro(m, T) - DOS, aro(m, T) + DOS] : [aro(m, T)];
export function tiro(m, a, T) { const h = centros(m, T + VUELO).reduce((p, q) => Math.abs(a.x * .025 - q) < Math.abs(a.x * .025 - p) ? q : p), x = a.x * .025 - h, z = (a.v - 50) * .022, d = Math.sqrt(x * x + z * z), e = tam(m, T + VUELO), da = z > TABLA && Math.abs(x) < ANCHO; return { x, z, h, r: d < .2 * e ? 4 : d < .42 * e ? 3 : z > 0 && z < .85 && Math.abs(x) < .3 * e ? 2 : da ? -1 : d < .43 + .42 * e ? 1 : 0 }; }
export const vale = (m, r, T) => (r === 4 ? 3 : r > 1 ? 2 : 0) * (!m.oro && T > m.lim - DOBLE ? 2 : 1);
export const nuevo = (j, T, lim) => ({ j, lim, T0: T, oro: false, fin: false, gan: [], b: Object.fromEntries(j.map(id => [id, { n: 0, pts: 0, listo: T, t: null, o: -1 }])) });
export const puntos = (m, id) => m.b[id]?.pts || 0;
export function jugada(m, id, a, T, apunta) {
  const b = m.b[id], te = +a.te; if (!b || m.fin || b.o === -2 || !Number.isFinite(te) || te > T + 1 || te < T - 1.5 || te < b.listo - .1 || te > m.lim) return false;
  const t = { x: Math.max(-160, Math.min(160, Math.round(+a.x) || 0)), v: Math.max(0, Math.min(100, Math.round(+a.v) || 0)) }, { r } = tiro(m, t, te), p = vale(m, r, te);
  b.n++; b.listo = te + PAUSA; b.t = { ...t, T: te, r }; if (r > 1) { apunta?.(id, 'canastas', 1); if (r === 4) apunta?.(id, 'limpias', 1); if (m.oro) { if (b.o < 0) b.o = te; } else b.pts += p; } return true;
}
export function tick(m, T) {
  if (m.fin) return false;
  if (m.oro) { const L = m.j.filter(id => m.b[id].o !== -2), h = L.filter(id => m.b[id].o > 0), p = Math.min(...h.map(id => m.b[id].o)); if (h.length ? T < p + VUELO + .4 : T < m.lim + 1.2) return false; m.fin = true; m.gan = h.length ? h.filter(id => m.b[id].o === p) : L; return true; }
  if (T < m.lim + 1.3) return false; const top = Math.max(...m.j.map(id => puntos(m, id))), g = m.j.filter(id => puntos(m, id) === top); if (g.length === 1) { m.fin = true; m.gan = g; return true; }
  m.oro = true; m.lim = T + ORO; for (const id of m.j) Object.assign(m.b[id], { o: g.includes(id) ? -1 : -2, listo: T + .5 }); return true;   // empate: la primera que entre
}
export function bot(m, id, T, rnd, mal = 1) {
  const b = m.b[id]; if (!b || m.fin || b.o === -2 || T < b.listo + .35 || T > m.lim || rnd() < .85) return null;
  const g = () => (rnd() + rnd() + rnd() - 1.5) * mal, L = centros(m, T + VUELO); return { te: T, x: L[rnd() * L.length | 0] / .025 + g() * 21, v: 50 + g() * 24 };
}
const N = Number.isFinite;
export const sana = m => N(m.T0) && !!m.b && m.j.every(id => { const b = m.b[id]; return b && [b.n, b.pts, b.listo, b.o].every(N) && (b.t === null || [b.t.x, b.t.v, b.t.T, b.t.r].every(N)); });
