// TORO MECÁNICO en pantalla: el toro se inclina y tú deslizas al lado contrario antes de que dé la sacudida. Tú delante y todos detrás.
import * as THREE from 'three';
import { solid, boxGeo, muneco } from './voxel.js';
import { ARRIBA, vida } from './comun.js';
import { inclina, aguanta, aviso, amaga, vuelve, AMAGO, TARDE } from './deportes/toro.js';
const ALTO = 1.02;
export function vistaToro({ mundo, ids, yo, jug, A, pop, buzz, act, s }) {
  const G = new THREE.Group(), C = {}, fur = s === 'furioso', PIEL = fur ? 0xd8402c : 0x9a5a34, OSC = fur ? 0xa82a1c : 0x7a4526; mundo.actores.add(G); let m = null, T = 0, S = [], caido = false, son = -1, vivos = ids.length, ini = 0, D = null; const sigo = ids.includes(yo) ? yo : ids[0];
  const geo = boxGeo([[.95, .75, 1.7, PIEL, 0, 1, 0], [1, .2, .9, 0xffcf6e, 0, 1.33, 0], [.8, .66, .6, PIEL, 0, 1.25, 1.05], [.56, .36, .3, 0xffc9a8, 0, 1.1, 1.42], [.1, .1, .05, 0x2a1c12, -.14, 1.12, 1.58], [.1, .1, .05, 0x2a1c12, .14, 1.12, 1.58], [.14, .16, .05, 0xffffff, -.22, 1.42, 1.36], [.14, .16, .05, 0xffffff, .22, 1.42, 1.36], [.07, .1, .06, 0x2a1c12, -.2, 1.4, 1.37], [.07, .1, .06, 0x2a1c12, .2, 1.4, 1.37], [.4, .16, .16, 0xfff6e4, -.55, 1.6, 1.05], [.4, .16, .16, 0xfff6e4, .55, 1.6, 1.05], [.14, .3, .14, 0xfff6e4, -.72, 1.78, 1.05], [.14, .3, .14, 0xfff6e4, .72, 1.78, 1.05], [.1, .5, .1, OSC, 0, 1.2, -.92]]), pie = boxGeo([[.4, .6, .4, 0x3a4256, 0, .3, 0], [1.3, .16, 1.3, 0x4f9fe8, 0, .08, 0], [1.1, .08, 1.1, 0xffcf6e, 0, .2, 0]]);
  const orden = [...ids].sort((a, b) => (b === yo) - (a === yo)), paso = Math.min(2.7, 12 / Math.ceil((orden.length - 1) / 2));
  orden.forEach((id, i) => { const u = muneco(id, jug(id).color, jug(id)), t = new THREE.Group(), f = Math.ceil(i / 2), x = i ? (i % 2 ? -1.75 : 1.75) : 0, z = 3.2 - f * paso, p = solid(pie); t.add(solid(geo)); t.position.set(x, 0, z); p.position.set(x, 0, z); u.G.position.set(x, 0, z); u.haz('monta'); G.add(t, p, u.G); C[id] = { u, t, x, z, i, k: -1, v: 1, imm: 0, sale: -9, bal: 0, px: x, pz: z, lado: 1 }; });
  const chispa = (c, id, q) => mundo.chispas(c.x, 1.4, c.z, q, 4, [parseInt(jug(id).color.slice(1), 16), 0xf0c27a], .15);
  function tira(id, k, vuelta) { const c = C[id]; if (vuelta) { if (!c.v || c.k >= 0) return; c.v = 0; c.imm = vuelve(m, k); } else { if (c.k >= 0) return; c.k = k; } c.lado = m.la[k]; if (T - m.tk[k] > 3) { c.sale = T - 9; return; } c.sale = T; c.u.haz('cae'); chispa(c, id, id === yo ? 24 : 9); A.choca(id === yo); if (id !== yo) return; mundo.golpe(.7); buzz([80, 40, 80]); if (vuelta) pop('¡Al suelo!', 'Te queda la segunda vida', ...ARRIBA()); else { caido = true; pop('¡Eliminado!', '', ...ARRIBA()); } }
  const libreDe = id => !!m && !C[id].v && C[id].k < 0 && T < (m.tk[C[id].imm] ?? 1e9) - aviso(C[id].imm) - .1;
  const cual = () => m ? m.tk.findIndex(t => t + TARDE > T) : -1, abre = k => k >= 0 && T >= m.tk[k] - aviso(k);
  function responde(l) { const k = cual(); if (!abre(k) || k < C[yo].imm) return; const y = S.find(q => q[0] === k); if (y) { if (y[1] === l) return; y[1] = l; } else { S.push([k, l]); if (S.length > 4) S.shift(); } C[yo].bal = l; A.salto(); buzz(10); act({ k, s: l, te: T }); }
  return {
    G, C,
    state(x) { m = x; if (!ini) { ini = 1; if (m.b[yo]) S = m.b[yo].s.map(q => [...q]); } vivos = m.j.filter(id => m.b[id].k < 0).length; for (const id of ids) { const b = m.b[id], c = C[id]; if (!b) { c.u.G.visible = false; continue; } if (id === yo && caido && b.k < 0 && T - c.sale > 2.5) { caido = false; c.k = -1; c.v = b.v; c.imm = b.i; } if (!b.v && c.v) tira(id, b.vk, true); if (b.k >= 0 && c.k < 0) tira(id, b.k); } },
    puntos: () => '', turno: () => -1,
    toque(k, x) { if (!m || caido || m.fin || !m.b[yo]) return; if (k === 'baja') D = x; else if (k === 'mueve' && D !== null) { if (Math.abs(x - D) > 30) { responde(Math.sign(x - D)); D = x; } } else D = null; },
    camara(f) { if (f === 'cara') return [Math.sin(T * .5) * 2 - 3.6, 3.4, 10.5, 0, 1.4, -1.5, 2.4]; const c = C[sigo]; if (caido && T - C[yo].sale > 1.4) return [4.6, 6.6, 11.5, 0, 1, -1, 2]; return innerHeight > innerWidth ? [0, 4.1, 11.6, 0, 1.7, c.z - 2.4, 3] : [0, 3.7, 9.6, 0, 1.5, c.z - 2, 3]; },
    guia() { if (!m || !m.b[yo] || m.fin || caido) return ['', '']; if (libreDe(yo)) return ['¡Segunda vida!', 'Al dejar de parpadear, sigue']; return m.k < 3 ? ['Desliza al lado contrario', fur ? 'Cuidado: a veces amaga' : 'Antes de que dé la sacudida'] : m.k === 8 ? ['¡Más deprisa!', ''] : ['', '']; },
    hud: () => m && !m.fin ? `<div class="sr-quedan"><b>${vivos}</b> en pie</div><div class="sr-quedan der"><b>${Math.max(0, son + 1)}</b> ${son === 0 ? 'sacudida' : 'sacudidas'}</div>${m.b[yo] && !caido ? vida(C[yo].v) : ''}` : '',
    fuera: () => caido && T - C[yo].sale > 1.3 ? 'Te ha tirado: a ver quién aguanta' : '',
    gesto() { if (!m || caido || m.fin || !m.b[yo] || D !== null) return null; const k = cual(); if (!abre(k) || k < C[yo].imm || aguanta(m, S, k) || amaga(m, k) && T < m.tk[k] - aviso(k) * (1 - AMAGO)) return null; const l = -m.la[k]; return { k: 'desliza', p: .1 + (T - m.tk[k] + aviso(k)) / aviso(k) * .8, x: innerWidth / 2 - l * innerWidth * .15, y: innerHeight * .74, dx: l * innerWidth * .32, dy: 0 }; },
    estado: () => { const k = cual(); return { d: 'toro', vivo: !!m && !caido && !m.fin, k: abre(k) && !S.some(q => q[0] === k) ? k : -1, l: k >= 0 ? -m.la[k] : 0, falta: k >= 0 ? m.tk[k] - T : 9 }; },
    frame(dt, ahora) {
      T = ahora; mundo.animo += (.2 - mundo.animo) * Math.min(1, dt * .5); const fin = !m || m.fin, { i } = m && !fin ? inclina(m, T) : { i: Math.sin(performance.now() / 700) * .12 };
      if (m && !fin) { const k = m.tk.findLastIndex(t => t <= T); if (k > son) { if (T - m.tk[k] < .5) { A.pisa(); if (!caido) mundo.golpe(.16); } son = k; } if (m.b[yo] && !caido) for (let q = Math.max(0, k - 1); q <= k; q++) if (q >= C[yo].imm && q > (C[yo].visto ?? -1) && T > m.tk[q] + TARDE + .03) { C[yo].visto = q; if (T < m.tk[q] + .7 && !aguanta(m, S, q)) tira(yo, q, !!C[yo].v); } }
      const bota = m && !fin ? Math.abs(Math.sin(T * 5)) * .1 + Math.abs(i) * .12 : 0, muge = fur && !fin && Math.random() < dt * 5;
      for (const id of ids) {
        const c = C[id], u = c.u; if (m && !m.b[id]) { c.t.visible = false; continue; } c.t.rotation.set(Math.sin(T * 5) * (fin ? 0 : .08), Math.sin(T * 1.3) * (fin ? .1 : .16), -i * .62); c.t.position.set(c.x + i * .28, bota, c.z); if (muge) mundo.chispas(c.x + (Math.random() < .5 ? .3 : -.3), 1.3 + bota, c.z + 1.7, 1, 1.2, 0xffffff, .12);
        const cae = T - c.sale; if (c.k < 0 && cae > 1.15 || c.sale < 0 && c.k < 0) { if (fin && m) { u.frame(dt); continue; } if (u.gesto !== 'monta') u.haz('monta'); if (id !== yo && m) { const k = cual(); c.bal = k >= 0 && T > m.tk[k] - .3 && !m.b[id].s.some(q => q[0] === k && q[1] === m.la[k]) ? -m.la[k] : 0; } else if (id === yo && m) { const k = cual(); c.bal = S.find(q => q[0] === k)?.[1] || 0; } c.eq = (c.eq || 0) + (c.bal - (c.eq || 0)) * Math.min(1, dt * 14);
          u.suelo = ALTO + bota; u.G.position.set(c.x + i * .75, 0, c.z - .1); u.G.rotation.set(0, c.t.rotation.y, -i * .55 - c.eq * .4); u.G.visible = !m || !libreDe(id) || Math.floor(T * 9) % 2 === 0; }
        else if (!m?.fin) { u.G.visible = true; const q = Math.min(1, cae / .55), X = c.x + c.lado * 1.5 * q; u.G.rotation.set(0, 0, 0); u.suelo = Math.max(0, ALTO * (1 - q) + Math.sin(q * Math.PI) * 1.1); if (c.k >= 0 && cae > 1.2) { const p = Math.min(1, (cae - 1.2) / .8), l = c.x < 0 || !c.x && c.lado < 0 ? -1 : 1, fx = l * 4.7, fz = c.z - .4; u.G.position.set(X + (fx - X) * p, 0, c.z + .5 + (fz - c.z - .5) * p); u.corre = p < 1 ? 1 : 0; if (u.gesto === 'cae') u.gesto = ''; u.G.rotation.y = p < 1 ? l * Math.PI / 2 : -l * Math.PI / 2; } else u.G.position.set(X, 0, c.z + .5 * q); }
        u.frame(dt);
      }
    },
    final(gan) { for (const id of ids) { const c = C[id], u = c.u; u.corre = 0; u.G.visible = !m || !!m.b[id]; if (gan.includes(id)) { u.suelo = 0; u.G.rotation.set(0, 0, 0); u.G.position.set(c.x + (c.x <= 0 && ids.length > 1 ? -1 : 1) * (c.x ? .9 : 0), 0, c.z + 2.1); u.haz('gana'); } else if (c.k < 0) { u.suelo = 0; u.G.rotation.set(0, 0, 0); u.G.position.set(c.x + 1, 0, c.z + 1.4); u.haz('pierde'); } else if (u.gesto !== 'cae') u.gesto = ''; } mundo.animo = 1; },
  };
}
