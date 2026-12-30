// PENALTIS en pantalla: chutas deslizando hasta el punto de la portería que quieras; de portero, deslizas hacia donde te tiras. Se descubre todo a la vez.
import * as THREE from 'three';
import { solid, bola, sombra, muneco } from './voxel.js';
import { marca } from './cabeza.js';
import { ARRIBA, fila } from './comun.js';
import { porteria, manos, lejos, VUELO } from './deportes/penaltis.js';
const ZG = -7, ZB = 3.6, balon = () => bola(.3, .1, (i, j, k) => (Math.abs(i) + Math.abs(j) + Math.abs(k)) % 4 === 3 || !i && !j || !j && !k || !i && !k ? 0x2a2a3a : 0xffffff);
export function vistaPenaltis({ mundo, ids, yo, jug, A, pop, buzz, act, s, hecho }) {
  const G = new THREE.Group(), n = ids.length, C = {}, geo = balon(), P = porteria({ pgr: s === 'porteria' }); mundo.actores.add(G); let m = null, T = 0, D = null, ap = null, tanda = '', visto = 0, red = 0, dado = false; const sigo = ids.includes(yo) ? yo : ids[0];
  const palos = [[.2, P.h + .2, .2, 0xffffff, -P.w - .1, (P.h + .2) / 2, 0], [.2, P.h + .2, .2, 0xffffff, P.w + .1, (P.h + .2) / 2, 0], [P.w * 2 + .4, .2, .2, 0xffffff, 0, P.h + .1, 0]], malla = [];
  for (let x = -P.w; x <= P.w + .01; x += P.w / 9) malla.push([.04, P.h, .04, 0xeef4fa, x, P.h / 2, 0]); for (let y = .25; y < P.h; y += .32) malla.push([P.w * 2, .04, .04, 0xeef4fa, 0, y, 0]); const fondo = solid(malla), goal = new THREE.Group(); fondo.position.z = -1.3; goal.add(solid(palos), fondo); goal.position.z = ZG; G.add(goal);
  const L = []; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; L.push([.17, .17, .06, 0xffffff, Math.cos(a) * .42, Math.sin(a) * .42, 0]); } const marcaG = solid([...L, [.16, .16, .06, 0xffcf6e, 0, 0, 0]]); marcaG.visible = false; G.add(marcaG);
  const DI = []; for (let x = -.6; x <= .61; x += .12) for (let y = -.6; y <= .61; y += .12) { const r = Math.hypot(x, y); if (r < .64) DI.push([.12, .12, .1, r < .2 ? 0xffcf6e : r < .42 ? 0xf0503c : 0xffffff, x, y, 0]); } const diana = solid(DI); diana.visible = false; G.add(diana);
  ids.forEach((id, i) => { const u = muneco(id, jug(id).color, jug(id)), b = solid(geo), sb = sombra(.25); G.add(u.G, b, sb); C[id] = { u, b, sb, x: fila(ids, i, 1.7), t0: 0, ya: true }; });
  const juegan = () => m ? m.j.filter(id => !m.b[id].no) : ids, chuta = id => !m || id !== m.po;
  function coloca() { let i = 0; const K = juegan().filter(chuta); for (const id of ids) { const c = C[id], u = c.u, act = juegan().includes(id); u.G.visible = act; u.G.rotation.set(0, Math.PI, 0); u.suelo = 0; u.gesto = ''; c.ya = false; u.G.scale.setScalar(s === 'porterazo' && !chuta(id) ? 1.75 : 1); if (!act) { c.b.visible = c.sb.visible = false; continue; } if (!chuta(id)) { u.G.rotation.y = 0; u.G.position.set(0, 0, ZG + .5); u.haz('porta'); c.b.visible = c.sb.visible = false; continue; } c.x = fila(K, i++, 1.7); u.G.position.set(c.x - .5, 0, ZB + 1.3); c.b.visible = c.sb.visible = true; c.b.position.set(c.x, .3, ZB); } }
  coloca(); if (n) { const c = C[ids[0]]; c.u.G.rotation.y = 0; c.u.G.position.set(0, 0, ZG + .5); c.b.visible = c.sb.visible = false; }
  const puedo = () => { const b = m?.b[yo]; return !!b && !b.no && !b.t && !dado && !m.v && !m.fin && T >= m.T0 && T < m.cie; }, para = () => !!m && !m.oro && m.po === yo;
  function apunta(x, y) { if (Math.hypot(x - D[0], y - D[1]) < 24) { ap = null; return; } const o = mundo.pantalla(0, 0, ZG), a = mundo.pantalla(1, 0, ZG), b = mundo.pantalla(0, 1, ZG), k = Math.max(6, a[0] - o[0]), q = Math.max(6, o[1] - b[1]); ap = para() ? [Math.max(-P.w, Math.min(P.w, (x - D[0]) / k * 1.1)), Math.max(.4, Math.min(P.h, .9 + (D[1] - y) / q))] : [Math.max(-6, Math.min(6, (x - o[0]) / k)), Math.max(.15, Math.min(5, (o[1] - y) / q))]; }
  function llega(id) {
    const c = C[id], b = m.b[id], mia = id === yo, p = [b.t[0] / 100, b.t[1] / 100, ZG]; c.ya = true; if (T - m.v > 2) return; if (m.oro) { mundo.chispas(...p, 14, 4, [0xffcf6e, 0xffffff], .14); if (id === sigo) A.clava(true); if (mia) pop(`A ${lejos(m, id)} cm`, 'de la diana', ...ARRIBA()); return; }
    if (b.r === 1) { red = 1; mundo.animo = 1; mundo.chispas(...p, 26, 5, [parseInt(jug(id).color.slice(1), 16), 0xffffff, 0xffcf6e], .15); if (mia || yo === m.po || !ids.includes(yo)) { A.great(); A.ovacion(.6); } if (mia) { pop('¡Gol!', '+1', ...ARRIBA()); mundo.golpe(.5); buzz([30, 30, 80]); } else if (yo === m.po) pop('Gol', `de ${marca(jug(id))}`, ...ARRIBA()); }
    else if (b.r === 2) { mundo.chispas(...p, 16, 4, 0xffffff, .13); A.tablero(); if (mia) { pop('¡Parada!', '', ...ARRIBA()); A.bad(); } else if (yo === m.po) { pop('¡La paras!', '', ...ARRIBA()); A.great(); mundo.golpe(.5); buzz([40, 30, 80]); } } else if (mia) { pop('¡Fuera!', '', ...ARRIBA()); A.bad(); }
  }
  return {
    G, C,
    state(x) { m = x; const t = m.k + '|' + m.T0; if (t !== tanda) { tanda = t; dado = false; D = ap = null; visto = 0; coloca(); diana.visible = m.oro; diana.position.set(m.di[0] / 100, m.di[1] / 100, ZG); if (m.k && T - m.T0 < 1) A.turn(); } if (m.v && !visto) visto = 1; },
    puntos: id => { const b = m?.b[id]; return b ? b.pts - (m.v && !m.oro && b.r === 1 && T < m.v + VUELO ? 1 : 0) : 0; }, turno: () => -1,
    nota: id => !m || m.oro && m.b[id]?.no ? '' : m.v ? '' : m.b[id]?.t || id === yo && dado ? 'listo' : id === m.po ? 'para' : '',
    toque(k, x, y) { if (k === 'baja') { if (puedo()) D = [x, y]; } else if (!D) return; else if (k === 'mueve') apunta(x, y); else { apunta(x, y); const q = ap; D = ap = null; if (q && puedo()) { dado = q; act({ x: Math.round(q[0] * 100), y: Math.round(q[1] * 100) }); hecho(para() ? 'para' : ''); A.option(); buzz(15); } } },
    camara(f) { if (f === 'cara') return [Math.sin(T) + 2.6, 2.4, ZB - 4.6, 0, 1.2, ZB + 1, 3]; const alto = innerHeight > innerWidth; return alto ? [0, 3.6, ZB + 6.6, 0, 1.5, ZG, 4] : [0, 3, ZB + 4.6, 0, 1.4, ZG, 4]; },
    guia() { const b = m?.b[yo]; if (!b || m.v) return ['', '']; if (b.no) return ['Penalti de oro', 'Se lo juegan los empatados']; if (dado || b.t) return ['¡Listo!', 'Esperando al resto']; if (!puedo()) return ['', '']; return m.oro ? ['¡Penalti de oro!', 'Gana quien dé más cerca de la diana'] : para() ? ['Te toca parar', 'Desliza hacia donde te tiras'] : ['Desliza a la portería', m.k < 3 ? 'La bola va donde levantes el dedo' : '']; },
    hud: () => m && !m.fin && !m.oro ? `<div class="sr-quedan medio"><b>${Math.min(m.tot, m.k + 1)}</b> de ${m.tot}</div>` : '',
    fuera: () => m?.oro && m.b[yo]?.no ? 'Penalti de oro: se lo juegan los empatados' : '',
    gesto() { if (!puedo() || D) return null; const l = m.k % 2 ? -1 : 1, x = innerWidth / 2, y = innerHeight * .74; if (para()) return { k: 'desliza', id: 'para', x, y, dx: l * innerWidth * .24, dy: -innerHeight * .05 }; const p = m.oro ? mundo.pantalla(m.di[0] / 100, m.di[1] / 100, ZG) : mundo.pantalla(l * P.w * .7, P.h * .6, ZG); return { k: 'desliza', x, y, dx: p[0] - x, dy: p[1] - y }; },
    estado: () => ({ d: 'penaltis', listo: puedo(), para: para(), pt: (x, y) => mundo.pantalla(x * P.w, y * P.h, ZG) }),
    frame(dt, ahora) {
      T = ahora; mundo.animo += (.15 - mundo.animo) * Math.min(1, dt * .7); red = Math.max(0, red - dt * 2); fondo.position.z = -1.3 - Math.sin(red * 9) * red * .3; if (diana.visible) diana.scale.setScalar(1 + Math.sin(T * 5) * .05);
      const M = ap || (dado && m && !m.v ? dado : null); marcaG.visible = !!M && !m?.fin; if (M) { marcaG.position.set(M[0], M[1], ZG + (para() ? .9 : .2)); marcaG.scale.setScalar(ap ? 1.15 : .9); }
      const u = m?.v ? (T - m.v) / VUELO : -1;
      for (const id of ids) {
        const c = C[id], g = c.u, b = m?.b[id]; if (m && !b || m && !m.j.includes(id)) { g.G.visible = c.b.visible = c.sb.visible = false; continue; }
        if (m?.v && !m.fin && id === m.po) { const [x, y] = manos(m), k = Math.max(0, Math.min(1, u * 1.05)), e = 1 - (1 - k) ** 2, X = x / 100, l = Math.min(1, Math.abs(X) / 1.2) * Math.sign(X); if (k > 0) { if (g.gesto !== 'estira') g.haz('estira'); const cae = Math.max(0, Math.min(1, (u - 1.25) * 2.2)); g.G.position.x = X * e * .72; g.suelo = Math.max(0, (y / 100 - .9) * .8 * e) * (1 - cae); g.G.rotation.z = -l * 1.35 * e; if (l && cae) g.suelo += .25 * cae; } }
        if (m?.v && b && b.t && chuta(id) && c.b.visible) {
          if (u > -.45 && u < 0) { g.corre = 1; g.G.position.z = ZB + 1.3 - (u + .45) * 1.6; } else g.corre = 0; if (u >= 0 && c.t0 !== m.v) { c.t0 = m.v; g.haz('chuta'); if (T - m.v < .5) { if (id === sigo || yo === m.po) A.golf(); mundo.chispas(c.x, .2, ZB, 6, 2.4, 0x7ccb5a, .1); } }
          if (u >= 0) { const X = b.t[0] / 100, Y = Math.max(.3, b.t[1] / 100); if (u < 1) { c.b.position.set(c.x + (X - c.x) * u, .3 + (Y - .3) * u + 1.1 * u * (1 - u), ZB + (ZG - ZB) * u); } else { if (!c.ya) llega(id); const q = (u - 1) * VUELO; if (m.oro) c.b.position.set(X, Y, ZG + .2); else if (b.r === 2) c.b.position.set(X + X * .7 * q, Math.max(.3, Y + 1.5 * q - 6 * q * q), ZG + .6 + 4 * q); else if (b.r === 1) c.b.position.set(X, Math.max(.3, Y - 5 * q * q), ZG - Math.min(1, q * 6)); else c.b.position.set(X + (X - c.x) * q * .8, Y + (Y - .3) * q - 3 * q * q, ZG - 14 * q); } c.b.rotation.x -= dt * 14 * (u < 1 ? 1 : .2); }
        } c.sb.position.set(c.b.position.x, .03, c.b.position.z); g.frame(dt);
      }
    },
    final(gan) { D = ap = null; marcaG.visible = false; for (const id of ids) { const g = C[id].u; g.G.rotation.set(0, 0, 0); g.G.scale.setScalar(1); g.suelo = 0; g.corre = 0; g.G.visible = !m || m.j.includes(id); g.G.position.set(fila(ids, ids.indexOf(id), 2.2), 0, 1); C[id].b.visible = C[id].sb.visible = false; g.haz(gan.includes(id) ? 'gana' : 'pierde'); } mundo.animo = 1; },
  };
}
