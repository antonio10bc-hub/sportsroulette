// BÉISBOL, sin pantalla. Todos reciben los mismos lanzamientos a la misma hora; cada móvil dice cuándo bateó el suyo y de ahí sale el golpe.
import { F, dos, campana, mejores } from './util.js';
export const VENT = [[.05, 4], [.1, 2], [.17, 1]], ANTES = .45;
// L: [hora a la que llega, cuánto tarda en llegar]. Rápidas, normales y lentas
export function nuevo(j, T, lim, rnd = Math.random) { const L = []; for (let t = T + 2.3; t < lim - .4 || !L.length; t += 2.5 + rnd() * .5) { const d = [.62, .85, 1.2][rnd() * 3 | 0]; L.push([dos(t), d]); } return { j, lim, T0: T, oro: false, fin: false, gan: [], L, b: Object.fromEntries(j.map(id => [id, { k: -1, e: 0, r: 0, pts: 0, q: -1, o: -1 }])) }; }
export const puntos = (m, id) => m.b[id]?.pts || 0, carreras = e => VENT.find(([v]) => Math.abs(e) <= v)?.[1] || 0;   // e: segundos antes (−) o después de la bola
export const cual = (m, T) => m.L.findIndex(([t]) => T < t + .3);   // el lanzamiento que está al caer
export function jugada(m, id, a, T, apunta) {
  const b = m.b[id], k = a.k, te = +a.te, l = m.L[k]; if (!b || !l || m.fin || b.o === -2 || k <= b.k || !F(te) || te > T + .6 || te < T - 1.6 || Math.abs(te - l[0]) > ANTES + .02) return false;
  Object.assign(b, { k, e: +(te - l[0]).toFixed(3), r: carreras(te - l[0]) }); if (m.oro) { b.o = +Math.abs(te - l[0]).toFixed(3); return true; } b.pts += b.r; if (b.r === 4) apunta?.(id, 'jonrones', 1); return true;
}
export function tick(m, T) {
  if (m.fin || T < m.L.at(-1)[0] + 1.4) return false;
  if (m.oro) { m.fin = true; m.gan = mejores(m.j.filter(id => m.b[id].o !== -2), id => -m.b[id].o); return true; }
  const g = mejores(m.j, id => puntos(m, id)); if (g.length === 1) { m.fin = true; m.gan = g; return true; } m.oro = true; m.L.push([dos(T + 2.6), .85]); m.lim = T + 4; for (const id of m.j) m.b[id].o = g.includes(id) ? 9 : -2; return true;   // empate: una bola más y gana quien le dé más justo
}
export const corta = m => { m.fin = true; m.gan = mejores(m.j, id => puntos(m, id)); };
export function bot(m, id, T, rnd, mal = 1) { const b = m.b[id], k = cual(m, T); if (!b || m.fin || b.o === -2 || k < 0 || k === b.q || T < m.L[k][0] - .1) return null; b.q = k; if (rnd() < .12 * mal) return null; return { k, te: m.L[k][0] + campana(rnd) * (m.fan ? .24 : .19) * mal }; }
export const sana = m => F(m.T0) && Array.isArray(m.L) && m.L.length > 0 && m.L.length < 90 && m.L.every(l => Array.isArray(l) && l.length === 2 && l.every(F) && l[1] > 0) && !!m.b && m.j.every(id => { const b = m.b[id]; return b && [b.k, b.e, b.r, b.pts, b.o].every(F); });
