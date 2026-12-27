// COMBA GIGANTE en pantalla: tú delante y todos detrás, saltando la misma cuerda. Un toque, un salto.
import * as THREE from 'three';
import { solid, boxGeo, toon, muneco } from './voxel.js';
import { ARRIBA, vida } from './comun.js';
import { cubre, vuelve, AIRE, ALTO } from './deportes/comba.js';
const EJE = 2.35, ZA = 6.6, ZB = -8.6, NC = 30, PI2 = Math.PI * 2;
export function vistaComba({ mundo, ids, yo, jug, A, pop, buzz, act, s: cambio }) {
  const fuego = cambio === 'fuego', LLAMA = [0xff8a10, 0xffc81e, 0xff5a08]; let brasa = 0;
  const G = new THREE.Group(), C = {}, orden = [...ids].sort((a, b) => (b === yo) - (a === yo)), o = new THREE.Object3D(); mundo.actores.add(G); let m = null, sigo = ids.includes(yo) ? yo : ids[0], T = 0, S = [], caido = false, son = -1, vivos = ids.length, ini = 0;
  const cuerda = new THREE.InstancedMesh(boxGeo([[1, 1, 1, 0xffffff, 0, 0, 0]]), fuego ? new THREE.MeshBasicMaterial() : toon, NC), tc = new THREE.Color(); cuerda.frustumCulled = false; for (let i = 0; i < NC; i++) cuerda.setColorAt(i, tc.setHex(fuego ? LLAMA[i % 3] : i % 2 ? 0xf0503c : 0xfff6e4)); G.add(cuerda);
  const torre = (z, e) => { const g = new THREE.Group(), r = new THREE.Group(); g.add(solid([[1 * e, .3, 1 * e, 0x3a3f8f, 0, .15, 0], [.34 * e, EJE, .34 * e, 0x4f9fe8, 0, EJE / 2, 0]])); r.add(solid([[e, e, .3, 0xffcf6e, 0, 0, 0], [.4 * e, .4 * e, .4, 0xf0503c, 0, 0, 0], [.2 * e, 1.3 * e, .2, 0x2a1c12, 0, 0, 0]])); r.position.y = EJE; g.add(r); g.position.z = z; G.add(g); r.torre = g; return r; }, TA = torre(ZA + .2, .42), TB = torre(ZB - .2, 1);
  const paso = Math.min(1.5, 10 / Math.ceil((orden.length - 1) / 2));   // con mucha gente, más juntos: todos bajo la cuerda
  orden.forEach((id, i) => { const u = muneco(id, jug(id).color, jug(id)), f = Math.ceil(i / 2), x = i ? (i % 2 ? -.78 : .78) : 0, z = 3.4 - f * paso; u.G.position.set(x, 0, z); G.add(u.G); C[id] = { u, x, z, k: -1, sale: -9, v: 1, imm: 0, i, sal: -9, px: x, pz: z }; });
  const angulo = () => { const L = m.tk; if (T <= L[0]) return -PI2 * Math.min(.5, (L[0] - T) / 1.45); let i = 0; while (i < L.length - 1 && L[i + 1] <= T) i++; return i >= L.length - 1 ? 0 : PI2 * (T - L[i]) / (L[i + 1] - L[i]); };   // 0: abajo del todo
  // la primera vez te levantas y parpadeas: hasta la pasada imm la cuerda no te toca
  const chispa = (c, id, n) => mundo.chispas(c.x, .5, c.z, n, 4, fuego ? LLAMA : [parseInt(jug(id).color.slice(1), 16), 0xffffff], .15);
  function levanta(id, k) { const c = C[id]; if (!c.v || c.k >= 0) return; c.v = 0; c.imm = vuelve(m, k); if (T - m.tk[k] > 3) return; c.sale = T; c.u.haz('cae'); chispa(c, id, id === yo ? 22 : 9); A.choca(id === yo); if (id === yo) { mundo.golpe(.5); buzz([60, 40, 60]); pop(fuego ? '¡Te quemas!' : '¡Tropiezas!', 'Te queda la segunda vida', ...ARRIBA()); } }
  const libreDe = id => !!m && !C[id].v && C[id].k < 0 && T < (m.tk[C[id].imm] ?? 1e9) - .35;
  function tropieza(id, k) { const c = C[id]; if (c.k >= 0) return; c.k = k; c.sale = T; c.u.haz('cae'); mundo.golpe(id === yo ? .7 : .25); chispa(c, id, id === yo ? 26 : 10); A.choca(id === yo); if (id === yo) { caido = true; buzz([90, 40, 90]); pop(fuego ? '¡Achicharrado!' : '¡Eliminado!', '', ...ARRIBA()); } }
  return {
    G, C,
    state(x) { m = x; if (!ini) { ini = 1; if (m.b[yo]) S = [...m.b[yo].s]; } vivos = m.j.filter(id => m.b[id].k < 0).length; for (const id of ids) { const b = m.b[id]; if (!b) { C[id].u.G.visible = false; continue; } const c = C[id]; if (id === yo && caido && b.k < 0 && T - c.sale > 2.5) { caido = false; c.k = -1; c.v = b.v; c.imm = b.i; }   // manda el anfitrión
      if (!b.v && c.v) levanta(id, b.vk); if (b.k >= 0 && C[id].k < 0) { tropieza(id, b.k); if (T - m.tk[b.k] > 3) C[id].sale = T - 9; } } },
    puntos: () => '', turno: () => -1,
    toque(k) { if (k !== 'baja' || !m || caido || m.fin || !m.b[yo]) return; const u = S.at(-1) ?? -9; if (T < u + AIRE * .95 || T < m.T0 - .5 || T - C[yo].sale < .9) return; S.push(T); if (S.length > 4) S.shift(); act({ te: T }); C[yo].sal = T; A.salto(); },
    camara(f) { if (f === 'cara') return [Math.sin(T * .5) * 2 - 3.6, 3.4, 11, 0, 1, -1.5, 2.4]; const c = C[sigo]; if (caido && T - C[yo].sale > 1.4) return [4.6, 6.6, 12.5, 0, .9, -1, 2]; return innerHeight > innerWidth ? [2.5, 4.7, 13.2, 0, 1.15, c.z - 3.2, 3] : [3.4, 4, 11, 0, 1, c.z - 2.4, 3]; },
    guia() { if (!m || !m.b[yo] || m.fin) return ['', '']; if (caido) return ['', '']; if (libreDe(yo)) return ['¡Segunda vida!', 'Al dejar de parpadear, salta']; return m.k < 3 ? ['Toca para saltar', 'Cuando la cuerda llegue a tus pies'] : m.k === 8 ? ['¡Más deprisa!', ''] : ['', '']; },
    hud: () => m && !m.fin ? `<div class="sr-quedan"><b>${vivos}</b> en pie</div><div class="sr-quedan der"><b>${Math.max(0, son + 1)}</b> ${son === 0 ? 'salto' : 'saltos'}</div>${m.b[yo] && !caido ? vida(C[yo].v) : ''}` : '',
    fuera: () => caido && T - C[yo].sale > 1.3 ? 'Has tropezado: a ver quién aguanta' : '',
    gesto() { if (!m || caido || m.fin || !m.b[yo]) return null; const k = m.tk.find(t => t > T + .1); return k ? { k: 'toca', p: .42 - (k - .23 - T) * .7, x: innerWidth * .5, y: innerHeight * .74 } : null; },
    estado: () => ({ d: 'comba', vivo: !!m && !caido && !m.fin, tk: m?.tk.find(t => t > T + .02), t: T }),
    frame(dt, ahora) {
      T = ahora; const a = m ? angulo() : Math.PI, fin = !m || m.fin; mundo.animo += (.2 - mundo.animo) * Math.min(1, dt * .5);
      if (m && !fin) { const k = m.tk.findLastIndex(t => t <= T); if (k > son) { if (T - m.tk[k] < .5) { A.cuerda(m.tk[k + 1] ? m.tk[k + 1] - m.tk[k] : 1); mundo.chispas(0, .05, 1, 5, 1.8, 0xfff3d6, .09); } son = k; }
        if (m.b[yo] && !caido) for (let i = Math.max(0, k - 1); i <= k; i++) if (i >= C[yo].imm && T > m.tk[i] + .03 && T < m.tk[i] + .5 && !cubre(S, m.tk[i])) { C[yo].v ? levanta(yo, i) : tropieza(yo, i); break; } }
      for (let i = 0; i < NC; i++) { const s = i / (NC - 1), w = Math.abs(2 * s - 1), r = (1 - w ** 5) * (EJE - .06), z = ZA + (ZB - ZA) * s; o.position.set(Math.sin(a) * r, EJE - Math.cos(a) * r, z); o.rotation.set(0, 0, a); const e = m?.fin || !m && !fuego && fin ? .001 : 1, g = fuego ? .22 + Math.abs(Math.sin(T * 23 + i * 2.7)) * .2 : .15; o.scale.set(g * e, g * e, .56 * e); o.updateMatrix(); cuerda.setMatrixAt(i, o.matrix); } cuerda.instanceMatrix.needsUpdate = true; TA.rotation.z = TB.rotation.z = a;
      if (fuego) { const x = Math.sin(a) * EJE, y = EJE - Math.cos(a) * EJE, g = m?.fin && C[m.gan[0]]?.u.G.position; g ? mundo.foco(g.x, 1, g.z, 3) : mundo.foco(x, y, 1.6, 5, .3 + .7 * (1 - y / EJE / 2));   // la luz va con la cuerda
        if (!m?.fin && (brasa -= dt) < 0) { brasa = .03; mundo.chispas(x * .95, Math.max(.15, y), ZA - 2 - Math.random() * 10, 1, 1.1, LLAMA[Math.random() * 3 | 0], .2); } }
      const pr = m && !fin ? m.tk.find(t => t > T - AIRE) : 0;
      for (const id of ids) { const c = C[id]; if (c.k < 0) { if (c.u.gesto === 'cae' && T - c.sale > 1) c.u.gesto = ''; if (m?.b[id]) c.u.G.visible = m.fin || T - c.sale < 1 || !libreDe(id) || Math.floor(T * 9) % 2 === 0; if (id !== yo && pr && T > pr - .24 && T < pr + .1 && T > c.sal + AIRE * .98) c.sal = T + (c.i % 3) * .015;   // a los demás se les ve saltar a tiempo; si han caído, lo dice el anfitrión
          const u = (T - c.sal) / AIRE; if (u >= 0 && u < 1) { c.u.suelo = 4 * ALTO * u * (1 - u); if (!c.u.gesto || c.u.gesto === 'salta') c.u.gesto = 'salta'; } else { if (c.u.suelo > 0 && u >= 1) mundo.chispas(c.x, .05, c.z, 3, 1.4, 0xfff3d6, .08); c.u.suelo = 0; if (c.u.gesto === 'salta') c.u.gesto = ''; } }
        else if (!m?.fin) { c.u.suelo = 0; const t = T - c.sale; if (t > 1.2) { const q = Math.min(1, (t - 1.2) / .7), l = c.x < 0 || !c.x && c.i % 2 ? -1 : 1, X = l * 4.1, Z = Math.max(-5, c.z - .2); c.px = c.x + (X - c.x) * q; c.pz = c.z + (Z - c.z) * q; c.u.corre = q < 1 ? 1 : 0; if (c.u.gesto === 'cae') c.u.gesto = ''; c.u.G.rotation.y = q < 1 ? l * Math.PI / 2 : -l * Math.PI / 2; } }
        c.u.G.position.x = c.px; c.u.G.position.z = c.pz; c.u.frame(dt); }
    },
    final(gan) { TA.torre.visible = false; for (const id of ids) { const c = C[id]; c.u.suelo = 0; c.u.corre = 0; if (gan.includes(id)) { c.u.G.rotation.y = 0; c.u.haz('gana'); } else if (c.u.gesto !== 'cae') c.u.gesto = ''; } mundo.animo = 1; },
  };
}
