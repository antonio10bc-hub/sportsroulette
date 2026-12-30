// TIRO CON ARCO en pantalla: mantienes el dedo, la cámara se acerca, apuntas arrastrando y al soltar sale la flecha. El viento la desvía.
import * as THREE from 'three';
import { boxGeo, solid, sombra, muneco } from './voxel.js';
import { marca } from './cabeza.js';
import { ARRIBA, viento as cartel, libre, espesor, fila } from './comun.js';
import { createBrisa } from './brisa.js';
import { diana, altura, valor, viento, tam, VUELO, RAD, FLECHAS } from './deportes/arco.js';
const ZT = 8, ZD = -9, AROS = [0xffffff, 0xffffff, 0x2a2a3a, 0x2a2a3a, 0x3f8fe0, 0x3f8fe0, 0xf0503c, 0xf0503c, 0xffcf6e, 0xffcf6e];
export function vistaArco({ mundo, ids, yo, jug, A, pop, buzz, act, s: cambio }) {
  const G = new THREE.Group(), n = ids.length, C = {}; mundo.actores.add(G); let m = null, sigo = ids.includes(yo) ? yo : ids[0], T = 0, ap = null, tiembla = 0;
  const K = tam({ gor: cambio === 'gorda' }), R = RAD * K, Y = K > 1 ? 3 : 2.1, L = [], s = .16 * K; for (let x = -R; x <= R + .01; x += s) for (let y = -R; y <= R + .01; y += s) { const r = Math.hypot(x, y); if (r > R) continue; L.push([s, s, .24, AROS[Math.min(9, Math.floor((1 - r / R) * 10))], x, y, 0]); }
  const disco = new THREE.Group(); disco.add(solid(L)); disco.position.set(0, Y, ZD); const patas = solid([[.18, 2.9, .18, 0x8a5a36, -.9, .75, -.3], [.18, 2.9, .18, 0x8a5a36, .9, .75, -.3], [2.4, .16, .16, 0x7a4a2a, 0, .5, -.3]]); patas.position.z = ZD; G.add(disco, patas);
  const alas = cambio === 'voladora' ? [-1, 1].map(k => { const w = new THREE.Group(); w.add(solid([[.7, .5, .12, 0xffffff, k * .35, .1, 0], [.6, .42, .12, 0xf3f7ff, k * .95, .3, 0], [.45, .34, .12, 0xdfe9f7, k * 1.4, .52, 0], [.4, .3, .12, 0xf3f7ff, k * .5, -.22, 0], [.3, .24, .12, 0xdfe9f7, k * 1.05, -.02, .02]])); w.position.set(k * (RAD - .1), .3, -.1); disco.add(w); return w; }) : null; if (alas) patas.visible = false; const sd = sombra(1.3); sd.position.set(0, .03, ZD); G.add(sd);
  const brisa = createBrisa({ cam: mundo.cam, ancho: 3.4, carriles: [[4.5, -7], [.75, -5], [3.9, -10.5], [4.9, -4.5], [1.3, -10.5], [.6, -7.5], [4.2, -5.5]] }); G.add(brisa.m);   // por encima y por debajo de la diana, o por detrás: nunca la tapan
  const mira = libre(boxGeo([[.5, .07, .02, 0xffffff, -.62, 0, 0], [.5, .07, .02, 0xffffff, .62, 0, 0], [.07, .5, .02, 0xffffff, 0, .62, 0], [.07, .5, .02, 0xffffff, 0, -.62, 0], [.1, .1, .02, 0xffffff, 0, 0, 0]]), { depthTest: true, depthFunc: THREE.AlwaysDepth });   // apunta su profundidad, para que la niebla no la tape
  const ojo = new THREE.Vector3(); G.add(mira);
  ids.forEach((id, i) => { const u = muneco(id, jug(id).color, jug(id)).arco(), x = fila(ids, i, 2.3); u.G.position.set(x, 0, ZT); u.G.rotation.y = Math.PI; G.add(u.G); C[id] = { u, x, n: 0, pts: 0, F: [] }; });
  const geo = c => boxGeo([[.05, .05, 1, 0xe9d2a8, 0, 0, .5], [.1, .1, .12, 0x8a94a6, 0, 0, .02], [.22, .04, .26, c, 0, 0, .95], [.04, .22, .26, c, 0, 0, .95]]);
  function sale(id, x, y, t0) { const c = C[id], q = solid(geo(parseInt(jug(id).color.slice(1), 16))); G.add(q); c.F.push({ q, x: x / 100, y: y / 100, t0, dx: diana(m, t0 + VUELO), dy: altura(m, t0 + VUELO), ya: false }); c.u.haz('dispara'); if (id === sigo) A.flecha(); }
  function clava(id, f) {
    f.ya = true; const c = C[id], d = Math.hypot(f.x, f.y) <= R, v = valor(f.x * 100 / K, f.y * 100 / K); if (d) { disco.attach(f.q); f.q.position.set(f.x, f.y, .13); f.q.rotation.set(0, 0, 0); tiembla = 1; } if (!m.oro) c.pts += v;
    if (T - f.t0 > 2) return; const p = [f.dx + f.x, Math.max(.2, Y + f.dy + f.y), ZD + .3]; mundo.chispas(...p, v === 10 ? 40 : 8, v === 10 ? 5 : 3, v === 10 ? [0xffcf6e, 0xffffff, 0xf0503c] : d ? 0xffffff : 0x84cf5e, v === 10 ? .18 : .11, v === 10);
    if (id === sigo) A.clava(d); if (id !== yo) return; if (v === 10) { A.great(); pop('¡Diana!', '+10', ...ARRIBA()); mundo.golpe(.5); buzz([30, 30, 80]); c.u.haz('gana'); setTimeout(() => { if (c.u.gesto === 'gana' && !m?.fin) c.u.gesto = ''; }, 900); } else if (m.oro) pop(d ? `A ${Math.round(Math.hypot(f.x, f.y) * 100)} cm` : 'Fuera', 'del centro', ...ARRIBA()); else { pop(v ? `+${v}` : 'Fuera', '', ...ARRIBA()); if (!v) A.bad(); buzz(15); }
  }
  const puedo = () => { const b = m?.b[yo]; return !!b && !b.ya && !m.fin && C[yo].n === b.n && T >= b.listo - .3 && T < m.lim && C[yo].F.every(f => f.ya); };
  const punta = () => { const t = T - ap.t0, a = (.09 + Math.max(0, t - 1.8) * .14) * (t < .3 ? .4 : 1); return [ap.x + (Math.sin(T * 2.3) * .7 + Math.sin(T * 4.1) * .4) * a, ap.y + (Math.cos(T * 2.7) * .7 + Math.sin(T * 5.3) * .3) * a]; };   // el pulso: cuanto más aguantas, peor
  function suelta() {
    if (!ap) return; const t = T - ap.t0, [x, y] = punta(); ap = null; mira.visible = false; const c = C[yo]; if (t < .35 || !puedo()) { c.u.gesto = ''; return; }
    const t0 = T, X = Math.round((x + viento(m, yo) - diana(m, t0 + VUELO)) * 100), Yy = Math.round((y - Y - altura(m, t0 + VUELO)) * 100); c.n++; sale(yo, X, Yy, t0); act({ x: X, y: Yy }); buzz(20);
  }
  return {
    G, C, turnos: FLECHAS,
    state(x) { m = x; for (const id of ids) { const b = m.b[id], c = C[id]; if (!b) continue; while (c.n < b.h.length) { const h = b.h[c.n++]; sale(id, h[0], h[1], h[2]); } } },
    puntos: id => C[id]?.pts || 0, turno: id => Math.min(FLECHAS, C[id]?.F.filter(f => f.ya).length || 0),
    toque(k, x, y) { if (k === 'baja') { if (!puedo()) return; ap = { t0: T, x: (Math.random() - .5) * 1.4, y: Y + (Math.random() - .5) * 1.4, fx: x, fy: y }; ap.x0 = ap.x; ap.y0 = ap.y; C[yo].u.haz('tensa'); A.tensa(); } else if (!ap) return; else if (k === 'mueve') { const a = mundo.pantalla(0, Y, ZD), b = mundo.pantalla(1, Y, ZD), e = 1 / Math.max(20, b[0] - a[0]); ap.x = Math.max(-4, Math.min(4, ap.x0 + (x - ap.fx) * e * .9)); ap.y = Math.max(.3, Math.min(Y + R + .4, ap.y0 - (y - ap.fy) * e * .9)); } else suelta(); },
    camara(f) { const c = C[sigo]; if (f === 'cara') { const q = C[ids[(ids.indexOf(sigo) + 1) % n]].x; return [q - 1.7, 2.1, ZT - 4.8, q, 1.15, ZT, 3]; } const v = c.F.at(-1); if (ap) return [c.x * .3, 2.5, .6, 0, Y - .1, ZD, 5]; if (v && T - v.t0 < VUELO + 1) return [v.dx * .5 + 1, 2.4, -2.6, v.dx, Y - .1, ZD, 6]; return [c.x * .75 + .8, 3.3, ZT + 6.4, c.x * .1, 1.5, ZD, 4]; },
    guia() { const b = m?.b[yo]; if (!b) return ['', '']; if (m.oro && b.o === -2) return ['Flecha de oro', 'Se la juegan los empatados']; if (b.ya) return C[yo].F.every(f => f.ya) && !m.oro ? ['Has terminado', 'A ver qué hace el resto'] : ['', '']; if (ap) return ['Suelta para tirar', b.n < 2 ? 'Corrige el viento' : '']; return puedo() ? [m.oro ? '¡Flecha de oro!' : 'Mantén pulsado y apunta', m.oro ? 'Gana la más cercana al centro' : b.n < 2 ? 'El viento desvía la flecha' : ''] : ['', '']; },
    hud: () => m && ids.includes(yo) && !m.b[yo]?.ya && !m.fin ? cartel(viento(m, yo)) : '',
    fuera() { const b = m?.b[yo]; return !b ? '' : m.oro && b.o === -2 ? 'Flecha de oro: se la juegan los empatados' : b.ya && !m.oro && sigo !== yo ? `Has terminado: ahora tira ${marca(jug(sigo))}` : ''; },
    gesto: () => puedo() && !ap ? { k: 'manten', x: innerWidth * .42, y: innerHeight * .72, dx: innerWidth * .16, dy: -innerHeight * .08 } : null,
    estado: () => ({ d: 'arco', listo: puedo() || !!ap, tira: ap ? T - ap.t0 : 0, dx: ap ? -viento(m, yo) + diana(m, T + VUELO) - ap.x : 0, dy: ap ? Y + altura(m, T + VUELO) - ap.y : 0 }),
    frame(dt, ahora) {
      T = ahora; if (m?.b[yo]) sigo = m.b[yo].ya && !m.fin && C[yo].F.every(f => f.ya && T > f.t0 + VUELO + 1) ? ids.find(i => m.b[i] && !m.b[i].ya) || yo : yo; tiembla = Math.max(0, tiembla - dt * 3); const dx = m ? diana(m, T) : 0; if (alas) { disco.position.y = Y + (m ? altura(m, T) : 0); alas.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (.15 + Math.sin(T * 11) * .5); }); } disco.position.x = patas.position.x = sd.position.x = dx; disco.rotation.x = Math.sin(tiembla * 22) * tiembla * .09;
      for (const id of ids) { const c = C[id]; c.u.frame(dt); for (const f of c.F) { if (f.ya) continue; const k = (T - f.t0) / VUELO; if (k >= 1) { f.q.position.set(f.dx + f.x, Math.max(.05, Y + f.dy + f.y), ZD + (Math.hypot(f.x, f.y) > R ? -1.4 : 0)); f.q.rotation.set(0, 0, 0); clava(id, f); continue; } const X = c.x + .3, z0 = ZT - 1, u = Math.max(0, k); f.q.position.set(X + (f.dx + f.x - X) * u, 1.5 + (Y + f.dy + f.y - 1.5) * u + 1.5 * u * (1 - u), z0 + (ZD - z0) * u); f.q.rotation.x = (1 - 2 * u) * .16; f.q.rotation.y = -Math.atan2(f.dx + f.x - X, z0 - ZD); } }
      if (ap) { const t = T - ap.t0, [x, y] = punta(); mira.visible = true; const cerca = m.nie ? .3 : 1; mira.position.set(x, y, ZD + .4); if (m.nie) mira.position.lerpVectors(ojo.copy(mundo.cam.position), mira.position, cerca); const e = Math.max(.75, 1.9 - t * 2.4) * cerca; mira.scale.setScalar(e); mira.material.color.setHex(t < .35 ? 0xffffff : t > 3 ? 0xff6b57 : 0x6dff6a); C[yo].u.gesto = 'tensa'; if (t > 6 || T > m.lim + .2) suelta(); }
      if (m?.nie) { const f = C[sigo].F.at(-1); mundo.bruma(m.fin || f && T - f.t0 < VUELO + 1 ? .15 : espesor(T - m.T0), dx, Y, ZD); }   // con la flecha en el aire, despeja
      if (m?.b[sigo]) mundo.sopla = viento(m, sigo); brisa.frame(dt, m && !m.fin && m.b[sigo] ? viento(m, sigo) : 0);
    },
    final(gan) { mira.visible = false; ap = null; for (const id of ids) C[id].u.haz(gan.includes(id) ? 'gana' : 'pierde'); mundo.animo = 1; },
  };
}
