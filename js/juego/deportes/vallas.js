// 110 METROS VALLAS (especial), sin pantalla. Cada móvil corre lo suyo y cuenta por dónde va; aquí se vigila que nadie vaya más rápido de lo posible.
export const META = 130, VALLAS = Array.from({ length: 9 }, (_, i) => 15 + i * 12.5), BASE = 3.2, TOPE = 6, TOQUE = .92, ROCE = 1.25, AIRE = .55, ALTO = 1.25, MAXV = BASE + TOPE;
// con HIELO cuesta coger velocidad y cuesta perderla; y si te caes, tardas más en levantarte
export const firme = hie => hie ? { toque: .55, roce: .55, suelo: .8 } : { toque: TOQUE, roce: ROCE, suelo: .45 };
export const libra = s => s > .06 && s < AIRE - .05;   // segundos desde el salto en que se pasa la valla limpia
export const nuevo = (j, T, lim) => ({ j, lim, T0: T, n: j.length, fin: false, gan: [], seg: [], b: Object.fromEntries(j.map((id, i) => [id, { d: 0, v: 0, T, c: 0, m: 0, r: .5 + ((i * 7 + j.length * 3) % 10) / 20 }])) });
export const puntos = (m, id) => Math.round(m.b[id]?.d || 0);
export const orden = m => [...m.j].sort((a, b) => { const x = m.b[a], y = m.b[b]; return x.m && y.m ? x.m - y.m : x.m ? -1 : y.m ? 1 : y.d - x.d; });
export function jugada(m, id, a, T, apunta) {
  const b = m.b[id], d = +a.d, v = +a.v; if (!b || b.m || m.fin || T < m.T0 - .2 || !Number.isFinite(d + v)) return false; const c = (a.c | 0) & 511;
  for (let k = c & ~b.c; k; k &= k - 1) apunta?.(id, 'vallas', 1); b.c |= c; b.d = +Math.max(b.d, Math.min(d, (T - m.T0 + .9) * MAXV, META)).toFixed(2); b.v = +Math.max(0, Math.min(MAXV, v)).toFixed(2); b.T = +T.toFixed(2);
  if (b.d >= META) { b.m = Math.max(T - 1.2, Math.min(T, Number.isFinite(+a.te) ? +a.te : T)); b.v = 0; return true; } return 'lento';
}
export function tick(m, T) { if (m.fin) return false; const h = m.j.map(id => m.b[id].m).filter(Boolean); if (h.length < m.j.length && T < m.lim && !(h.length && T > Math.min(...h) + 7)) return false; corta(m); return true; }   // siete segundos después del primero, se para
export function corta(m) { const L = orden(m); m.fin = true; m.gan = L.slice(0, 1); m.seg = m.n > 2 ? L.slice(1, 2) : []; }
export function bot(m, id, T, rnd, mal = 1) {
  const b = m.b[id]; if (!b || b.m || m.fin || T < m.T0) return null; const dt = T - b.T; if (dt < .32) return null;
  let v = b.v + (BASE + 1.6 - (mal - 1) * .9 + b.r * 2.6 + (rnd() - .5) * 1.6 - b.v) * Math.min(1, dt * (m.hie ? .9 : 1.6)), d = b.d + v * dt, c = b.c; VALLAS.forEach((h, i) => { if (h > b.d && h <= d && rnd() < .1 * mal) { if (c) v = 1.5; c |= 1 << i; } });
  return { d, v, c, te: T };
}
const N = Number.isFinite;
export const sana = m => N(m.T0) && N(m.n) && Array.isArray(m.seg) && !!m.b && m.j.every(id => { const b = m.b[id]; return b && [b.d, b.v, b.T, b.c, b.m].every(N); });
