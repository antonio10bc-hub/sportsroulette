// ESCALADA en pantalla: tocas el lado donde está la siguiente presa. Aquí sí se sube de verdad: la cámara va contigo pared arriba.
import * as THREE from 'three';
import { solid, boxGeo, toon, muneco, mezcla } from './voxel.js';
import { ARRIBA, carrera, calle } from './comun.js';
import { META, lado, rota, orden } from './deportes/escalada.js';
const PASO = .56, CALLE = 2.9, ZW = -.62, MANO = 2.15, LADO = .78, NP = 330, AZUL = 0x3f8fe0, ROJO = 0xf0503c;
export function vistaEscalada({ mundo, ids, yo, jug, A, pop, buzz, act, s, hecho }) {
  const G = new THREE.Group(), n = ids.length, C = {}, caen = s === 'caen', o = new THREE.Object3D(), tc = new THREE.Color(); mundo.actores.add(G); let m = null, T = 0, stun = 0, envio = 0, meta = 0, fin = false, lugar = 0, racha = 0, pend = false; const sigo = ids.includes(yo) ? yo : ids[0], ALTURA = META * PASO + 1.2;
  [...ids].sort((a, b) => (b === yo) - (a === yo)).forEach((id, i) => { const u = muneco(id, jug(id).color, jug(id)), x = calle(i, n, CALLE); u.G.rotation.y = Math.PI; u.G.position.set(x, 0, 0); G.add(u.G); C[id] = { u, x, d: 0, y: 0, c: 0, m: 0, mal: -9 }; });
  // la pared entera: paneles de dos tonos, con una raya y un número cada diez presas
  const W = n * CALLE + 1, P = [], CAL = Math.ceil(ALTURA / 3) + 1; for (let j = 0; j < CAL; j++) for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * CALLE, k = (i + j) % 2; P.push([CALLE - .06, 2.94, .5, mezcla([0xf2d9b0, 0xe8c48f][k], 1), x, j * 3 + 1.5, ZW - .3]); } P.push([W + .2, CAL * 3, .3, 0x8a5a36, 0, CAL * 1.5, ZW - .55]); for (let d = 10; d < META; d += 10) P.push([W, .09, .1, d % 30 ? 0xffffff : 0xffcf6e, 0, d * PASO + MANO, ZW - .03]); const pared = solid(P); G.add(pared);
  const Q = [[W + .6, .5, 1.4, 0xf0503c, 0, CAL * 3 + .2, ZW - .3]]; for (let i = 0; i < W * 2; i++) for (const j of [0, 1]) Q.push([.5, .3, .1, (i + j) % 2 ? 0x2a1c12 : 0xffffff, (i + .5 - W) * .5, META * PASO + MANO + j * .3 + .3, ZW]); G.add(solid(Q));
  const presas = new THREE.InstancedMesh(boxGeo([[.4, .2, .26, 0xffffff, 0, 0, 0], [.26, .3, .22, 0xffffff, 0, 0, 0]]), toon, NP), grietas = caen ? new THREE.InstancedMesh(boxGeo([[.05, .12, .3, 0x2a1c12, .06, .1, 0], [.12, .05, .3, 0x2a1c12, .02, .03, 0], [.05, .1, .3, 0x2a1c12, -.05, -.02, 0], [.05, .1, .3, 0x2a1c12, 0, -.1, 0]]), toon, 80) : null; presas.frustumCulled = false; presas.castShadow = true; presas.setColorAt(0, tc); G.add(presas); if (grietas) { grietas.frustumCulled = false; G.add(grietas); }
  const manda = () => { const c = C[yo]; envio = T; pend = false; act({ d: c.d, c: c.c, te: T }); }, corro = () => !!m && !!m.b[yo] && !m.fin && !meta && T >= m.T0;
  function dibuja() { const Y = C[sigo].y, i0 = Math.max(0, Math.floor(Y / PASO) - 5), i1 = Math.min(META, i0 + 21); let k = 0, g = 0; for (const id of ids) { const c = C[id]; if (Math.abs(c.x - C[sigo].x) > CALLE * 2.1) continue; for (let i = i0; i < i1; i++) for (const l of [0, 1]) { const bien = lado(m, i) === l, mala = caen && rota(m, i) && !bien; if (!bien && !mala || k >= NP) continue; if (mala && i < c.d) continue; const x = c.x + (l ? 1 : -1) * LADO, y = i * PASO + MANO, sig = i === c.d && id === yo && !m.fin; o.position.set(x + (mala ? Math.sin(T * 30 + i) * .02 : 0), y, ZW + .08); const e = sig ? 1.45 + Math.sin(T * 9) * .15 : 1; o.scale.setScalar(e); o.updateMatrix(); presas.setMatrixAt(k, o.matrix); presas.setColorAt(k++, tc.setHex(mala ? 0x9a8f86 : i < c.d ? mezcla(l ? ROJO : AZUL, .72) : l ? ROJO : AZUL)); if (mala && g < 80) grietas.setMatrixAt(g++, o.matrix); } } presas.count = k; presas.instanceMatrix.needsUpdate = presas.instanceColor.needsUpdate = true; if (grietas) { grietas.count = g; grietas.instanceMatrix.needsUpdate = true; } }
  presas.count = 0; if (grietas) grietas.count = 0;
  return {
    G, C,
    state(x) { m = x; for (const id of ids) { const b = m.b[id], c = C[id]; if (!b) { c.u.G.visible = false; continue; } if (b.m) c.m = b.m; if (id === yo) { if (b.d > c.d + 14 || !c.d && b.d) { c.d = b.d; c.c = b.c; c.y = c.d * PASO; if (b.m) meta = b.m; } } else { if (b.c > c.c) c.mal = T; c.c = b.c; if (b.d > c.d) c.d = b.d; } } },
    puntos: () => '', turno: () => -1,
    toque(k, x) {
      if (k !== 'baja' || !corro() || T < stun) return; const c = C[yo], l = x < innerWidth / 2 ? 0 : 1; hecho('');
      if (l !== lado(m, c.d)) { const mala = caen && rota(m, c.d); racha = 0; c.c++; c.mal = T; stun = T + (mala ? 1 : .65); A.choca(true); buzz([50, 20, 40]); mundo.golpe(.35); mundo.chispas(c.x + (l ? 1 : -1) * LADO, c.d * PASO + MANO, ZW + .3, 10, 2.6, mala ? 0x9a8f86 : 0xf2d9b0, .12); pop(mala ? '¡Se rompe!' : '¡Resbalas!', mala ? 'Usa la que no tiene grietas' : '', ...ARRIBA()); return manda(); }
      c.d++; racha++; c.mano = l; A.paso(Math.min(1, racha / 20)); pend = true; mundo.chispas(c.x + (l ? 1 : -1) * LADO, (c.d - 1) * PASO + MANO, ZW + .4, 2, 1.4, 0xffffff, .07); if (racha % 15 === 0) { A.good(); pop(`¡${racha} seguidas!`, '', ...ARRIBA()); }
      if (c.d >= META) { meta = T; c.m = T; lugar = 1 + ids.filter(i => i !== yo && C[i].m && C[i].m < T).length; manda(); mundo.chispas(c.x, META * PASO + 2, 1, 60, 7, [0xffcf6e, 0xffffff, 0xff6b57, 0x4fc3e8], .2, true); if (lugar === 1) { A.great(); pop('¡Primer puesto!', '', ...ARRIBA()); mundo.destello(.35); } else pop(`${lugar}.º`, '', ...ARRIBA()); buzz([40, 30, 90]); } else if (T - envio > .28) manda();
    },
    camara(f) { if (f === 'cara') return [Math.sin(T * .5) * 2 + 2, 3, 8.5, 0, 1.6, 0, 2.4]; if (fin) return [2.4, 3, 12, 0, 1, 4.4, 9]; const c = C[sigo], alto = innerHeight > innerWidth; return alto ? [c.x + .5, c.y + 2.2, 7.2, c.x, c.y + 2.5, 0, 9] : [c.x + .6, c.y + 2, 6.2, c.x, c.y + 2, 0, 9]; },
    guia() { if (!m || !m.b[yo] || m.fin || meta) return ['', '']; return C[yo].d < 8 ? ['Toca el lado de la presa', caen ? 'Si hay dos, la agrietada se cae' : 'Azul, izquierda; roja, derecha'] : ['', '']; },
    hud: () => m && !m.fin ? carrera(ids.filter(i => m.b[i]), yo, jug, i => C[i].d / META, m.b[yo] && !meta ? lugar : 0) : '',
    fuera: () => meta && T - meta > 1.2 ? `${lugar}.º en llegar: los demás aún suben` : '',
    gesto() { if (!corro() || T < stun) return null; return { k: 'toca', dur: .45, x: innerWidth * .5, y: innerHeight * .72, dos: [innerWidth * .26, innerWidth * .74], lado: lado(m, C[yo].d) ? 1 : 0 }; },
    estado: () => ({ d: 'escalada', vivo: corro() && T >= stun, l: m && C[yo].d < META ? lado(m, C[yo].d) : 0 }),
    frame(dt, ahora) {
      T = ahora; if (corro() && (pend && T - envio > .28 || T - envio > 2)) manda();
      if (m && !m.fin && !meta) lugar = orden({ ...m, b: Object.fromEntries(m.j.map(i => [i, { d: C[i].d, m: C[i].m }])) }).indexOf(yo) + 1;
      for (const id of ids) { const c = C[id], u = c.u; if (fin) { u.frame(dt); continue; } if (m && !m.b[id]) continue; const d0 = c.y; c.y += (c.d * PASO - c.y) * Math.min(1, dt * (id === yo ? 16 : 5)); const res = Math.max(0, 1 - (T - c.mal) / .5); u.suelo = c.y - Math.sin(res * Math.PI) * .3; u.G.visible = !m || Math.abs(c.y - C[sigo].y) < 12; const l = c.d && m ? lado(m, Math.min(META, c.d) - 1) : 0; u.G.position.x = c.x + (c.d ? (l ? 1 : -1) * .1 : 0) + Math.sin(res * 30) * res * .1; u.G.rotation.z = Math.sin(res * 20) * res * .2; if (m && T >= m.T0) { if (c.m) { if (u.gesto !== 'gana') u.haz('gana'); u.G.rotation.y = 0; } else { u.gesto = 'trepa'; u.fuerza = l ? -1 : 1; } } u.frame(dt); }
      if (m) dibuja();
    },
    final(gan) { if (fin) return; fin = true; presas.count = 0; const O = m ? orden(m) : ids; O.forEach((id, i) => { const c = C[id], g = c.u.G; c.u.suelo = 0; g.visible = true; g.position.set(i ? (i % 2 ? -1 : 1) * (1.1 + (i >> 1) * .5) : 0, 0, 5 - (i ? .6 + (i >> 1) * .3 : 0)); g.rotation.set(0, 0, 0); c.u.haz(gan.includes(id) ? 'gana' : i < 3 ? 'saluda' : 'pierde'); }); },
  };
}
