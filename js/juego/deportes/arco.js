// TIRO CON ARCO, sin pantalla. Todos tiran a la misma diana; cada móvil dice dónde da su flecha respecto al centro (en centímetros) y aquí se puntúa.
export const FLECHAS = 4, RAD = 1.6, VUELO = .5, ORO = 8;
export const diana = (m, T) => { if (m.ala) { const q = Math.max(0, T - m.T0); return Math.min(1.7, q) * Math.sin(q * .95); } const s = T - m.T0 - 15; return s <= 0 ? 0 : Math.min(2, s * .3) * Math.sin(s * 1.1); };   // a los 15 segundos la diana se pone a andar
export const altura = (m, T) => { if (!m.ala) return 0; const q = Math.max(0, T - m.T0); return Math.min(1, q * .6) * (.4 + .6 * Math.sin(q * 1.7)); };   // ala: diana voladora, además sube y baja
export const tam = m => m?.gor ? 1.7 : 1;   // gor: diana gigante, todo el disco y sus aros crecen
export const valor = (x, y) => { const d = Math.sqrt(x * x + y * y) / 100; return d > RAD ? 0 : Math.max(1, 10 - Math.floor(d / RAD * 10)); };
export const nuevo = (j, T, lim, rnd = Math.random) => { const s = rnd() < .5 ? 1 : -1; return { j, lim, T0: T, oro: false, fin: false, gan: [], vi: [.3, .65, .9, 1.1, .8].map((v, i) => +(v * s * (i % 2 ? -1 : 1) * (.75 + rnd() * .35)).toFixed(2)), b: Object.fromEntries(j.map(id => [id, { n: 0, h: [], pts: 0, listo: T, ya: false, o: -1 }])) }; };
export const viento = (m, id) => m.vi[Math.min(4, m.oro ? 4 : m.b[id]?.n || 0)];
export const puntos = (m, id) => m.b[id]?.pts || 0;
export function jugada(m, id, a, T, apunta) {
  const b = m.b[id], x = Math.round(+a.x), y = Math.round(+a.y); if (!b || b.ya || m.fin || T < b.listo - .4 || T > m.lim + .3 || !Number.isFinite(x + y) || Math.abs(x) > 2000 || Math.abs(y) > 2000) return false;
  b.n++; b.h.push([x, y, +T.toFixed(2)]); b.listo = T + VUELO + 1; const v = valor(x / tam(m), y / tam(m)); if (v === 10) apunta?.(id, 'dianas', 1);
  if (m.oro) { b.o = Math.max(0, 9999 - Math.round(Math.sqrt(x * x + y * y))); b.ya = true; return true; }
  b.pts += v; if (b.n >= FLECHAS) b.ya = true; return true;
}
export function tick(m, T) {
  if (m.fin) return false; const L = m.j.map(id => m.b[id]); if (L.some(b => T < b.listo) || !(L.every(b => b.ya) || T > m.lim + .3)) return false;
  const val = b => m.oro ? b.o : b.pts, vivos = m.oro ? m.j.filter(id => m.b[id].o !== -2) : m.j, top = Math.max(...vivos.map(id => val(m.b[id]))), g = vivos.filter(id => val(m.b[id]) === top);
  if (g.length === 1 || m.oro) { m.fin = true; m.gan = g; return true; }
  m.oro = true; m.lim = T + ORO; for (const id of m.j) Object.assign(m.b[id], { ya: !g.includes(id), o: g.includes(id) ? -1 : -2, listo: T + .3 }); return true;   // empate: una flecha más y gana la que caiga más cerca
}
export function bot(m, id, T, rnd, mal = 1) {
  const b = m.b[id]; if (!b || b.ya || m.fin || T < b.listo + 1.6 || rnd() < .88) return null;
  const g = () => (rnd() + rnd() + rnd() - 1.5) * (m.nie ? 125 : m.ala ? 108 : m.gor ? 120 : 90) * mal; return { x: g() + viento(m, id) * 18, y: g() };
}
const N = Number.isFinite;
export const sana = m => N(m.T0) && Array.isArray(m.vi) && m.vi.length === 5 && m.vi.every(N) && !!m.b && m.j.every(id => { const b = m.b[id]; return b && [b.n, b.pts, b.listo, b.o].every(N) && Array.isArray(b.h) && b.h.length <= 5 && b.h.every(h => Array.isArray(h) && h.length === 3 && h.every(N)); });
