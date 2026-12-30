// TENIS, sin pantalla. La bola es un vuelo de T0 a T0 + dur hacia un asiento; cada móvil decide a qué hora golpea la suya y eso tapa el retraso de la red.
// Asientos en círculo: 0 y 180 grados si son dos, cada 120 si son tres. x: posición de lado, vista desde el asiento mirando al centro.
export const DOBLE = 10, LADO = 3.1, VENT = .24, FINO = .08;
export const nuevo = (j, T, lim) => { const m = { j, lim, oro: false, fin: false, gan: [], pts: Object.fromEntries(j.map(i => [i, 0])), x: Object.fromEntries(j.map(i => [i, 0])), sac: 0, pel: 0, n: 0, v: null, ult: '', hasta: 0 }; saque(m, T); return m; };
function saque(m, T) { const id = m.j[m.sac++ % m.j.length]; m.pel = 0; m.ult = ''; m.hasta = 0; for (const i of m.j) m.x[i] = 0; m.v = { n: ++m.n, de: id, a: id, x0: 0, x1: 0, T0: T + .5, dur: 1.1, q: 0, s: true }; }
export const puntos = (m, id) => m.pts[id] || 0;
export const ideal = v => v.T0 + v.dur;
export const vale = (m, T) => !m.oro && T > m.lim - DOBLE ? 2 : 1;   // los últimos segundos, el punto vale dos
export const ventana = m => (m.gig ? 1.35 : 1) * (m.v.s ? .34 : VENT * (1 - .3 * Math.min(1, Math.abs(m.v.x1 - m.x[m.v.a]) / 5)));   // cuanto más te hacen correr, menos margen
// lla: bola de fuego, cada golpe acelera más. lun: en la Luna la bola flota y tarda más en llegar
// golpe de id a la hora te, hacia dx (−100 izquierda … 100 derecha). Cambia m; se usa igual en el anfitrión y para verlo ya en el móvil de quien golpea
export function golpea(m, id, te, dx) {
  const v = m.v, i = m.j.indexOf(id), n = m.j.length, e = Math.abs(te - ideal(v)), q = e < FINO ? 1 : Math.max(0, 1 - (e - FINO) / Math.max(.05, ventana(m) - FINO)) * .8, s = v.s ? 0 : m.pel;
  let a, x; if (n === 2) { a = m.j[1 - i]; x = -dx / 100 * LADO; } else { const d = dx >= 0 ? 1 : -1; a = m.j[(i + (d > 0 ? 1 : 2)) % n]; x = -d * (Math.abs(dx) / 50 - 1) * LADO * .5; }
  m.x[id] = v.x1; m.pel = v.s ? 0 : m.pel + 1; const p = m.par && (m.n + 1) * 37 % 10 < 5 ? 1 : 0;   // p: en pádel, si da en el cristal antes de llegarte. Sale del número de golpe, así todos ven lo mismo
  m.v = { n: ++m.n, de: id, a, x0: v.x1, x1: x, T0: te, dur: Math.max(m.lla ? .52 : .62, (v.s ? 1.35 : 1.42 - q * .3) * Math.pow(m.lla ? .87 : .94, s)) * (m.lun ? 1.3 : 1) + p * .7, q, s: false, p }; return q;
}
function punto(m, T, apunta) { const g = m.v.de; m.w = vale(m, ideal(m.v)); m.pts[g] = (m.pts[g] || 0) + m.w; m.ult = g; m.hasta = Math.max(T, ideal(m.v)) + 1.7; apunta?.(m.v.a, 'fallos', 1); }
export function jugada(m, id, a, T, apunta) {
  const v = m.v; if (m.fin || m.hasta || !v || a.n !== v.n || v.a !== id) return false; const te = +a.te, dx = Math.max(-100, Math.min(100, Math.round(+a.dx) || 0)), w = ventana(m), e = te - ideal(v); if (!Number.isFinite(te)) return false;
  if (a.fallo) { if (v.s || T < ideal(v) - .3) return false; punto(m, T, apunta); return true; }
  if (Math.abs(e) > w + .02 || te > T + .5 || te < T - 1.6) return false;
  const q = golpea(m, id, te, dx); apunta?.(id, 'golpes', 1); if (q === 1) apunta?.(id, 'finos', 1); apunta?.(id, 'peloteo', m.pel, true); return true;
}
export function tick(m, T, apunta) {
  if (m.fin) return false; const v = m.v, top = Math.max(...m.j.map(i => puntos(m, i))), g = m.j.filter(i => puntos(m, i) === top);
  if (m.hasta) { if (T < m.hasta) return false; if (T > m.lim && g.length === 1) { m.fin = true; m.gan = g; return true; } if (T > m.lim) m.oro = true; saque(m, T); return true; }
  if (T > m.lim && v.s && T < ideal(v) && g.length === 1) { m.fin = true; m.gan = g; return true; }
  if (T > ideal(v) + ventana(m) + (v.s ? .25 : .9)) { if (v.s) { golpea(m, v.a, ideal(v) + .3, 0); m.v.T0 = T; } else punto(m, T, apunta); return true; }   // no ha contestado: si sacaba, saca solo
  return false;
}
export const corta = m => { const top = Math.max(...m.j.map(i => puntos(m, i))); m.fin = true; m.gan = m.j.filter(i => puntos(m, i) === top); };   // tope de tiempo
export function bot(m, id, T, rnd, mal = 1) {
  const v = m.v; if (m.fin || m.hasta || !v || v.a !== id || T < ideal(v) - .1) return null; const w = ventana(m);
  if (!v.s && rnd() < (.05 + m.pel * .022 + (v.q === 1 ? .08 : 0) + Math.max(0, .9 - v.dur) * .5) * mal) return { n: v.n, fallo: true, te: T };
  const e = Math.max(-.95, Math.min(.95, (rnd() + rnd() - 1) * .8 * mal)) * w; return { n: v.n, te: Math.min(T + .4, ideal(v) + e), dx: (rnd() * 2 - 1) * 100 };
}
const F = Number.isFinite;
export const sana = m => !!m.pts && !!m.x && m.j.every(i => F(m.pts[i]) && F(m.x[i])) && [m.sac, m.pel, m.n, m.hasta].every(F) && !!m.v && [m.v.n, m.v.x0, m.v.x1, m.v.T0, m.v.dur, m.v.q].every(F) && m.v.dur > 0 && typeof m.v.a === 'string' && typeof m.v.de === 'string';
