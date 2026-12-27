// GOLF en pantalla: tiras del dedo hacia atrás como un tirachinas y sueltas. Todos a la vez, al mismo hoyo; al final se mide quién está más cerca.
import * as THREE from 'three';
import { solid, boxGeo, bolaGolf, sombra, muneco } from './voxel.js';
import { marca } from './cabeza.js';
import { ARRIBA, viento as cartel, barra, espesor } from './comun.js';
import { createBrisa } from './brisa.js';
import { Golpe, salida, TANDAS, TEE, NADA } from './deportes/golf.js';
const H = 1 / 120, m1 = d => (d / 100).toFixed(1).replace('.', ',') + ' m';
export function vistaGolf({ mundo, ids, yo, jug, A, pop, buzz, act }) {
  const G = new THREE.Group(), n = ids.length, C = {}; mundo.actores.add(G); let m = null, sigo = ids.includes(yo) ? yo : ids[0], T = 0, D = null, ap = null, tanda = '', visto = 0;
  const bandera = new THREE.Group(), tela = solid([[.9, .55, .06, 0xf0503c, .5, 0, 0]]); tela.position.y = 2.25; bandera.add(solid([[.08, 2.6, .08, 0xffffff, 0, 1.3, 0], [.62, .03, .3, 0x2a1c12, 0, .015, 0], [.3, .03, .62, 0x2a1c12, 0, .015, 0], [.5, .032, .5, 0x2a1c12, 0, .015, 0]]), tela); G.add(bandera);
  const brisa = createBrisa({ cam: mundo.cam, ancho: 5.5, carriles: [[2.4, -4], [1.2, 1], [3.6, -8], [1.8, -1.5], [3, 2], [1.4, -6.5], [4.2, -5]] }); G.add(brisa.m);
  const puntos = Array.from({ length: 9 }, () => { const q = new THREE.Mesh(boxGeo([[.16, .16, .16, 0xffffff, 0, 0, 0]]), new THREE.MeshBasicMaterial({ color: 0xffffff })); q.visible = false; G.add(q); return q; });
  const anillo = solid(Array.from({ length: 20 }, (_, i) => [.32, .03, .08, 0xffcf6e, Math.sin(i * Math.PI / 10), .03, Math.cos(i * Math.PI / 10), i * Math.PI / 10])); anillo.visible = false; G.add(anillo);
  ids.forEach((id, i) => { const u = muneco(id, jug(id).color, jug(id)).palo(), c = parseInt(jug(id).color.slice(1), 16), x = (i - (n - 1) / 2) * 1.5, b = solid(bolaGolf(c)), sb = sombra(.18); u.G.position.set(x - .75, 0, TEE + .25); u.G.rotation.y = Math.PI * .62; G.add(u.G, b, sb); C[id] = { u, x, b, sb, s: null, t0: 0, fin: false, tr: 0 }; });
  function reset() { for (const id of ids) { const c = C[id]; c.x = salida(m, id); if (!m.j.includes(id)) c.x = 0; c.s = null; c.fin = false; c.u.gesto = ''; c.b.visible = c.sb.visible = m.j.includes(id) && !m.b[id].no; c.b.position.set(c.x, .2, TEE); c.b.scale.setScalar(1); } bandera.position.set(m.ho[m.k][0], 0, m.ho[m.k][1]); anillo.visible = false; ap = D = null; if (m.k && T - m.T0 < 2) { A.drop(); mundo.chispas(m.ho[m.k][0], .3, m.ho[m.k][1], 14, 4, [0xffcf6e, 0xffffff], .13); } }
  function pega(id, t, t0) { const c = C[id]; c.s = new Golpe(t, t.x0 ?? c.x, m.ho[m.k], m.vi[m.k], m.hie); c.t0 = t0; c.botes = 0; c.u.haz('golf'); if (id === sigo) A.golf(); mundo.chispas(c.x, .2, TEE, 7, 2.6, 0x7ccb5a, .1); }
  function para(id) { const c = C[id], s = c.s, mia = id === yo; c.fin = true; if (T - c.t0 > s.t + 1.5) return; if (s.agua) { mundo.chispas(s.x, 0, s.z, 22, 5, [0xffffff, 0x9fe4ff], .15); A.agua(); if (mia) { pop('¡Al agua!', '', ...ARRIBA()); buzz([60, 40, 60]); c.u.haz('pierde'); } } else if (s.hoyo) { A.pleno(); mundo.golpe(1); mundo.destello(.45); mundo.chispas(s.x, .6, s.z, 70, 7, [0xffcf6e, 0xf0503c, 0xffffff, 0x4fc3e8], .2, true); pop('¡Hoyo en uno!', mia ? '+1 extra' : marca(jug(id)), ...ARRIBA()); if (mia) buzz([40, 30, 40, 30, 120]); c.u.haz('gana'); } else if (mia) { A.bote(); pop(m1(s.d), s.arena ? 'En la arena' : 'del hoyo', ...ARRIBA()); } }
  const puedo = () => { const b = m?.b[yo]; return !!b && !b.no && !b.t && !C[yo].s && !m.fin && !m.ver && T >= m.T0 && T < m.cie; };
  function apunta(x, y) { const dx = x - D[0], dy = y - D[1], l = Math.hypot(dx, dy); if (dy < 8 || l < innerHeight * .03) { ap = null; return; } ap = { p: Math.round(Math.min(100, l / (innerHeight * .3) * 100)), a: Math.round(Math.max(-100, Math.min(100, -dx / Math.max(dy, 20) * 62))) }; }
  const ver = () => { if (!ap) return puntos.forEach(p => { p.visible = false; }); const s = new Golpe(ap, C[yo].x, [99, 99], 0, m.hie), paso = (5.5 + ap.p * .07) / 14 * 1.25 / puntos.length; puntos.forEach((q, i) => { while (s.t < paso * (i + 1) && !s.fin) s.paso(); q.visible = true; q.position.set(s.x, s.y + .1, s.z); q.scale.setScalar(1.15 - i * .07); }); };
  return {
    G, C, turnos: TANDAS,
    state(x) { m = x; const t = m.k + '|' + m.T0; if (t !== tanda) { tanda = t; reset(); } for (const id of ids) { const b = m.b[id]; if (b?.t && !C[id].s) pega(id, b.t, b.t.T); }
      if (m.ver && visto !== m.ver) { visto = m.ver; const g = m.gt; if (T - m.ver > 1.5) return; if (g.length) { const q = m.b[g[0]]; anillo.visible = true; anillo.position.set(m.ho[m.k][0], 0, m.ho[m.k][1]); anillo.scale.setScalar(Math.max(.4, q.d / 100)); for (const id of g) C[id]?.u.haz('gana'); } if (g.includes(yo)) { A.great(); pop('¡Más cerca!', m.oro ? '' : `+${n - 1}`, innerWidth / 2, innerHeight * .3); buzz([30, 30, 60]); } else pop(g.length ? marca(jug(g[0])) : 'Nadie', g.length ? `Más cerca que nadie: ${m1(m.b[g[0]].d)}` : 'Todos al agua', innerWidth / 2, innerHeight * .3); } },
    puntos: id => m?.b[id]?.pts || 0, turno: () => m ? Math.min(TANDAS, m.k + (m.ver ? 1 : 0)) : 0,
    nota: id => { const b = m?.b[id], c = C[id]; return b?.t && c.fin ? b.d === NADA ? 'agua' : b.d ? m1(b.d) : 'hoyo' : ''; },
    toque(k, x, y) { if (k === 'baja') { if (puedo()) D = [x, y]; } else if (!D) return; else if (k === 'mueve') { apunta(x, y); if (ap) { C[yo].u.gesto = 'apunta'; C[yo].u.fuerza = ap.p / 100; } } else { const t = ap; D = ap = null; if (t && t.p > 6 && puedo()) { pega(yo, t, T); act(t); buzz(20); } else C[yo].u.gesto = ''; } },
    camara(f) { const c = C[sigo], h = m ? m.ho[m.k] : [0, -5]; if (f === 'cara') { const q = C[ids[(ids.indexOf(sigo) + 1) % n]].x; return [q + 1.4, 2, TEE - 4.4, q - .6, 1, TEE, 3]; } if (m?.ver || c.s && T > c.t0 + .5) return [h[0] * .5 + 2, 6.4, h[1] + 9.4, h[0] * .85, .2, h[1] - .4, 2.6]; return [c.x * .7, 4, TEE + 6.2, h[0] * .35, .9, -2, 3.4]; },
    guia() { const b = m?.b[yo]; if (!b || m.ver) return ['', '']; if (b.no) return ['Hoyo de oro', 'Se lo juegan los empatados']; if (ap) return ['Suelta para golpear', '']; return puedo() ? [m.oro ? '¡Hoyo de oro!' : 'Arrastra hacia atrás y suelta', m.k ? '' : m.hie ? 'El agua está helada: la bola resbala' : 'Quien se quede más cerca, puntúa'] : ['', '']; },
    hud: () => !m || m.fin ? '' : cartel(m.vi[m.k]) + (ap ? barra(ap.p / 100) : ''),
    fuera: () => m?.b[yo]?.no && !m.ver ? 'Hoyo de oro: se lo juegan los empatados' : '',
    gesto() { if (!puedo() || D) return null; const p = mundo.pantalla(C[yo].x, .2, TEE), y = Math.min(p[1], innerHeight * .68); return { k: 'desliza', x: p[0], y, dx: 0, dy: innerHeight * .19 }; },
    estado: () => ({ d: 'golf', listo: puedo(), m, x0: C[yo].x }),
    frame(dt, ahora) {
      T = ahora; tela.rotation.y = m ? (m.vi[m.k] < 0 ? Math.PI : 0) + Math.sin(T * (4 + Math.abs(m.vi[m.k]) * 6)) * .22 : 0; if (m?.nie) mundo.bruma(m.fin || m.ver || C[sigo].s ? .15 : espesor(T - m.T0), m.ho[m.k][0], 1.5, m.ho[m.k][1]); if (m) mundo.sopla = m.vi[m.k]; brisa.frame(dt, m && !m.fin && !m.ver ? m.vi[m.k] : 0); ver(); if (anillo.visible) anillo.rotation.y += dt;
      for (const id of ids) { const c = C[id]; c.u.frame(dt); const s = c.s; if (!s) continue; let k = 0; const bt = s.botes; while (!s.fin && s.t < T - c.t0 && k++ < 500) s.paso(); if (s.botes > bt && !s.fin) { mundo.chispas(s.x, .1, s.z, 4, 1.8, 0xb6ec9a, .09); if (id === sigo) A.bote(); } if (s.fin && !c.fin) para(id); const hun = s.fin && (s.agua || s.hoyo); c.b.visible = !(s.fin && s.agua); c.b.position.set(s.x, hun ? Math.max(-.3, c.b.position.y - dt * 2) : s.y + .04, s.z); c.b.rotation.x -= dt * 9 * (s.fin ? 0 : 1); c.sb.visible = !hun; c.sb.position.set(s.x, .03, s.z); if (!s.fin && s.y > .5 && Math.random() < dt * 34) mundo.chispas(s.x, s.y, s.z, 1, .2, parseInt(jug(id).color.slice(1), 16), .13); if (s.fin) c.b.scale.setScalar(1.35); }
      for (const id of ids) if (!C[id].s) C[id].sb.position.set(C[id].x, .03, TEE);
    },
    final(gan) { ap = D = null; for (const id of ids) C[id].u.haz(gan.includes(id) ? 'gana' : 'pierde'); },
  };
}
