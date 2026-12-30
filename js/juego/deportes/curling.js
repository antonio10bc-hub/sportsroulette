// CURLING, sin pantalla. Por turnos en la misma pista; gana quien deja la piedra más cerca del centro. Física de pasos fijos, igual en todos los móviles.
// Lo que se frota también es parte del tiro: la hora de cada pasada de escoba viaja y todos repiten la misma cuenta.
import { F, ent, dos, campana, tandas } from './util.js';
export const SALE = 9, CASA = [0, -6.5], RADIO = 1.9, ANCHO = 2.6, FONDO = -10.6, RP = .4, ABIERTO = 5, FROTA = .3;
const H = 1 / 120, MU = 2.28;
// set: setas clavadas en el hielo. La piedra que les da, rebota
export const SETAS = [[-1.45, 3], [1.4, .8], [-.25, -2], [1.85, -4.2], [-2, -5]], RS = .34;
export class Desliza {
  constructor(m, t) { this.set = m.set; const v = 6.3 + t.v * .035, d = t.a / 100 * .35, k = v / Math.sqrt(1 + d * d); this.gom = m.gom; this.fr = t.fr; this.t = 0; this.fin = false; this.golpes = 0; this.P = [...m.S.map(p => ({ id: p.id, x: p.x, z: p.z, vx: 0, vz: 0, on: true })), { id: t.id, x: 0, z: SALE, vx: d * k, vz: -k, on: true }]; }
  get mia() { return this.P.at(-1); }
  frota() { return this.fr.some(f => this.t >= f && this.t < f + FROTA); }
  paso() {
    this.t += H; let vivo = false; const P = this.P, fr = this.frota();
    for (let i = 0; i < P.length; i++) {
      const p = P[i]; if (!p.on) continue; const v = Math.sqrt(p.vx * p.vx + p.vz * p.vz); if (!v) continue; const mu = MU * (fr && i === P.length - 1 ? .8 : 1) * H, k = v > mu ? 1 - mu / v : 0; p.vx *= k; p.vz *= k; p.x += p.vx * H; p.z += p.vz * H; if (k) vivo = true;
      if (this.set) for (const [x, z] of SETAS) { const dx = x - p.x, dz = z - p.z, q = dx * dx + dz * dz, R = RP + RS; if (q >= R * R || !q) continue; const d = Math.sqrt(q), nx = dx / d, nz = dz / d, vn = p.vx * nx + p.vz * nz; if (vn <= 0) continue; p.vx -= nx * vn * 1.85; p.vz -= nz * vn * 1.85; this.golpes++; vivo = true; }
      const lado = Math.abs(p.x) > ANCHO - (this.gom ? RP : 0), fondo = p.z < FONDO + (this.gom ? RP : 0);
      if (this.gom) { if (lado) { p.x = (p.x > 0 ? 1 : -1) * (ANCHO - RP); p.vx *= -.95; this.golpes++; } if (fondo) { p.z = FONDO + RP; p.vz *= -.95; this.golpes++; } } else if (lado || fondo) { p.on = false; p.vx = p.vz = 0; continue; }   // gom: piedras de goma, rebotan en las bandas
      for (let l = 0; l < P.length; l++) { const o = P[l]; if (l === i || !o.on) continue; const dx = o.x - p.x, dz = o.z - p.z, q = dx * dx + dz * dz; if (q >= RP * RP * 4 || !q) continue; const d = Math.sqrt(q), nx = dx / d, nz = dz / d, vn = (p.vx - o.vx) * nx + (p.vz - o.vz) * nz; if (vn <= 0) continue; const j = vn * (this.gom ? 1.08 : .94); p.vx -= nx * j; p.vz -= nz * j; o.vx += nx * j; o.vz += nz * j; this.golpes++; }
    }
    if (!vivo || this.t > 8) this.fin = true;
  }
  entera() { while (!this.fin) this.paso(); return this; }
}
export const dist = p => Math.sqrt((p.x - CASA[0]) ** 2 + (p.z - CASA[1]) ** 2);
export const nuevo = (j, T, lim) => ({ j, lim, fin: false, gan: [], k: 0, tot: tandas(lim - T, 6.6, j.length), de: j[0], T0: T, cie: T + ABIERTO, t: null, S: [], b: Object.fromEntries(j.map(id => [id, { n: 0 }])) });
export const puntos = (m, id) => { const L = m.S.filter(p => p.id === id); return L.length ? Math.round(Math.min(...L.map(dist)) * 100) : -1; };   // centímetros de su mejor piedra; -1: ninguna en pista
export function jugada(m, id, a, T) {
  if (m.fin || id !== m.de) return false;
  if (a.f !== undefined) { const t = m.t, f = dos(+a.f); if (!t || !F(f) || f < 0 || f > T - t.T + .4 || f < T - t.T - 1 || t.fr.length >= 24 || f < (t.fr.at(-1) ?? -1) + FROTA * .6 || f >= t.d) return false; t.fr.push(f); t.d = dos(new Desliza(m, t).entera().t); return 'lento'; }
  if (m.t || T < m.T0 - .4 || T > m.cie + .4) return false; m.t = { id, a: ent(a.a, -100, 100), v: ent(a.v, 0, 100), T: dos(T), fr: [], d: 0 }; m.t.d = dos(new Desliza(m, m.t).entera().t); m.b[id].n++; return true;
}
export function tick(m, T, apunta) {
  if (m.fin) return false; const t = m.t; if (t ? T < t.T + t.d + .5 : m.j.includes(m.de) && T < m.cie + .5) return false;
  if (t) { const n = m.S.length, s = new Desliza(m, t).entera(); m.S = s.P.filter(p => p.on).map(p => ({ id: p.id, x: +p.x.toFixed(3), z: +p.z.toFixed(3) })); const fuera = s.P.slice(0, n).filter(p => !p.on && p.id !== t.id).length; if (fuera) apunta?.(t.id, 'echadas', fuera); m.t = null; }
  if (++m.k >= m.tot) { corta(m); return true; } m.de = m.j[m.k % m.j.length]; m.T0 = T + .3; m.cie = m.T0 + ABIERTO; return true;
}
export const abierta = m => m.k < m.tot - 1;
export function corta(m) { const L = m.S.filter(p => m.j.includes(p.id)).sort((a, b) => dist(a) - dist(b)); m.fin = true; m.gan = L.length ? [L[0].id] : [...m.j]; }
export function bot(m, id, T, rnd, mal = 1) {
  if (m.fin || id !== m.de) return null; const t = m.t; if (t) { const q = T - t.T; if (q < .4 || q > t.d || q < (t.fr.at(-1) ?? 0) + .28 || rnd() < .25) return null; const z = new Desliza(m, t).entera().mia; return z.on && z.z > CASA[1] + .25 ? { f: q } : null; }
  if (T < m.T0 + .9 || rnd() < .85) return null; const r = m.S.length ? [...m.S].sort((a, b) => dist(a) - dist(b))[0] : null, tira = r && r.id !== id && dist(r) < 1 && rnd() < .6; return { a: (tira ? r.x / (SALE - r.z) / .35 * 100 : 0) + campana(rnd) * 9 * mal, v: (tira ? 72 : 50) + campana(rnd) * 15 * mal };
}
export const sana = m => [m.k, m.tot, m.T0, m.cie].every(F) && typeof m.de === 'string' && !!m.b && m.j.every(id => F(m.b[id]?.n)) && Array.isArray(m.S) && m.S.length <= 12 && m.S.every(p => p && typeof p.id === 'string' && F(p.x) && F(p.z)) && (m.t === null || typeof m.t.id === 'string' && [m.t.a, m.t.v, m.t.T, m.t.d].every(F) && Array.isArray(m.t.fr) && m.t.fr.length <= 24 && m.t.fr.every(F));
