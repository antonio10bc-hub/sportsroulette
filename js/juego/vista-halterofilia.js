// HALTEROFILIA en pantalla: cada toque sube la barra y empuja hacia arriba el lado que tocas. Hay que ir deprisa sin que se incline demasiado.
import * as THREE from 'three';
import { solid, muneco } from './voxel.js';
import { ARRIBA, barra, fila } from './comun.js';
import { kg, suma, TOQUES, MINIMO } from './deportes/halterofilia.js';
const TONOS = [0xffcf6e, 0x7cc56c, 0x4f9fe8, 0xf0503c, 0xb78af0, 0x2a2a3a], SUELO = .3, EMPUJE = .17;
export function vistaHalterofilia({ mundo, ids, yo, jug, A, pop, buzz, act, s, hecho }) {
  const G = new THREE.Group(), C = {}, vivas = s === 'pesas'; mundo.actores.add(G); let m = null, T = 0, envio = 0, brinco = 0, sig = 3.5; const sigo = ids.includes(yo) ? yo : ids[0];
  function discos(c, k) { if (c.dis) { c.bar.remove(c.dis); c.dis.geometry.dispose(); } const r = .42 + Math.min(.4, k * .05), L = []; for (const l of [-1, 1]) for (let i = 0; i <= Math.min(2, k / 2 | 0); i++) { const x = l * (1.05 + i * .19), q = r - i * .08, t = TONOS[(k + i) % 6]; L.push([.16, q * 2, q * 1.2, t, x, 0, 0], [.16, q * 1.2, q * 2, t, x, 0, 0]); if (vivas && !i) L.push([.04, .16, .12, 0xffffff, l * 1.05 + l * (.1 + Math.min(2, k / 2 | 0) * .19), .12, -.16], [.04, .16, .12, 0xffffff, l * 1.05 + l * (.1 + Math.min(2, k / 2 | 0) * .19), .12, .16], [.05, .08, .06, 0x2a1c12, l * 1.05 + l * (.12 + Math.min(2, k / 2 | 0) * .19), .12, -.16], [.05, .08, .06, 0x2a1c12, l * 1.05 + l * (.12 + Math.min(2, k / 2 | 0) * .19), .12, .16]); } c.dis = solid(L); c.r = r; c.bar.add(c.dis); }
  ids.forEach((id, i) => { const u = muneco(id, jug(id).color, jug(id)), bar = new THREE.Group(), x = fila(ids, i, 3.8); bar.add(solid([[2.7, .08, .08, 0xdfe6ee, 0, 0, 0]])); u.G.position.set(x, 0, 0); u.haz('pesa'); G.add(u.G, bar); C[id] = { u, x, bar, k: 0, h: 0, q: 0, c: 0, vh: 0, vq: 0, stun: 0, cae: -9, alto: -9, w: 0 }; discos(C[id], 0); });
  const corro = () => !!m && !!m.b[yo] && !m.fin && T >= m.T0 && T < m.lim, manda = () => { const c = C[yo]; envio = T; act({ k: c.k, h: c.h, q: c.q, c: c.c }); };
  function tira(id) { const c = C[id]; c.cae = T; c.h = c.q = c.w = 0; mundo.chispas(c.x, .5, 0, id === yo ? 20 : 8, 4, [0xffffff, 0xc98a4f], .14); if (id === sigo) A.pisa(); if (id === yo) { c.c++; c.stun = T + 1.1; A.bad(); mundo.golpe(.8); buzz([90, 40, 60]); pop('¡Se te cae!', `Otra vez ${kg(c.k)} kg`, ...ARRIBA()); manda(); } }
  function arriba(id) { const c = C[id], kilos = kg(c.k); c.k++; c.h = c.q = c.w = 0; c.alto = T; mundo.chispas(c.x, 2.6, 0, id === yo ? 30 : 9, 5, [0xffcf6e, 0xffffff, parseInt(jug(id).color.slice(1), 16)], .15, true); if (id === yo) { c.stun = T + .75; A.great(); mundo.animo = 1; mundo.golpe(.3); buzz([30, 20, 60]); pop('¡Arriba!', `+${kilos} kg`, ...ARRIBA()); manda(); } }
  return {
    G, C,
    state(x) { m = x; for (const id of ids) { const b = m.b[id], c = C[id]; if (!b) continue; if (id === yo) { if (b.k > c.k) { c.k = b.k; c.h = 0; discos(c, c.k); } if (T < m.T0 + .5) c.stun = 0; } else { if (b.k > c.k) { c.k = b.k - 1; arriba(id); } else if (b.c > c.c) { tira(id); } c.c = b.c; c.h = b.h; c.q = b.q; } } },
    puntos: id => `${suma(id === yo ? C[yo].k : m?.b[id]?.k || 0)}`, turno: () => -1,
    toque(k, x) { if (k !== 'baja' || !corro() || T < C[yo].stun) return; const c = C[yo], l = x < innerWidth / 2 ? -1 : 1; c.h += 1 / TOQUES(c.k); c.w += l * .55; c.q += l * EMPUJE * .45; A.paso(c.h); hecho(''); mundo.chispas(c.x + l * 1.1, .4 + c.h * 2, .4, 2, 1.6, 0xffffff, .08); if (c.h >= 1 && T > c.alto + MINIMO) arriba(yo); },
    camara(f) { const c = C[sigo], alto = innerHeight > innerWidth; if (f === 'cara') return [Math.sin(T * .6) * 2, 2.4, 7, 0, 1.3, 0, 3]; return [c.x, alto ? 2.5 : 2.2, alto ? 8.4 : 6.8, c.x, alto ? 1.4 : 1.5, 0, 4]; },
    guia() { if (!m || !m.b[yo] || m.fin) return ['', '']; const c = C[yo]; if (T < c.stun) return ['', '']; if (Math.abs(c.q) > .5) return [c.q > 0 ? '¡Toca a la izquierda!' : '¡Toca a la derecha!', '']; return c.k < 2 ? ['Toca rápido para levantar', 'Cada toque sube el lado que tocas'] : ['', '']; },
    hud: () => m && !m.fin && m.b[yo] ? `<div class="sr-quedan medio"><b>${kg(C[yo].k)}</b> kg</div>${barra(Math.min(1, C[yo].h))}<div class="sr-nivel ${Math.abs(C[yo].q) > .5 ? 'mal' : ''}"><i style="left:${50 + Math.round(C[yo].q * 46)}%"></i></div>` : '',
    fuera: () => '',
    gesto() { if (!corro() || T < C[yo].stun) return null; const l = Math.abs(C[yo].q) > .3 ? -Math.sign(C[yo].q) : Math.floor(T * 1.6) % 2 ? 1 : -1; return { k: 'toca', dur: .5, x: innerWidth * .5, y: innerHeight * .72, dos: [innerWidth * .26, innerWidth * .74], lado: Math.abs(C[yo].q) > .3 ? (l + 1) / 2 : undefined }; },
    estado: () => ({ d: 'halterofilia', vivo: corro() && T >= C[yo].stun, q: C[yo].q }),
    frame(dt, ahora) {
      T = ahora; mundo.animo += (.15 - mundo.animo) * Math.min(1, dt * .6); const me = C[yo];
      if (corro() && T >= me.stun) { const t = T - m.T0; me.w += (me.q * 1.5 + Math.sin(t * 1.9 + 1) * .55 + Math.sin(t * 3.7) * .35) * dt * (1 + me.k * .07); me.w *= Math.max(0, 1 - dt * 2.2); me.q += me.w * dt; me.h = Math.max(0, me.h - dt * .09); if (vivas && t > sig) { sig = t + 2 + Math.random() * 1.6; const l = Math.random() < .5 ? -1 : 1; me.q += l * .3; me.w += l * .3; brinco = 1; A.bote(); buzz(20); } if (Math.abs(me.q) > 1) tira(yo); else if (T - envio > .3) manda(); }
      brinco = Math.max(0, brinco - dt * 3);
      for (const id of ids) {
        const c = C[id]; if (m && !m.j.includes(id)) { c.u.G.visible = c.bar.visible = false; continue; } const alza = T - c.alto < .7, h = alza ? 1 : c.h; if (!alza && c.alto > 0 && c.pinta !== c.k) { c.pinta = c.k; discos(c, c.k); c.vh = 0; } c.vh += (h - c.vh) * Math.min(1, dt * 14); c.vq += ((alza ? 0 : c.q) - c.vq) * Math.min(1, dt * 14);
        const cae = T - c.cae < .9 && !alza, y = SUELO + c.r * .8 + c.vh * 1.75; c.bar.position.set(c.x, y + brinco * Math.abs(Math.sin(brinco * 9)) * .2, .42 - c.vh * .3); c.bar.rotation.z = c.vq * .5; if (cae) c.bar.rotation.z = 0;
        if (!m?.fin) { c.u.suelo = SUELO; c.u.gesto = cae ? 'pierde' : 'pesa'; c.u.fuerza = Math.max(0, c.vh); c.u.G.rotation.z = c.vq * .12; } c.u.frame(dt);
      }
    },
    final(gan) { for (const id of ids) { const c = C[id]; c.h = c.q = 0; c.u.G.rotation.z = 0; c.u.G.position.z = .9; c.u.suelo = SUELO; c.u.haz(gan.includes(id) ? 'gana' : 'pierde'); } mundo.animo = 1; },
  };
}
