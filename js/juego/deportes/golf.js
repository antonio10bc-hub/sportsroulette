// GOLF, sin pantalla. Tres hoyos: todos tiran a la vez al mismo green y puntúa quien se queda más cerca. Física de pasos fijos, igual en todos los móviles.
export const TANDAS = 3, ABIERTO = 9.5, VER = 3.6, NADA = 9999, TEE = 9;
export const GREEN = { x: 0, z: -5, r: 5.2 }, ARENA = [[3.4, -2.2, 1.3], [-3.6, -7.2, 1.25]];
const HOYOS = [[0, -5], [-2.6, -3.6], [2.3, -7.6], [-1, -8], [3, -5], [.3, -2.6]], H = 1 / 120, R = .16;
export const suelo = (x, z) => { if (x * x + (z - 9.6) ** 2 < 10) return 'tee'; for (const [a, b, r] of ARENA) if ((x - a) ** 2 + (z - b) ** 2 < r * r) return 'arena'; return (x - GREEN.x) ** 2 + (z - GREEN.z) ** 2 < GREEN.r ** 2 ? 'green' : 'agua'; };
const ent = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v) || 0));
export const salida = (m, id) => (m.j.indexOf(id) - (m.j.length - 1) / 2) * 1.5;
// hie: hielo. El agua está helada: la bola bota y resbala por encima, y solo se pierde si se sale del campo
// vol: hoyo volcán. La bola que rueda a menos de TRAGA metros acaba dentro
export const TRAGA = 1.3;
// ban: cinco banderas. La del hoyo y otras cuatro; puntúa la que quede más cerca
export const banderas = h => [h, ...HOYOS.filter(q => q[0] !== h[0] || q[1] !== h[1]).slice(0, 4)];
const fuera = (x, z) => x > 9.6 || x < -9.6 || z < -12.6;
// a: dirección (−100 … 100), p: fuerza (0 … 100)
export class Golpe {
  constructor(t, x0, hoyo, w, hie = 0, vol = 0, ban = 0) { this.L = ban ? banderas(hoyo) : [hoyo]; this.hie = hie; this.vol = vol; const v = 5.5 + t.p * .07, d = t.a / 100, k = v / Math.sqrt(1 + d * d); this.t = 0; this.fin = this.agua = this.hoyo = this.arena = false; this.botes = 0; this.h = hoyo; this.w = w; this.x = x0; this.y = R; this.z = TEE; this.vx = d * k; this.vz = -k; this.vy = v; }
  paso() {
    this.t += H; const aire = this.y > R + .01 || this.vy > 0; if (aire) { this.vx += this.w * 1.5 * H; this.vy -= 14 * H; }
    this.x += this.vx * H; this.y += this.vy * H; this.z += this.vz * H; const h = this.cerca, dx = this.x - h[0], dz = this.z - h[1], d2 = dx * dx + dz * dz, v = Math.sqrt(this.vx * this.vx + this.vz * this.vz), tira = this.vol && d2 < TRAGA * TRAGA && this.y < .5;
    if (tira && d2 > 0) { const d = Math.sqrt(d2); this.vx -= dx / d * 9 * H; this.vz -= dz / d * 9 * H; }
    if (d2 < .02 && this.y < 2.2 && this.y > .4 && v > 2) { this.vx *= .15; this.vz *= -.15; }   // da en el palo
    if (d2 < (this.vol ? .2 : .1) && this.y < .32 && v < 5.5) { this.hoyo = this.fin = true; this.x = h[0]; this.z = h[1]; return; }
    if (this.y <= R) { this.y = R; const s = suelo(this.x, this.z); if (s === 'agua' && (!this.hie || fuera(this.x, this.z))) { this.agua = this.fin = true; return; } if (s === 'arena') { this.arena = this.fin = true; return; }
      if (this.vy < -1.4) { this.vy *= -.38; const q = this.hie ? .65 : .6; this.vx *= q; this.vz *= q; this.botes++; } else { this.vy = 0; const k = v > 0 ? Math.max(0, 1 - (!this.hie ? 2.6 : s === 'agua' ? 1.3 : 1.7) * H / v) : 0; this.vx *= k; this.vz *= k; if (v < .06 && !tira) this.fin = true; } }
    if (this.t > (this.hie ? 5.5 : 7)) this.fin = true;
  }
  entero() { while (!this.fin) this.paso(); return this; }
  get cerca() { let M = this.L[0]; for (const q of this.L) if ((this.x - q[0]) ** 2 + (this.z - q[1]) ** 2 < (this.x - M[0]) ** 2 + (this.z - M[1]) ** 2) M = q; return M; }
  get d() { const h = this.cerca; return this.agua ? NADA : this.hoyo ? 0 : Math.round(Math.sqrt((this.x - h[0]) ** 2 + (this.z - h[1]) ** 2) * 100); }
}
const limpio = () => ({ t: null, d: NADA, fin: 0 });
export const nuevo = (j, T, lim, rnd = Math.random) => { const L = [...HOYOS]; for (let i = L.length; i > 1;) { const k = rnd() * i-- | 0; [L[i], L[k]] = [L[k], L[i]]; } return { j, lim, oro: false, fin: false, gan: [], k: 0, T0: T, cie: T + ABIERTO, ver: 0, gt: [], ho: L.slice(0, 4), vi: [.35, .8, 1.1, .7].map(v => +(v * (rnd() < .5 ? 1 : -1)).toFixed(2)), b: Object.fromEntries(j.map(id => [id, { ...limpio(), pts: 0, no: false }])) }; };
export const puntos = (m, id) => m.b[id]?.pts || 0;
export function jugada(m, id, a, T, apunta) {
  const b = m.b[id]; if (!b || b.no || b.t || m.fin || m.ver || T < m.T0 - .4 || T > m.cie + .4) return false; const t = { a: ent(a.a, -100, 100), p: ent(a.p, 0, 100) }, s = new Golpe(t, salida(m, id), m.ho[m.k], m.vi[m.k], m.hie, m.vol, m.ban).entero();
  b.t = { ...t, T, x0: salida(m, id) }; b.d = s.d; b.fin = T + s.t; if (s.hoyo) apunta?.(id, 'hoyos', 1); if (s.agua) apunta?.(id, 'agua', 1); return true;
}
export function tick(m, T) {
  if (m.fin) return false; const vivos = m.j.filter(id => !m.b[id].no);
  if (!m.ver) {
    const L = vivos.map(id => m.b[id]); if (!(L.every(b => b.t) || T > m.cie + .4) || L.some(b => b.t && T < b.fin + .35)) return false;
    m.ver = T; const min = Math.min(...L.map(b => b.d)); m.gt = min === NADA ? [] : vivos.filter(id => m.b[id].d === min); if (!m.oro) for (const id of vivos) { const b = m.b[id]; if (b.d < NADA) b.pts += m.j.length - 1 - L.filter(o => o.d < b.d).length + (b.d ? 0 : 1); } return true;   // un hoyo en uno vale uno más
  }
  if (T < m.ver + VER) return false; if (m.oro) { m.fin = true; m.gan = m.gt.length ? [...m.gt] : vivos; return true; }
  if (m.k < TANDAS - 1) m.k++; else { const top = Math.max(...m.j.map(id => puntos(m, id))), g = m.j.filter(id => puntos(m, id) === top); if (g.length === 1) { m.fin = true; m.gan = g; return true; } m.oro = true; m.k = 3; for (const id of m.j) m.b[id].no = !g.includes(id); }
  m.ver = 0; m.gt = []; m.T0 = T + .6; m.cie = m.T0 + ABIERTO - (m.oro ? 1 : 0); for (const id of m.j) Object.assign(m.b[id], limpio()); return true;
}
export function bot(m, id, T, rnd, mal = 1) {
  const b = m.b[id]; if (!b || b.no || b.t || m.ver || m.fin || T < m.T0 + 1.4 || rnd() < .93 && T < m.cie - 1) return null; const x0 = salida(m, id), h = m.ho[m.k], w = m.vi[m.k]; let M = 1e9, q = 50, a = 0;
  for (let p = m.hie ? 7 : 25; p < 98; p += 6) { const vh = 5.5 + p * .07, tv = 2 * vh / 14, dir = Math.round((h[0] - x0 - .75 * w * tv * tv) / (TEE - h[1]) * 100), d = new Golpe({ a: dir, p }, x0, h, w, m.hie, m.vol, m.ban).entero().d; if (d < M) { M = d; q = p; a = dir; } }
  const g = () => (rnd() + rnd() + rnd() - 1.5) * mal; return { a: a + g() * (m.nie ? 16 : 11), p: q + g() * (m.nie ? 18 : 13) };
}
const N = Number.isFinite;
export const sana = m => [m.k, m.T0, m.cie, m.ver].every(N) && m.k >= 0 && m.k < 4 && Array.isArray(m.gt) && Array.isArray(m.ho) && m.ho.length === 4 && m.ho.every(h => Array.isArray(h) && h.length === 2 && h.every(N)) && Array.isArray(m.vi) && m.vi.length === 4 && m.vi.every(N) && !!m.b && m.j.every(id => { const b = m.b[id]; return b && [b.pts, b.d, b.fin].every(N) && (b.t === null || [b.t.a, b.t.p, b.t.T, b.t.x0].every(N)); });
