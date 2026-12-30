// BOLOS, sin pantalla. Física plana y con pasos fijos, solo con + − × ÷ y raíz: con el mismo tiro sale lo mismo en todos los móviles.
export const CARRIL = { w: 1.5, pins: -15, fin: -18.6, paso: 4.4 };   // medio ancho, primera fila, foso y separación entre calles
export const FRAMES = 3, TODOS = 1023, ORO = 7;
const RB = .3, RG = .52, RP = .17, H = 1 / 120, SEP = .74;
export const PINS = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) PINS.push([(i - r / 2) * SEP, CARRIL.pins - r * SEP * .866]);
// CINCUENTA BOLOS: revueltos en ocho filas. Las máscaras pasan de 32 bits, así que se miran con divisiones (un número aguanta 53 bits)
export const MONTON = [7, 6, 7, 6, 7, 6, 7, 4].flatMap((k, r) => Array.from({ length: k }, (_, i) => [r, (i - (k - 1) / 2) * .43])).map(([r, x], n) => [x + ((n * 7919 % 97) / 97 - .5) * .08, CARRIL.pins - r * .4 + ((n * 6133 % 89) / 89 - .5) * .06]);
export const tiene = (m, i) => Math.floor(m / 2 ** i) % 2 === 1, todos = mon => mon ? 2 ** MONTON.length - 1 : TODOS;
export const cuenta = m => { let n = 0; for (; m; m = Math.floor(m / 2)) n += m % 2; return n; };
export const llena = m => { for (const id of m.j) m.b[id].pie = todos(true); };
const ent = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v) || 0));
export const limpia = a => ({ x: ent(a.x, -100, 100), a: ent(a.a, -100, 100), e: ent(a.e, -100, 100), v: ent(a.v, 0, 100) });

// BOLOS BAILONES: cada fila va de lado a lado, al revés que la de al lado. La onda está hecha solo con + − × ÷, para que salga igual en todos los móviles
export const baile = (i, T) => { const p = T / 2.4, u = (p - Math.floor(p)) * 2, s = u < 1 ? 4 * u * (1 - u) : -4 * (u - 1) * (2 - u); return s * .36 * (i < 1 || i > 2 && i < 6 ? 1 : -1); };
// una tirada: paso a paso para verla, o entera para saber qué cae
export class Tirada {
  constructor(t, pie = TODOS, gig = 0, hie = 0, bai = null, mon = 0) {   // bai: a qué hora se lanzó, para saber por dónde iba el baile
    this.bai = bai;   // hie: hielo. La bola se va más de lado y los bolos resbalan más lejos
    this.hie = hie;
    this.rb = gig ? RG : RB; this.t = 0; this.fin = false; this.canal = false; this.toca = 0; this.v = 9.5 + t.v * .055; this.e = t.e * (hie ? .062 : .034); this.b = { x: t.x * .0114, z: 0, vx: t.a * (hie ? .0034 : .0024) * this.v };
    this.p = (mon ? MONTON : PINS).map(([x, z], i) => ({ x, z, vx: 0, vz: 0, on: tiene(pie, i), cae: 0, r: RP }));
  }
  get tumba() { return this.p.reduce((m, p, i) => p.cae ? m + 2 ** i : m, 0); }
  paso() {
    const b = this.b; this.t += H;
    if (b.z > CARRIL.fin - 1) { b.vx += this.e * (b.z / CARRIL.pins) * H * (this.canal ? 0 : 1); b.x += b.vx * H; b.z -= this.v * H;
      if (!this.canal && b.z > CARRIL.pins + .6 && Math.abs(b.x) > CARRIL.w) { this.canal = true; b.vx = 0; b.x = (b.x > 0 ? 1 : -1) * (CARRIL.w + .3); } }
    let vivo = b.z > CARRIL.fin;
    for (let i = 0; i < this.p.length; i++) { const p = this.p[i]; if (!p.on) continue; if (this.bai !== null && !p.cae) p.x = PINS[i][0] + baile(i, this.bai + this.t);
      if (!this.canal) { const dx = p.x - b.x, dz = p.z - b.z, q = dx * dx + dz * dz, R = this.rb + p.r; if (q < R * R && q > 0) { const d = Math.sqrt(q), nx = dx / d, nz = dz / d, vn = (b.vx - p.vx) * nx + (-this.v - p.vz) * nz; if (vn > 0) { const j = vn * 1.6 / (1 + 1 / 6); p.vx += nx * j; p.vz += nz * j; b.vx -= nx * j / 6; this.v = Math.max(5, this.v + nz * j / 6 * .8); this.cae(p); } } }
      if (!p.cae) continue; const s = Math.sqrt(p.vx * p.vx + p.vz * p.vz); if (s < .25) { p.vx = p.vz = 0; continue; } vivo = true;
      const k = Math.max(0, 1 - (this.hie ? 1 : 2.6) * H / s * 2); p.vx *= k; p.vz *= k; p.x += p.vx * H; p.z += p.vz * H; p.r = Math.min(.18, p.r + H * .5);
      if (Math.abs(p.x) > 1.95) { p.x = p.x > 0 ? 1.95 : -1.95; p.vx *= -.55; } if (p.z < CARRIL.fin) { p.z = CARRIL.fin; p.vz *= -.3; }
      for (let l = 0; l < this.p.length; l++) { const o = this.p[l]; if (l === i || !o.on) continue; const dx = o.x - p.x, dz = o.z - p.z, q = dx * dx + dz * dz, R = p.r + o.r; if (q >= R * R || !q) continue; const d = Math.sqrt(q), nx = dx / d, nz = dz / d, vn = (p.vx - o.vx) * nx + (p.vz - o.vz) * nz; if (vn <= 0) continue; const j = vn * .86; p.vx -= nx * j; p.vz -= nz * j; o.vx += nx * j; o.vz += nz * j; if (j > 1.8) this.cae(o); }
    }
    if (!vivo || this.t > 4.5) this.fin = true;
  }
  cae(p) { if (!p.cae) { p.cae = this.t; this.toca++; } }
  entera() { while (!this.fin) this.paso(); return this; }
}

const pone = T => ({ f: 0, k: 0, pie: TODOS, pts: 0, h: [], n: 0, t: null, listo: T, ya: false, o: -1 });
export const nuevo = (j, T, lim) => ({ j, lim, oro: false, fin: false, gan: [], b: Object.fromEntries(j.map(id => [id, pone(T)])) });
export const puntos = (m, id) => m.b[id]?.pts || 0;
export function jugada(m, id, a, T, apunta) {
  const b = m.b[id]; if (!b || b.ya || m.fin || T < b.listo - .4 || T > m.lim) return false;
  const t = limpia(a), te = +a.te; if (m.bai) t.te = +(Number.isFinite(te) && te < T + .5 && te > T - 1.6 ? te : T).toFixed(2); const s = new Tirada(t, b.pie, m.gig, m.hie, m.bai ? t.te : null, m.mon).entera(), cae = s.tumba, n = cuenta(cae), lleno = b.pie === todos(m.mon);
  b.t = { ...t, T, pie: b.pie, cae }; b.n++; b.listo = T + s.t + 1; b.pie -= cae; apunta?.(id, 'bolos', n); if (!n && s.canal) apunta?.(id, 'canal', 1);
  if (m.oro) { b.o = n; b.ya = true; return true; }
  let x = n; if (!b.pie) { x += b.k === 0 && lleno ? 5 : 2; apunta?.(id, b.k === 0 ? 'plenos' : 'semis', 1); } b.pts += x; b.h.push(b.pie ? n : b.k === 0 ? 'X' : '/');
  if (!b.pie || b.k === 1) { b.f++; b.k = 0; b.pie = todos(m.mon); if (b.f >= FRAMES) b.ya = true; } else b.k = 1;
  return true;
}
export function tick(m, T) {   // true: ha cambiado algo
  if (m.fin) return false; const L = m.j.map(id => m.b[id]), rueda = L.some(b => T < b.listo); if (rueda || !(L.every(b => b.ya) || T > m.lim)) return false;
  const val = b => m.oro ? b.o : b.pts, vivos = m.oro ? m.j.filter(id => m.b[id].o !== -2) : m.j, top = Math.max(...vivos.map(id => val(m.b[id]))), g = vivos.filter(id => val(m.b[id]) === top);
  if (g.length === 1 || m.oro) { m.fin = true; m.gan = g; return true; }
  m.oro = true; m.lim = T + ORO; for (const id of m.j) Object.assign(m.b[id], { pie: todos(m.mon), k: 0, ya: !g.includes(id), o: g.includes(id) ? -1 : -2, listo: T + .3 }); return true;   // empate: una bola más cada uno
}
export function bot(m, id, T, rnd, mal = 1) {
  const b = m.b[id]; if (!b || b.ya || m.fin || T < b.listo + .5) return null; if (rnd() < .82) return null;
  const g = (rnd() + rnd() + rnd() - 1.5) * 1.15 * mal; let x = 0; if (b.pie !== todos(m.mon)) { const q = (m.mon ? MONTON : PINS).filter((_, i) => tiene(b.pie, i)); x = q.reduce((s, p) => s + p[0], 0) / q.length; } else x = rnd() < .5 ? .18 : -.18;
  return { x: x / .0114 * .8, a: g * 13 + x * 4, e: g * 12, v: 35 + rnd() * 50 };
}
const N = Number.isFinite;
export const sana = m => !!m.b && m.j.every(id => { const b = m.b[id]; return b && [b.f, b.k, b.pie, b.pts, b.n, b.listo, b.o].every(N) && Array.isArray(b.h) && b.h.length < 9 && (b.t === null || [b.t.x, b.t.a, b.t.e, b.t.v, b.t.T, b.t.pie, b.t.te ?? 0].every(N)); });
