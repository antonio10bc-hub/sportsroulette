// BALONCESTO en pantalla: deslizas hacia el aro. Hacia dónde deslizas es la dirección; cuánto deslizas, la fuerza (la barra dice cuándo soltar).
import * as THREE from 'three';
import { solid, bolaBasket, sombra, muneco } from './voxel.js';
import { ARRIBA, barra, fila } from './comun.js';
import { aro, tiro, vale, VUELO, PAUSA, DOBLE, TABLA, ANCHO } from './deportes/baloncesto.js';
const ZA = -2, ZP = 5.8, AL = 4, BUENA = .24, SUBE = 410;
export function vistaBaloncesto({ mundo, ids, yo, jug, A, pop, buzz, act }) {
  const G = new THREE.Group(), n = ids.length, C = {}, geo = bolaBasket(); mundo.actores.add(G); let m = null, sigo = ids.includes(yo) ? yo : ids[0], T = 0, D = null, k = 0, red = 0, racha = 0, avisa = 0, golpeT = 0;
  const canasta = new THREE.Group(), RL = []; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; RL.push([.24, .09, .1, 0xf0503c, Math.sin(a) * .46, 0, Math.cos(a) * .46, a]); } const malla = [], mallaG = new THREE.Group(); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { const a = i * Math.PI / 4 + j * .39, r = .42 - j * .07; malla.push([.05, .24, .05, 0xffffff, Math.sin(a) * r, -.16 - j * .22, Math.cos(a) * r]); } mallaG.add(solid(malla)); mallaG.position.y = AL;
  const anillo = solid(RL); anillo.position.y = AL; canasta.add(anillo, mallaG, solid([[2.5, 1.7, .12, 0xffffff, 0, AL + .75, -.72], [2.62, .1, .16, 0x2a1c12, 0, AL + 1.62, -.72], [2.62, .1, .16, 0x2a1c12, 0, AL - .1, -.72], [.1, 1.7, .16, 0x2a1c12, -1.27, AL + .75, -.72], [.1, 1.7, .16, 0x2a1c12, 1.27, AL + .75, -.72], [.9, .08, .14, 0xf0503c, 0, AL + 1.05, -.7], [.9, .08, .14, 0xf0503c, 0, AL + .42, -.7], [.08, .7, .14, 0xf0503c, -.42, AL + .73, -.7], [.08, .7, .14, 0xf0503c, .42, AL + .73, -.7], [.3, .12, .3, 0x2a1c12, 0, AL, -.55], [.3, AL + .8, .3, 0x3a3f8f, 0, (AL + .8) / 2, -1.1], [1.6, .3, 1.2, 0xffcf6e, 0, .15, -1.2]])); canasta.position.z = ZA; G.add(canasta);
  ids.forEach((id, i) => { const u = muneco(id, jug(id).color), x = fila(ids, i, 2.5); u.G.position.set(x, 0, ZP); u.G.rotation.y = Math.PI; u.haz('coge'); const mano = solid(geo), sb = sombra(.3); G.add(u.G, mano, sb); sb.visible = false; C[id] = { u, x, n: 0, pts: 0, B: [], mano, sb, listo: 0 }; });
  function lanza(id, t, t0, r) { const c = C[id], q = solid(geo), e = tiro(m, t, t0), h = aro(m, t0 + VUELO); G.add(q); const z0 = ZP - .6, z = ZA - e.z, k = e.z > TABLA && Math.abs(e.x) < ANCHO ? (ZA - TABLA - z0) / (z - z0) : 1; c.B.push({ q, t0, x: h + e.x, z, k, h, r: r ?? e.r, p: vale(m, r ?? e.r, t0), ya: false, o: m.oro }); c.listo = t0 + PAUSA; c.u.haz('tiro'); if (id === sigo) A.aire(); return e.r; }
  function llega(id, b) {
    b.ya = true; const c = C[id], mia = id === yo; if (T - b.t0 > 2.5) { if (!b.o) c.pts += b.p; return; } if (b.k < 1) { golpeT = 1; mundo.chispas(b.bx, b.by, ZA - TABLA, 7, 2.4, 0xffffff, .1); if (id === sigo) A.tablero(); } if (b.r === -1) { if (mia) { racha = 0; pop('¡Al tablero!', 'Un poco menos fuerte', ...ARRIBA()); } return; } if (b.r === 0) { if (mia) { racha = 0; pop(b.z > ZA + .3 ? 'Corto' : 'Fuera', '', ...ARRIBA()); } return; } if (b.r < 4 && id === sigo) A.hierro();
    if (b.r === 1) { if (mia) { racha = 0; pop('¡Uy!', b.z > ZA + .3 ? 'Un pelín corto' : 'Al hierro', ...ARRIBA()); } return; } if (!b.o) c.pts += b.p; red = 1; mundo.animo = .8; if (id === sigo) A.canasta(b.r === 4, mia ? racha : 0);
    const col = parseInt(jug(id).color.slice(1), 16); mundo.chispas(b.h, AL - .3, ZA, b.r === 4 ? 22 : 10, b.r === 4 ? 4.5 : 3, [col, 0xffffff, 0xffcf6e], .13); if (mia) { racha++; pop(b.o ? '¡Dentro!' : b.r === 4 ? '¡Limpia!' : racha > 2 ? `¡${racha} seguidas!` : '¡Dentro!', b.o ? '' : `+${b.p}`, ...ARRIBA()); buzz(b.r === 4 ? 40 : 20); if (b.r === 4) mundo.golpe(.3); }
  }
  const puedo = () => { const b = m?.b[yo]; return !!b && !m.fin && b.o !== -2 && T >= C[yo].listo && T >= b.listo - PAUSA && T >= m.T0 && T < m.lim && !(m.oro && C[yo].B.some(q => q.r > 1 && q.o)); };
  function suelta(x, y) {
    if (!D) return; const dx = x - D[0], dy = D[1] - y; D = null; k = 0; if (dy < innerHeight * .06 || !puedo()) return; const c = C[yo], b = mundo.pantalla(c.x, 2.1, ZP - .6), p0 = mundo.pantalla(0, AL, ZA), p1 = mundo.pantalla(1, AL, ZA), sx = b[0] + dx / dy * (b[1] - p0[1]), t = { x: Math.max(-160, Math.min(160, Math.round((sx - p0[0]) / (p1[0] - p0[0]) / .025))), v: Math.max(0, Math.min(100, Math.round(50 + (dy / innerHeight - BUENA) * SUBE))) };
    c.n++; const r = lanza(yo, t, T); act({ ...t, te: T, r }); buzz(10);
  }
  return {
    G, C,
    state(x) { m = x; for (const id of ids) { const b = m.b[id], c = C[id]; if (!b) continue; if (b.n > c.n) { c.n = b.n; if (b.t && T - b.t.T < 2.5) lanza(id, b.t, b.t.T, b.t.r); } if (!m.oro && T > c.listo + 1.2) { c.n = b.n; c.pts = b.pts; } } },
    puntos: id => C[id]?.pts || 0, turno: () => -1,
    toque(q, x, y) { if (q === 'baja') D = [x, y]; else if (!D) return; else if (q === 'mueve') k = Math.max(0, Math.min(1, (D[1] - y) / innerHeight / .4)); else suelta(x, y); },
    camara(f) { const c = C[sigo]; if (f === 'cara') { const q = C[ids[(ids.indexOf(sigo) + 1) % n]].x; return [q - 1.7, 2.1, ZP - 5, q, 1.15, ZP, 3]; } return [c.x * 1.15, 4.1, ZP + 5.8, c.x * .2, 2.9, ZA, 4]; },
    guia() { const b = m?.b[yo]; if (!b) return ['', '']; if (m.oro) return b.o === -2 ? ['Canasta de oro', 'Se la juegan los empatados'] : ['¡Canasta de oro!', 'Gana la primera que entre']; if (T > m.lim) return ['', '']; if (T > m.lim - DOBLE) return ['¡Valen doble!', '']; return b.n < 3 ? ['Desliza hacia el aro', 'Suelta con la barra en lo verde'] : ['', '']; },
    hud: () => m && ids.includes(yo) && m.b[yo]?.o !== -2 && !m.fin && T < m.lim ? barra(k, true) : '',
    fuera: () => m?.oro && m.b[yo]?.o === -2 ? 'Canasta de oro: se la juegan los empatados' : '',
    gesto() { if (!puedo() || D) return null; const b = mundo.pantalla(C[yo].x, 2.1, ZP - .6), a = mundo.pantalla(aro(m, T + VUELO), AL, ZA), l = innerHeight * BUENA; return { k: 'desliza', x: b[0], y: b[1], dx: l * (a[0] - b[0]) / Math.max(60, b[1] - a[1]), dy: -l }; },
    estado: () => ({ d: 'baloncesto', listo: puedo(), bola: mundo.pantalla(C[yo].x, 2.1, ZP - .6), aro: mundo.pantalla(m ? aro(m, T + VUELO + .15) : 0, AL, ZA), largo: BUENA }),
    frame(dt, ahora) {
      T = ahora; mundo.animo += (.15 - mundo.animo) * Math.min(1, dt * .8); canasta.position.x = m ? aro(m, T) : 0; red = Math.max(0, red - dt * 2.6); golpeT = Math.max(0, golpeT - dt * 3); canasta.rotation.x = -Math.sin(golpeT * 16) * golpeT * .025; mallaG.scale.set(1 - Math.sin(red * 9) * red * .3, 1 + red * .35, 1 - Math.sin(red * 9) * red * .3); if (m && T > m.lim - DOBLE && !avisa && !m.oro) { avisa = 1; mundo.destello(.3); A.turn(); }
      const doble = m && !m.oro && T > m.lim - DOBLE && T < m.lim;
      for (const id of ids) { const c = C[id], g = c.u; if (!g.gesto && T > c.listo - .3) g.haz('coge'); g.frame(dt); c.mano.visible = g.gesto === 'coge' && !(m?.oro && m.b[id]?.o === -2) && !m?.fin; const bota = Math.abs(Math.sin(T * 5 + c.x)) * .06; c.mano.position.set(c.x, 2.25 + bota * .5 + (id === yo ? k * .25 : 0), ZP - .4);
        for (let i = c.B.length; i--;) { const b = c.B[i], t = T - b.t0, u = t / VUELO, s = t - VUELO * b.k; if (u >= b.k && !b.ya) { b.bx = c.x + (b.x - c.x) * b.k; b.by = 2.1 + (AL - 2.1) * b.k + 9.2 * b.k * (1 - b.k); llega(id, b); } let x, y, z; if (u < b.k) { const w = Math.max(0, u); x = c.x + (b.x - c.x) * w; y = 2.1 + (AL - 2.1) * w + 9.2 * w * (1 - w); z = ZP - .6 + (b.z - ZP + .6) * w; }
          else if (b.r === -1) { const d = b.bx - b.h; x = b.bx + d * 1.5 * s; z = ZA - TABLA + 4.4 * s; y = b.by + 2.6 * s - 8 * s * s; } else if (b.k < 1) { const q = Math.min(1, s / .34); x = b.bx + (b.h - b.bx) * q; z = ZA - TABLA * (1 - q); y = s < .34 ? b.by + (AL - b.by) * q + Math.sin(q * Math.PI) * .3 : AL - 2 * (s - .34) - 6 * (s - .34) ** 2; }
          else if (b.r === 4) { x = b.h; z = ZA; y = AL - 3 * s - 5 * s * s; } else if (b.r > 1) { const q = Math.min(1, s / .36); x = b.x + (b.h - b.x) * q; z = b.z + (ZA - b.z) * q; y = s < .36 ? AL + Math.sin(q * Math.PI) * .75 : AL - 2 * (s - .36) - 6 * (s - .36) ** 2; } else if (b.r === 1) { const d = b.x > b.h ? 1 : -1; x = b.x + d * 2.4 * s; z = b.z + 1.8 * s; y = AL + 3 * s - 8 * s * s; } else { x = b.x + (b.x - c.x) * s * .8; z = Math.max(Math.abs(x - b.h) < .6 ? ZA - .5 : -99, b.z - 2.4 * s); y = AL - 6 * s - 6 * s * s; }
          if (y < .3) { if (!b.bota) { b.bota = 1; if (id === sigo) A.bote(); } b.vy = (b.vy ?? 4.2) - 13 * dt; b.y = Math.max(.3, (b.y ?? .3) + b.vy * dt); y = b.y; } if (s > 1.5) { G.remove(b.q); c.B.splice(i, 1); continue; } b.q.position.set(x, y, z); b.q.rotation.x = -t * 7; if (doble && u < 1 && Math.random() < dt * 30) mundo.chispas(x, y, z, 1, .4, 0xffcf6e, .14); } }
    },
    final(gan) { k = 0; D = null; for (const id of ids) { C[id].mano.visible = false; C[id].u.haz(gan.includes(id) ? 'gana' : 'pierde'); } mundo.animo = 1; },
  };
}
