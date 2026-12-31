// BÉISBOL en pantalla: un cuadro se cierra sobre la base y tocas justo cuando llega la bola. Todos reciben los mismos lanzamientos a la vez.
import * as THREE from 'three';
import { solid, bola, sombra, muneco, boxGeo } from './voxel.js';
import { ARRIBA, fila, libre } from './comun.js';
import { cual, carreras, ANTES, VENT } from './deportes/beisbol.js';
const ZM = -7.4, ZP = 5.6, YP = 1.05, pelota = () => bola(.2, .08, (i, j, k) => Math.abs(i) === 1 && Math.abs(k) > 1 ? 0xf0503c : 0xffffff);
export function vistaBeisbol({ mundo, ids, yo, jug, A, pop, buzz, act, s }) {
  const G = new THREE.Group(), C = {}, geo = pelota(), fan = s === 'fantasma'; mundo.actores.add(G); let m = null, T = 0, son = -1, dado = -1; const sigo = ids.includes(yo) ? yo : ids[0];
  const maq = new THREE.Group(), bocas = ids.map((_, i) => { const b = solid([[.62, .62, 1.2, 0x3a4256, 0, 0, .2], [.74, .74, .22, 0xffcf6e, 0, 0, .8], [.4, .4, .1, 0x1c1c28, 0, 0, .92]]); b.position.set(fila(ids, i, 1.3), 1.7, 0); maq.add(b); return b; }); maq.add(solid([[ids.length * 1.3 + .5, 1.1, 1.2, 0xf0503c, 0, .75, -.1], [ids.length * 1.3 + .7, .2, 1.4, 0xffffff, 0, .2, -.1], [.5, .5, .3, 0x2a1c12, -.8, .3, .6], [.5, .5, .3, 0x2a1c12, .8, .3, .6]])); maq.position.z = ZM; G.add(maq);
  const aro = libre(boxGeo([[1, .07, .03, 0xffffff, 0, .5, 0], [1, .07, .03, 0xffffff, 0, -.5, 0], [.07, 1, .03, 0xffffff, .5, 0, 0], [.07, 1, .03, 0xffffff, -.5, 0, 0]])); G.add(aro);
  const tenue = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .22, depthWrite: false }); aro.material.transparent = true;   // bola fantasma: a medio camino casi no se ve, pero se ve
  ids.forEach((id, i) => { const u = muneco(id, jug(id).color, jug(id)).bate(), x = fila(ids, i, 3.6), b = solid(geo), sb = sombra(.18); u.G.position.set(x - .95, 0, ZP + .1); u.G.rotation.y = Math.PI * .62; u.haz('bate'); G.add(u.G, b, sb, Object.assign(solid([[.8, .05, .6, 0xffffff, 0, .03, 0]]), {})); G.children.at(-1).position.set(x, 0, ZP); b.visible = sb.visible = false; const solida = b.material; C[id] = { solida, u, x, b, sb, k: -1, pts: 0, h: null }; });
  // el golpe: cuanto más justo, más lejos. Pronto se va a la izquierda; tarde, a la derecha
  function pega(id, k, e, r, t0) { const c = C[id]; c.k = k; c.h = { k, e, r, t0 }; if (!m.oro) c.pts += r; if (T - t0 > 2) return; c.u.haz('batea'); const mia = id === yo; if (id === sigo) r ? A.raqueta(r === 4 ? 1 : 2, true) : A.aire(); if (r) mundo.chispas(c.x, YP, ZP, r === 4 ? 26 : 9, r === 4 ? 5 : 3, [0xffffff, 0xffcf6e], .13); if (!mia) return;
    if (m.oro) pop(`A ${Math.round(Math.abs(e) * 1000)} ms`, 'del golpe perfecto', ...ARRIBA()); else if (r === 4) { A.pleno(); mundo.golpe(.8); mundo.destello(.3); mundo.animo = 1; pop('¡Jonrón!', '+4', ...ARRIBA()); buzz([40, 30, 120]); } else if (r) { A.good(); pop(r === 2 ? '¡Buen golpe!' : '¡Le das!', `+${r}`, ...ARRIBA()); buzz(25); } else { pop(e < 0 ? 'Muy pronto' : 'Muy tarde', '', ...ARRIBA()); } }
  const listo = () => { if (!m || m.fin || !m.b[yo] || m.b[yo].o === -2) return -1; const k = cual(m, T); return k >= 0 && k > dado && Math.abs(T - m.L[k][0]) <= ANTES ? k : -1; };
  return {
    G, C,
    state(x) { m = x; for (const id of ids) { const b = m.b[id], c = C[id]; if (!b) continue; if (b.k > c.k) pega(id, b.k, b.e, b.r, m.L[b.k][0] + b.e); if (T > (m.L[b.k]?.[0] || 0) + 1.5) c.pts = b.pts; } if (dado < 0 && m.b[yo]) dado = m.b[yo].k; },
    puntos: id => C[id]?.pts || 0, turno: () => -1,
    toque(k) { if (k !== 'baja' || !m || m.fin) return; const q = listo(); if (q < 0) { if (C[yo].u.gesto === 'bate') { C[yo].u.haz('batea'); A.aire(); } return; } dado = q; const e = T - m.L[q][0]; pega(yo, q, e, carreras(e), T); act({ k: q, te: T }); },
    camara(f) { const c = C[sigo], alto = innerHeight > innerWidth; if (f === 'cara') return [c.x + 1.6, 2, ZP - 4.6, c.x - .4, 1.1, ZP, 3]; const h = c.h; if (h?.r === 4 && T - h.t0 > .25 && T - h.t0 < 1.7) return [c.x + .6, 3.2, ZP + 5.4, c.x, 5.5, -9, 2.6]; return [c.x + .1, alto ? 3.2 : 2.8, ZP + (alto ? 6.8 : 5.2), c.x - .25, alto ? 1.5 : 1.5, -3, 4]; },
    guia() { const b = m?.b[yo]; if (!b || m.fin) return ['', '']; if (m.oro) return b.o === -2 ? ['Bola de oro', 'Se la juegan los empatados'] : ['¡Bola de oro!', 'Gana quien le dé más justo']; return son < 2 ? ['Toca al llegar la bola', fan ? 'A medio camino casi no se ve' : 'Cuanto más justo, más lejos'] : ['', '']; },
    hud: () => m && !m.fin && !m.oro ? `<div class="sr-quedan medio"><b>${Math.max(0, m.L.length - son - 1)}</b> bolas</div>` : '',
    fuera: () => m?.oro && m.b[yo]?.o === -2 ? 'Bola de oro: se la juegan los empatados' : '',
    gesto() { if (!m || m.fin || !m.b[yo] || m.b[yo].o === -2) return null; const k = cual(m, T); return k >= 0 && k > dado ? { k: 'toca', p: .42 - (m.L[k][0] - T) * .7, x: innerWidth * .5, y: innerHeight * .74 } : null; },
    estado: () => { const k = m ? cual(m, T) : -1; return { d: 'beisbol', k, falta: k >= 0 && k > dado ? m.L[k][0] - T : 9 }; },
    frame(dt, ahora) {
      T = ahora; mundo.animo += (.15 - mundo.animo) * Math.min(1, dt * .6); const k = m && !m.fin ? cual(m, T) : -1, [ti, du] = k >= 0 ? m.L[k] : [1e9, 1], u = 1 - (ti - T) / du;
      if (k >= 0 && u >= 0 && k > son) { son = k; A.lanzaBola(); mundo.chispas(0, 1.7, ZM + 1, 6, 2, 0xffffff, .12); }
      const carga = Math.max(0, Math.min(1, 1 + u * du * 1.6)); bocas.forEach((b, i) => { b.position.z = u < 0 ? -carga * .35 : u < .3 ? .25 * (1 - u / .3) : 0; b.rotation.y = Math.atan2(C[ids[i]].x - b.position.x, ZP - ZM); });
      const ve = u >= 0 && u < 1.02 && k > dado && m.b[yo] && m.b[yo].o !== -2; aro.visible = !!ve; aro.material.opacity = fan && u > .42 ? .3 : 1; if (ve) { const e = .5 + Math.max(0, 1 - u) * 2.2; aro.scale.set(e, e, 1); aro.position.set(C[yo].x, YP, ZP); aro.material.color.setHex(Math.abs(T - ti) < VENT[1][0] ? 0x6dff6a : 0xffffff); }
      ids.forEach((id, i) => {
        const c = C[id]; if (m && !m.j.includes(id)) { c.u.G.visible = c.b.visible = c.sb.visible = false; return; } if (c.u.gesto === '' && !m?.fin) c.u.haz('bate'); c.u.frame(dt); const h = c.h, x0 = bocas[i].position.x, juega = !m || m.b[id]?.o !== -2; let x, y, z, on = false, casi = false;
        if (h && h.r && T - h.t0 < 1.8 && T >= h.t0) { const q = T - h.t0, l = Math.max(-1, Math.min(1, h.e / .17)); on = true; x = c.x + l * (h.r === 4 ? 6 : 9) * q; z = ZP - (h.r === 4 ? 15 : h.r === 2 ? 11 : 8) * q; y = h.r === 4 ? YP + 11 * q - 4.4 * q * q : Math.max(.2, YP + (h.r === 2 ? 5 : 1.5) * q - 6 * q * q); if (Math.random() < dt * 40) mundo.chispas(x, y, z, 1, .3, h.r === 4 ? 0xffcf6e : 0xffffff, .13); }
        else if (k >= 0 && u >= 0 && juega && !(h && h.k === k && h.r)) { on = true; casi = fan && u > .42 && u < 1.05; x = x0 + (c.x - x0) * u; z = ZM + 1 + (ZP - ZM - 1) * u; y = 1.7 + (YP - 1.7) * u + .9 * u * (1 - u) * du; if (z > ZP + 5) on = false; }
        c.b.visible = c.sb.visible = on; if (on) { c.b.material = casi ? tenue : c.solida; c.b.castShadow = !casi; if (casi) c.sb.visible = false; c.b.position.set(x, y, z); c.b.rotation.x -= dt * 16; c.sb.position.set(x, .06, z); }
      });
    },
    final(gan) { aro.visible = false; for (const id of ids) { const c = C[id]; c.b.visible = c.sb.visible = false; c.u.G.rotation.y = 0; c.u.haz(gan.includes(id) ? 'gana' : 'pierde'); } mundo.animo = 1; },
  };
}
