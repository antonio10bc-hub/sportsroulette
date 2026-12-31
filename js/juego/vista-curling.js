// CURLING en pantalla: deslizas la piedra hacia la diana y luego frotas de lado a lado para que llegue más lejos. Por turnos, todos en la misma pista.
import * as THREE from 'three';
import { solid, muneco } from './voxel.js';
import { marca } from './cabeza.js';
import { ARRIBA, barra } from './comun.js';
import { Desliza, dist, SALE, CASA, RADIO, FROTA, ANCHO, SETAS, RS } from './deportes/curling.js';
const m1 = d => (d / 100).toFixed(1).replace('.', ',') + ' m', LARGO = .4;
export function vistaCurling({ mundo, ids, yo, jug, A, pop, buzz, act, s, hecho }) {
  const G = new THREE.Group(), C = {}, goma = s === 'goma'; mundo.actores.add(G); let m = null, T = 0, D = null, ap = null, turno = '', sim = null, P = [], fr = null, golpes = 0, lado = 0, xf = 0, pend = 0;
  const L = [], q = .19; for (let x = -RADIO; x <= RADIO + .01; x += q) for (let z = -RADIO; z <= RADIO + .01; z += q) { const r = Math.hypot(x, z); if (r > RADIO) continue; L.push([q, .02, q, r > 1.35 ? 0x4f9fe8 : r > .8 ? 0xffffff : r > .3 ? 0xf0503c : 0xffcf6e, x, .02, z]); } const casa = solid(L); casa.castShadow = false; casa.position.set(CASA[0], 0, CASA[1]); G.add(casa, solid([[.06, .02, 16, 0x9ecfe6, 0, .012, 1.5]]));
  if (s === 'setas') G.add(solid(SETAS.flatMap(([x, z]) => [[RS * .9, .5, RS * .9, 0xfff6e4, x, .25, z], [RS * 2.2, .24, RS * 1.6, 0xf0503c, x, .6, z], [RS * 1.6, .241, RS * 2.2, 0xf0503c, x, .6, z], [RS * 1.2, .18, RS * 1.2, 0xf0503c, x, .8, z], [.16, .05, .16, 0xffffff, x - .12, .91, z + .1], [.14, .05, .14, 0xffffff, x + .16, .91, z - .12]])));
  const flecha = solid([[.14, .03, 3, 0xffffff, 0, 0, -1.9], [.5, .03, .18, 0xffffff, 0, 0, -3.4], [.28, .03, .18, 0xffffff, 0, 0, -3.6]]); flecha.material = new THREE.MeshBasicMaterial({ color: 0xffcf6e }); flecha.position.set(0, .06, SALE); flecha.visible = false; G.add(flecha);
  const piedra = id => { const c = parseInt(jug(id).color.slice(1), 16), g = solid(goma ? [[.62, .3, .8, c, 0, .2, 0], [.8, .3, .62, c, 0, .2, 0], [.5, .14, .5, 0xffffff, 0, .4, 0], [.2, .14, .2, c, 0, .52, 0]] : [[.6, .24, .8, 0x8b93a6, 0, .16, 0], [.8, .24, .6, 0x8b93a6, 0, .16, 0], [.5, .06, .66, c, 0, .31, 0], [.66, .06, .5, c, 0, .31, 0], [.1, .16, .1, 0x2a1c12, 0, .4, .14], [.12, .08, .46, c, 0, .5, 0]]); G.add(g); return g; };
  ids.forEach((id, i) => { const u = muneco(id, jug(id).color, jug(id)).escoba(); G.add(u.G); C[id] = { u, i }; }); const sitio = (id, k) => [k ? (C[id].i % 2 ? 3.9 : -3.9) : .95, k ? 7.4 - C[id].i : SALE + .5];
  const limpia = () => { for (const p of P) { G.remove(p.g); p.g.geometry.dispose(); } P = []; };
  function pon() { limpia(); P = m.S.map(p => ({ g: piedra(p.id), id: p.id, x: p.x, z: p.z })); if (!m.fin) P.push({ g: piedra(m.de), id: m.de, x: 0, z: SALE, nueva: true }); for (const p of P) p.g.position.set(p.x, 0, p.z); }
  function lanza(t, t0) { sim = new Desliza(m, t); sim.t0 = t0; golpes = 0; if (T - t0 < 1) A.lanzaBola(); }
  const mio = () => !!m && m.de === yo && !m.fin, puedo = () => mio() && !m.t && !sim && T >= m.T0 && T < m.cie, frotando = () => mio() && !!sim && !sim.fin && sim.golpes === 0;
  let base = null, m0 = null;   // base: el tiro en marcha; m0: cómo estaba la pista al lanzarlo
  function apunta(x, y) { const dy = D[1] - y, dx = x - D[0]; if (dy < innerHeight * .04) { ap = null; return; } ap = { v: Math.max(0, Math.min(100, Math.round(50 + (dy / innerHeight - LARGO * .6) * 420))), a: Math.max(-100, Math.min(100, Math.round(dx / dy / .35 * 55))), k: Math.min(1, dy / innerHeight / LARGO) }; }
  function pasada() { const f = +(T - sim.t0).toFixed(2); if (f < .05 || fr.length >= 24 || f < (fr.at(-1) ?? -1) + FROTA * .6) return; fr.push(f); act({ f }); hecho('frota'); buzz(8); A.paso(.8); rehaz(); }
  const rehaz = () => { const t0 = sim.t0; sim = new Desliza(m0, { ...base, fr }); sim.t0 = t0; while (!sim.fin && sim.t < T - t0) sim.paso(); };   // otra pasada de escoba: se repite la cuenta desde el principio
  return {
    G, C,
    state(x) {
      m = x; const k = m.k + '|' + m.fin; if (k !== turno) { const antes = turno; turno = k; sim = null; base = null; fr = null; D = ap = null; pon(); if (antes && !m.fin && T - m.T0 < 1.5 && m.de === yo) { A.turn(); buzz([20, 30, 40]); } }
      if (m.t && !sim) { m0 = { S: m.S, gom: m.gom, set: m.set }; base = { id: m.t.id, a: m.t.a, v: m.t.v }; fr = [...m.t.fr]; lanza({ ...base, fr }, m.t.T); } else if (m.t && sim && m.de !== yo && m.t.fr.length !== fr.length) { fr = [...m.t.fr]; rehaz(); }
    },
    puntos: id => { if (!m) return '–'; const L = m.S.filter(p => p.id === id).map(dist); return L.length ? m1(Math.min(...L) * 100) : '–'; }, turno: () => -1,
    nota: id => m && !m.fin && m.de === id ? 'tira' : '',
    toque(k, x, y) { if (k === 'baja') { if (puedo()) D = [x, y]; else if (frotando()) { lado = 0; xf = x; D = null; pend = 1; } } else if (k === 'mueve') { if (D) apunta(x, y); else if (pend && frotando()) { const d = x - xf; if (Math.abs(d) > 26) { const l = Math.sign(d); if (l !== lado) { lado = l; pasada(); } xf = x; } } } else { pend = 0; if (!D) return; apunta(x, y); const t = ap; D = ap = null; if (!t || !puedo()) return; m0 = { S: m.S, gom: m.gom, set: m.set }; base = { id: yo, a: t.a, v: t.v }; fr = []; lanza({ ...base, fr }, T); act({ a: t.a, v: t.v }); hecho(''); buzz(20); } },
    camara(f) { const alto = innerHeight > innerWidth; if (f === 'cara') return [Math.sin(T) + 2.4, 2.6, 3.4, 0, 1, SALE - 1, 3]; if (sim) { const z = Math.max(-5, sim.mia.on ? sim.mia.z : CASA[1]); return alto ? [0, 6.4, z + 7, 0, 0, z - 3, 3] : [0, 6, z + 7, 0, 0, z - 2.4, 3]; } if (m?.fin) return [2, 6, 1, 0, 0, CASA[1], 3]; return alto ? [0, 6, SALE + 5.6, 0, 0, SALE - 8, 3] : [0, 5.6, SALE + 7, 0, -.6, SALE - 4.5, 3]; },
    guia() { if (!m || m.fin || !m.b[yo]) return ['', '']; if (!mio()) return [`Tira ${jug(m.de).name}`, '']; if (frotando()) return ['¡Frota de lado a lado!', 'Así llega más lejos']; return puedo() ? ['Desliza hacia la diana', m.S.length ? 'También puedes echar la de otro' : 'Llena la barra hasta lo verde y suelta'] : ['', '']; },
    hud: demo => m && !m.fin ? `<div class="sr-quedan medio"><b>${Math.min(m.tot, m.k + 1)}</b> de ${m.tot}</div>` + (mio() && !sim ? barra(D ? ap?.k || 0 : demo * .6, true) : '') : '',
    fuera: () => '',
    gesto() { const x = innerWidth / 2; if (frotando()) return { k: 'desliza', id: 'frota', x: x - innerWidth * .18, y: innerHeight * .72, dx: innerWidth * .36, dy: 0, vaiven: true, urge: !fr.length }; return puedo() && !D ? { k: 'desliza', x, y: innerHeight * .76, dx: 0, dy: -innerHeight * LARGO * .6 } : null; },
    estado: () => ({ d: 'curling', listo: puedo(), frota: frotando() && sim.t > .4 }),
    frame(dt, ahora) {
      T = ahora; if (!m && !P.length) { P = [{ g: piedra(ids[0]), id: ids[0], x: 0, z: SALE }]; P[0].g.position.set(0, 0, SALE); }
      flecha.visible = !!ap; if (ap) { flecha.rotation.y = -Math.atan(ap.a / 100 * .35); flecha.scale.z = .4 + ap.k; }
      if (sim) { let k = 0; while (!sim.fin && sim.t < T - sim.t0 && k++ < 400) sim.paso(); if (sim.golpes > golpes) { golpes = sim.golpes; A.bolo(1); mundo.chispas(sim.mia.x, .4, sim.mia.z, 9, 3, 0xffffff, .11); if (m.de === yo) buzz(25); if (goma) A.bote(); }
        sim.P.forEach((p, i) => { const o = P[i]; if (!o) return; o.x = p.x; o.z = p.z; if (!p.on && !o.cae) { o.cae = 1e-3; A.pisa(); if (o.id === yo && m.de !== yo) pop('¡Te la echan!', '', ...ARRIBA()); } if (o.cae) o.cae += dt; o.g.position.set(o.x + (o.cae ? Math.sign(o.x) * o.cae * 2 : 0), o.cae ? -o.cae * 2 : 0, o.z); o.g.rotation.y += dt * (Math.hypot(p.vx, p.vz)) * .25; o.g.visible = !(o.cae > .6); });
        if (sim.fin && !sim.dicho) { sim.dicho = 1; if (T - sim.t0 - sim.t < 1 && sim.mia.on) { const d = dist(sim.mia), mejor = sim.P.every(p => p === sim.mia || !p.on || dist(p) > d); if (mejor) { mundo.chispas(sim.mia.x, .5, sim.mia.z, 26, 4.5, [0xffcf6e, 0xffffff], .14); } if (m.de === yo) { mejor ? A.great() : A.good(); pop(m1(d * 100), mejor ? '¡La más cercana!' : 'del centro', ...ARRIBA()); } } else if (m.de === yo) { A.bad(); pop('¡Fuera!', '', ...ARRIBA()); } } }
      if (!m?.fin) for (const id of ids) { const c = C[id], u = c.u, tira = m ? m.de === id : id === ids[0]; if (m && !m.j.includes(id)) { u.G.visible = false; continue; } let [x, z] = sitio(id, !tira); u.G.rotation.y = tira ? Math.PI : c.i % 2 ? -Math.PI / 2 : Math.PI / 2; if (tira && sim && sim.mia.on) { const r = sim.frota(); x = Math.max(-ANCHO + .4, Math.min(ANCHO - .4, sim.mia.x + .75)); z = sim.mia.z - .2; u.G.rotation.y = Math.PI * .72; u.gesto = 'barre'; u.fuerza = r ? 1 : .1; u.corre = !sim.fin ? .5 : 0; if (r && Math.random() < dt * 30) mundo.chispas(sim.mia.x, .06, sim.mia.z - .6, 1, 1.2, 0xffffff, .09); } else { u.corre = 0; if (u.gesto === 'barre') u.gesto = ''; } u.G.position.x += (x - u.G.position.x) * Math.min(1, dt * 9); u.G.position.z += (z - u.G.position.z) * Math.min(1, dt * 9); u.frame(dt); } else for (const id of ids) C[id].u.frame(dt);
    },
    final(gan) { D = ap = null; flecha.visible = false; ids.forEach((id, i) => { const g = C[id].u; g.corre = 0; g.G.rotation.y = 0; g.G.position.set((i - (ids.length - 1) / 2) * 2, 0, CASA[1] + 3.4); g.haz(gan.includes(id) ? 'gana' : 'pierde'); }); mundo.animo = 1; },
  };
}
