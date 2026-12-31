// TENIS en pantalla: tú siempre abajo. El muñeco corre solo; tú golpeas cuando el cuadro se cierra sobre la bola y apuntas con el gesto.
import * as THREE from 'three';
import { solid, bola, bolaTenis, bolaFuego, sombra, muneco } from './voxel.js';
import { marca } from './cabeza.js';
import { golpea, ideal, ventana, vale, FINO } from './deportes/tenis.js';
const clon = m => ({ ...m, j: [...m.j], pts: { ...m.pts }, x: { ...m.x }, v: { ...m.v } });
export const vistaPadel = o => vistaTenis({ ...o, padel: true });
export function vistaTenis({ mundo, ids, yo, jug, A, pop, buzz, act, s: cambio, padel = false }) {
  const G = new THREE.Group(), n = ids.length, R = n === 3 ? 5.7 : padel ? 8 : 8.9, CRISTAL = n === 3 ? 7.7 : 10.5, C = {}; mundo.actores.add(G); let m = null, sigo = ids.includes(yo) ? yo : ids[0], T = 0, visto = 0, tarde = 0, llega = 0, avisado = 0, bloqueo = 0, puntoDe = 0, bote = 0, pared = 0, avisa = 0;
  const fuego = cambio === 'llamas', luna = cambio === 'luna', LLAMA = [0xffe27a, 0xff9a2e, 0xf0401f], b = solid(fuego ? bolaFuego() : bolaTenis()), sb = sombra(.26), aro = new THREE.Mesh(solid([[1.5, .16, .1, 0xffffff, 0, .67, 0], [1.5, .16, .1, 0xffffff, 0, -.67, 0], [.16, 1.5, .1, 0xffffff, .67, 0, 0], [.16, 1.5, .1, 0xffffff, -.67, 0, 0]]).geometry, new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false })); aro.renderOrder = 9; aro.visible = false; b.visible = sb.visible = false; G.add(b, sb, aro);
  // PELOTAS DE MENTIRA: salen con la buena y se abren en abanico. Solo se ven; la que cuenta es la amarilla
  const falsas = cambio === 'senuelos' ? [[0xf0503c, -3.4], [0x4f9fe8, -1.8], [0xff7ab8, 1.8], [0xffffff, 3.4]].map(([c, d]) => { const q = solid(bola(.3, .1, () => c)); q.visible = false; G.add(q); return { q, d }; }) : [];
  for (const id of ids) { const u = muneco(id, jug(id).color, jug(id))[padel ? 'pala' : 'raqueta'](); G.add(u.G); C[id] = { u, x: -.62, vel: 5 }; }
  // asiento de cada uno visto desde el tuyo: [seno, coseno]
  const giro = id => { const k = (ids.indexOf(id) - ids.indexOf(sigo) + n) % n * Math.PI * 2 / n; return [Math.sin(k), Math.cos(k), k]; };
  const sitio = (id, x, r = R) => { const [s, c] = giro(id); return [s * r + c * x, c * r - s * x]; };
  function donde(v, t) {   // dónde está la bola a la hora t
    const s = Math.max(0, (t - v.T0) / v.dur), p1 = sitio(v.a, v.x1, R - .5); if (v.s) return s > 1.35 ? null : [p1[0], 1 + .5 * s + 7.4 * s * (1 - s), p1[1], s];
    const p0 = sitio(v.de, v.x0, R - .5), k = Math.min(s, 1.7), B = .7, h = 1 + (v.dur - (v.p ? .7 : 0)) * (luna ? 1.3 : 1.05), rb = luna ? 3 : 1; let y;
    if (v.p) {   // pádel: bota, da en el cristal y vuelve
      const q0 = sitio(v.a, v.x1 * .85, R - 1.6), q1 = sitio(v.a, v.x1 * .95, CRISTAL), va = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; let q;
      if (s < .5) { const u = s / .5; q = va(p0, q0, u); y = 1.05 * (1 - u) + .3 * u + 4 * h * u * (1 - u); } else if (s < .7) { const u = (s - .5) / .2; q = va(q0, q1, u); y = .3 + 1.5 * u + .9 * rb * u * (1 - u); } else if (s <= 1) { const u = (s - .7) / .3; q = va(q1, p1, u); y = 1.8 - .75 * u + 1.2 * rb * u * (1 - u); } else { const u = Math.min(.6, s - 1); q = va(p1, sitio(v.a, v.x1, R - 3), u / .3); y = Math.max(.3, 1.05 - u * u * 14); }
      return [q[0], y, q[1], s];
    }
    if (s < B) { const u = s / B; y = 1.05 * (1 - u) + .3 * u + 4 * h * u * (1 - u); } else if (s <= 1) { const u = (s - B) / (1 - B); y = .3 + .75 * u + 1.1 * rb * u * (1 - u); } else y = Math.max(.3, 1.05 + (s - 1) * .8 - (s - 1) ** 2 * 12);
    return [p0[0] + (p1[0] - p0[0]) * k, y, p0[1] + (p1[1] - p0[1]) * k, s];
  }
  const entra = v => { tarde = Math.max(0, Math.min(.5, T - v.T0)); llega = T; bote = pared = 0; const c = C[v.a]; if (c) c.vel = Math.max(3, Math.abs(v.x1 - c.x) / (v.dur * .8)); };
  function pega(id, v) { C[id]?.u.haz('golpe'); const p = donde(v, v.T0); if (p) mundo.chispas(p[0], p[1], p[2], v.q === 1 ? 12 : 5, v.q === 1 ? 4 : 2.5, v.q === 1 ? [0xffcf6e, 0xffffff] : 0xffffff, .1); A.raqueta(v.q, id === yo); if (fuego && p) { const f = Math.min(8, m?.pel || 0); mundo.chispas(p[0], p[1], p[2], 6 + f * 3, 2.5 + f * .4, LLAMA, .15); mundo.golpe(.08 + f * .05); } }
  let D = null;
  function golpe(dx) {
    if (!m || m.fin || bloqueo > T) return; const v = m.v; if (v.a !== yo || m.hasta) return; const e = T - ideal(v), w = ventana(m); if (e < -w - .34) return;
    if (e < -w) { bloqueo = T + .28; C[yo].u.haz('golpe'); A.aire(); return pop('Pronto', '', innerWidth / 2, innerHeight * .19); } if (e > w) return;
    const te = T, q = golpea(m, yo, te, dx), nv = m.v; act({ n: v.n, te, dx: Math.round(dx) }); visto = nv.n; entra(nv); pega(yo, nv); buzz(q === 1 ? 35 : 15); if (q === 1) { mundo.golpe(.3); pop('¡Perfecto!', '', innerWidth / 2, innerHeight * .19); }
  }
  return {
    G, C,
    state(x) { if (m && x.n < m.n && T - llega < 1.6) { m.pts = { ...x.pts }; return; } const nuevo = x.n > visto, pun = x.hasta && x.hasta !== puntoDe; m = clon(x); if (nuevo) { visto = x.n; entra(m.v); if (!m.v.s && T - m.v.T0 < 1.2) pega(m.v.de, m.v); if (m.v.s) { puntoDe = 0; for (const id of ids) if (C[id].u.gesto !== 'golpe') C[id].u.gesto = ''; } }
      if (pun) { puntoDe = x.hasta; const g = m.ult; setTimeout(() => { if (!G.parent) return; if (g === yo) { A.great(); pop('¡Punto!', x.w > 1 ? '+2' : '', innerWidth / 2, innerHeight * .19); buzz([30, 30, 60]); } else if (m.v.a === yo) { A.bad(); pop('Se te va', `Punto de ${marca(jug(g))}`, innerWidth / 2, innerHeight * .19); } else pop(`Punto de ${marca(jug(g))}`, '', innerWidth / 2, innerHeight * .19); for (const id of ids) C[id].u.haz(id === g ? 'gana' : 'pierde'); mundo.animo = 1; }, Math.max(0, (ideal(m.v) + .25 - T) * 1000)); } },
    puntos: id => m?.pts[id] || 0, turno: () => -1, sigue(id) { sigo = id; },
    toque(k, x, y) { if (k === 'baja') D = [x, y]; else if (!D) return; else if (k === 'mueve') { const dx = x - D[0], dy = y - D[1]; if (Math.hypot(dx, dy) > 26) { D = null; golpe(Math.max(-100, Math.min(100, dx / (Math.abs(dx) + Math.abs(dy)) * 150))); } } else { D = null; golpe(0); } },
    camara(fase) { const x = C[sigo].x, g = m?.v?.a; if (fase === 'cara') { const o = ids[(ids.indexOf(sigo) + 1) % n], [px, pz] = sitio(o, 0); const d = Math.hypot(px, pz) || 1; return [px - px / d * 5.6 + 1.6, 2.2, pz - pz / d * 5.6, px, 1.15, pz, 3]; } return n === 3 ? [x * .3, 9.4, R + 12, x * .15, .2, -2.6, 5] : g === sigo && m.v?.p ? [x * .55, 8.2, R + 9.6, x * .25, .3, .8, 5] : [x * .55, 7.4, R + 6.6, x * .25, .3, -.6, 5]; },
    guia() { if (!m || !ids.includes(yo)) return ['', '']; const v = m.v; if (m.hasta) return ['', '']; if (m.oro) return ['Punto de oro', 'Quien lo gane, se lo lleva']; const dos = vale(m, T) > 1; if (v.a !== yo) return [dos ? '¡Valen doble!' : '', '']; if (v.p) return ['¡Espera al rebote!', '']; return v.s ? ['¡Saca!', 'Desliza cuando se cierre el cuadro'] : m.n < 9 ? ['¡Golpea!', n === 3 ? 'Izquierda o derecha: eliges a quién' : 'Apunta con el gesto'] : [dos ? '¡Valen doble!' : '', '']; },
    gesto() { if (!m || m.v.a !== yo || m.hasta || m.fin) return null; const f = ideal(m.v) - T; return f < -.3 ? null : { k: 'desliza', p: Math.max(0, .5 - f * .62), x: innerWidth * .37, y: innerHeight * .76, dx: innerWidth * .28, dy: -innerHeight * .1 }; },
    estado: () => ({ d: padel ? 'padel' : 'tenis', toca: !!m && m.v.a === yo && !m.hasta && !m.fin, falta: m ? ideal(m.v) - T : 9, n: m?.v.n }),
    frame(dt, ahora) {
      T = ahora; mundo.animo += (.12 - mundo.animo) * Math.min(1, dt * .8); for (const id of ids) { const c = C[id], v = m?.v, voy = v && v.a === id && !m.hasta ? v.x1 : 0, q = voy - .62, d = q - c.x, paso = Math.min(Math.abs(d), (v?.a === id ? c.vel : 3.2) * dt); c.x += Math.sign(d) * paso; c.u.corre = Math.abs(d) > .06 ? 1 : 0; const [px, pz] = sitio(id, c.x), [, , k] = giro(id); c.u.G.position.x = px; c.u.G.position.z = pz; c.u.G.rotation.y = k + Math.PI + (c.u.corre ? -Math.sign(d) * .7 : 0); if (v?.a === id && !m.hasta && T > ideal(v) - .45 && T < ideal(v) && !c.u.gesto) c.u.gesto = 'arma'; if (c.u.gesto === 'arma' && v?.a !== id) c.u.gesto = ''; c.u.frame(dt); if (luna) c.u.G.position.y += Math.abs(Math.sin(T * 1.9 + ids.indexOf(id) * 1.3)) * (c.u.corre ? .6 : .3); }
      if (!m) return; if (!avisa && !m.fin && vale(m, T) > 1) { avisa = 1; mundo.destello(.3); A.turn(); }
      b.scale.setScalar(m.gig ? 2.1 : 1); const v = m.v, lag = tarde * Math.max(0, 1 - (T - llega) / (v.dur * .55)), p = m.fin ? null : donde(v, Math.min(T - lag, v.a !== yo && !m.hasta && !v.s ? ideal(v) + .12 : 1e9)); b.visible = sb.visible = !!p; if (p) { b.position.set(p[0], p[1], p[2]); b.rotation.x += dt * 9; sb.position.set(p[0], .03, p[2]); sb.scale.setScalar(Math.max(.5, 1.1 - p[1] * .12) * (m.gig ? 2 : 1)); if (v.p && p[3] > .7 && !pared) { pared = 1; A.cristal(); mundo.golpe(.15); mundo.chispas(p[0], p[1], p[2], 8, 2.4, [0xbfe6ff, 0xffffff], .1); } if (p[3] > (v.p ? .5 : .7) && !bote && !v.s) { bote = 1; A.bote(); if (m.gig) { mundo.golpe(.3); A.pisa(); } mundo.chispas(p[0], .1, p[2], m.gig ? 16 : 4, m.gig ? 4 : 1.6, 0xffffff, m.gig ? .17 : .09); } if (fuego && p[3] < 1.1 && Math.random() < dt * (28 + Math.min(8, m.pel) * 9)) mundo.chispas(p[0], p[1], p[2], 1, .5, LLAMA[Math.random() * 3 | 0], .17 + Math.min(8, m.pel) * .012); if (v.q === 1 && !v.s && p[3] < 1 && Math.random() < dt * 40) mundo.chispas(p[0], p[1], p[2], 1, .5, 0xffcf6e, .14); }
      for (const [i, f] of falsas.entries()) { f.q.visible = !!p && !v.s; if (!f.q.visible) continue; const k = Math.min(1, p[3]), [sn, cs] = giro(v.a), lado = f.d * Math.sin(k * Math.PI * .62); f.q.position.set(p[0] + cs * lado, Math.max(.3, p[1] + Math.sin(k * Math.PI) * (i % 2 ? .9 : -.5)), p[2] - sn * lado); f.q.rotation.x = b.rotation.x; }
      if (cambio === 'noche') { const g = m.fin && C[m.gan[0]]?.u.G.position, q = g || p && { x: p[0], y: p[1], z: p[2] }; if (q) mundo.foco(q.x, q.y + (g ? 1 : 0), q.z); }
      const mia = v.a === yo && !m.hasta && !m.fin, f = ideal(v) - T; aro.visible = mia && f < (v.dur - (v.p ? .7 : 0)) * .85 && f > -ventana(m); if (aro.visible) { const q = donde(v, ideal(v)); aro.position.set(q[0], q[1], q[2]); aro.quaternion.copy(mundo.cam.quaternion); aro.scale.setScalar(.6 + Math.max(0, f) * 1.9); aro.material.color.setHex(Math.abs(f) < FINO ? 0x6dff6a : Math.abs(f) < ventana(m) ? 0xffcf6e : 0xffffff); }
      if (mia && !v.s && f < -ventana(m) - .03 && avisado !== v.n) { avisado = v.n; act({ n: v.n, fallo: true, te: T }); C[yo].u.haz('golpe'); A.aire(); }
    },
    final(gan) { b.visible = sb.visible = aro.visible = false; for (const f of falsas) f.q.visible = false; for (const id of ids) C[id].u.haz(gan.includes(id) ? 'gana' : 'pierde'); mundo.animo = 1; },
  };
}
