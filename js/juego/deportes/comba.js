// COMBA GIGANTE (especial), sin pantalla. La hora de cada pasada está decidida desde el principio, así la cuerda va igual en todos los móviles.
export const AIRE = .46, ALTO = 1.15;
export const cubre = (s, tk) => s.some(t => tk - t > .03 && tk - t < AIRE);   // ¿estaba en el aire cuando pasó?
export const vuelve = (m, k) => { const i = m.tk.findIndex(t => t > m.tk[k] + 5); return i < 0 ? m.tk.length : i; };   // SEGUNDA VIDA: quien tropieza la primera vez se levanta, y hasta esta pasada la cuerda no le toca
export function nuevo(j, T, lim, rnd = Math.random) {
  const tk = []; let t = T + 2.4, d = 1.45; while (t < lim + 1) { tk.push(+t.toFixed(2)); d = Math.max(.56, d * .955); t += d * (tk.length > 5 && rnd() < .17 ? 1.55 : 1); }   // de vez en cuando remolonea, para pillarte
  return { j, lim, T0: T, n: j.length, fin: false, gan: [], seg: [], k: 0, tk, b: Object.fromEntries(j.map(id => [id, { s: [], k: -1, q: -1, v: 1, vk: -1, i: 0 }])) };
}
export const puntos = (m, id) => m.b[id]?.k < 0 ? m.k : m.b[id]?.k || 0;
export function jugada(m, id, a, T, apunta) { const b = m.b[id], te = +a.te; if (!b || b.k >= 0 || m.fin || !Number.isFinite(te) || te > T + 1 || te < T - 1.2 || te < (b.s.at(-1) ?? -9) + AIRE * .9) return false; b.s.push(+te.toFixed(3)); if (b.s.length > 3) b.s.shift(); apunta?.(id, 'saltos', 1); return 'lento'; }
export function tick(m, T) {
  if (m.fin) return false; let ch = false;
  while (m.k < m.tk.length && T > m.tk[m.k] + .9) { for (const id of m.j) { const b = m.b[id]; if (b.k < 0 && m.k >= b.i && !cubre(b.s, m.tk[m.k])) { if (b.v) { b.v = 0; b.vk = m.k; b.i = vuelve(m, m.k); } else b.k = m.k; ch = true; } } m.k++; if (m.j.filter(id => m.b[id].k < 0).length < 2) break; }   // se espera un poco por si el salto llega tarde
  const v = m.j.filter(id => m.b[id].k < 0); if (v.length < 2 || T > m.lim || m.k >= m.tk.length) { corta(m); return true; } return ch;
}
export function corta(m) { const n = id => m.b[id].k < 0 ? 1e9 + m.b[id].v : m.b[id].k, top = Math.max(...m.j.map(n)), r = m.j.filter(id => n(id) !== top), s = Math.max(...r.map(n)); m.fin = true; m.gan = m.j.filter(id => n(id) === top); m.seg = m.n > 2 && m.gan.length < 2 ? r.filter(id => n(id) === s) : []; }
export function bot(m, id, T, rnd, mal = 1) {
  const b = m.b[id]; if (!b || b.k >= 0 || m.fin) return null; const k = m.tk.findIndex(t => t > T); if (k < 0 || k === b.q || T < m.tk[k] - .34) return null; b.q = k;
  if (rnd() < (.008 + k * .0045) * mal * mal) return null; return { te: m.tk[k] - .23 + (rnd() - .5) * .12 };
}
const N = Number.isFinite;
export const sana = m => [m.T0, m.k, m.n].every(N) && Array.isArray(m.seg) && Array.isArray(m.tk) && m.tk.length < 340 && m.tk.every(N) && !!m.b && m.j.every(id => { const b = m.b[id]; return b && [b.k, b.v, b.vk, b.i].every(N) && Array.isArray(b.s) && b.s.length <= 3 && b.s.every(N); });
