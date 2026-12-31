// BOLOS en pantalla: calles, bolos que saltan, y lanzar con el dedo. Cada móvil repite la misma física a partir del tiro.
import * as THREE from 'three';
import { solid, bolo, bolaBolos, sombra, muneco } from './voxel.js';
import { marca } from './cabeza.js';
import { Tirada, CARRIL, PINS, MONTON, FRAMES, limpia, baile, tiene, todos } from './deportes/bolos.js';
const Z = 6.5, H = 1 / 120;
export function vistaBolos({ mundo, ids, yo, jug, A, pop, buzz, act, s: cambio }) {
  const mon = cambio === 'monton', P0 = mon ? MONTON : PINS, ALL = todos(mon);
  const G = new THREE.Group(), geo = bolo(), n = ids.length, C = {}; mundo.actores.add(G); let m = null, sigo = ids.includes(yo) ? yo : ids[0], T = 0, fijo = 0;
  ids.forEach((id, i) => {
    const cx = (i - (n - 1) / 2) * CARRIL.paso, u = muneco(id, jug(id).color, jug(id)), b = solid(bolaBolos(parseInt(jug(id).color.slice(1), 16))), sb = sombra(.4); u.G.rotation.y = Math.PI; u.G.position.set(cx - 1.05, 0, Z + 1.1); G.add(u.G, b, sb);
    const p = P0.map(([x, z]) => { const q = new THREE.Group(), v = solid(geo); q.add(v); q.position.set(cx + x, 0, Z + z); G.add(q); return { q, cae: 0, dir: 0, y: 0, vy: 0, on: true }; });
    C[id] = { cx, u, b, sb, p, x: 0, obj: 0, n: 0, s: null, t0: 0, pie: ALL, tras: 0, pts: 0, h: [], ya: 0, meta: null };
  });
  // deja en pie los de la máscara; los que vuelven caen desde arriba
  const coloca = (c, pie) => { c.pie = pie; P0.forEach(([x, z], i) => { const p = c.p[i], on = tiene(pie, i), nuevo = on && !p.on; p.on = on; p.cae = 0; p.q.visible = on; p.q.position.set(c.cx + x, nuevo ? 3.2 + i % 10 * .12 : 0, Z + z); p.q.rotation.set(0, 0, 0); p.vy = 0; }); };
  function lanza(id, t, pie, desde, meta) { const c = C[id]; if (c.pie !== pie || c.s) coloca(c, pie); c.s = new Tirada(t, pie, m?.gig, m?.hie, m?.bai ? t.te ?? desde : null, mon); c.t0 = desde; c.x = t.x * .0114; c.u.haz('lanza'); c.meta = meta; if (id === sigo) A.lanzaBola(); }
  function acaba(id) {   // ya ha caído lo que tenía que caer
    const c = C[id], b = m?.b[id], k = c.p.filter(p => p.cae).length, mia = id === yo, lleno = c.pie === ALL && k === P0.length; c.tras = .75; const resto = b ? b.pie : c.pie;
    if (b) { c.pts = b.pts; c.f = b.f; } if (id === sigo) { if (lleno) { A.pleno(); mundo.golpe(1); mundo.destello(.5); mundo.chispas(c.cx, 1.2, Z + CARRIL.pins, 60, 7, [0xffcf6e, 0xffffff, 0xff7ab8, 0x4fc3e8], .2, true); if (mia) { pop('¡Pleno!', `+${k + 5}`); buzz([40, 30, 90]); } else pop('Pleno', marca(jug(id))); c.u.haz('gana'); c.fies = 1.3; } else if (mia) { if (!k) { A.bad(); pop(c.s.canal ? 'Canalón' : 'Nada', ''); c.u.haz('pierde'); c.fies = 1; } else if (resto === ALL && c.pie === (c.pie & ~resto | c.pie) && c.p.every(p => !p.on || p.cae)) { A.great(); pop('¡Semipleno!', `+${k + 2}`); } else pop(String(k), k === 1 ? 'bolo' : 'bolos'); } }
    c.s = null; c.fin = resto;
  }
  // DEDO: de lado se coloca la bola, hacia arriba se lanza; si el trazo se curva, la bola coge efecto
  let L = null, x0 = 0; const mio = () => C[yo], puedo = () => { const b = m?.b[yo], c = mio(); return b && !b.ya && !m.fin && !c.s && !(c.tras > 0) && b.n <= c.n && T >= b.listo - .35 && T < m.lim; };
  function suelta() {
    if (!L) return; const P = L; L = null; if (!puedo() || P.length < 3) return; const c = mio(), z = P.at(-1), h = innerHeight; let i = P.length - 1; while (i > 0 && P[i - 1][1] >= P[i][1] - 1 && z[2] - P[i - 1][2] < 420) i--;
    const a = P[i], sube = a[1] - z[1]; if (sube < h * .07) return; const r = P.filter(q => z[2] - q[2] < 130 && q[1] >= z[1]), w = r[0] || a, seg = Math.max(.016, (z[2] - w[2]) / 1000), v = (w[1] - z[1]) / h / seg, q = P[i + Math.max(1, (P.length - 1 - i) / 2 | 0)] || z;
    const p1 = (q[0] - a[0]) / Math.max(12, a[1] - q[1]), p2 = (z[0] - q[0]) / Math.max(12, q[1] - z[1]), e = p2 - p1, t = limpia({ x: c.obj / .0114, a: p1 * 105, e: Math.abs(e) < .12 ? 0 : e * 60, v: (v - .5) * 38 });
    if (m.bai) t.te = +T.toFixed(2); const pie = m.b[yo].pie; c.n = m.b[yo].n + 1; lanza(yo, t, pie, T); act(t); buzz(15);
  }
  return {
    G, C, get mio() { return puedo(); },
    state(x) { m = x; for (const id of ids) { const c = C[id], b = m.b[id]; if (!b) continue; if (b.t && b.n > c.n) { c.n = b.n; if (T - b.t.T < 5) lanza(id, b.t, b.t.pie, b.t.te ?? b.t.T); else { c.pts = b.pts; c.f = b.f; coloca(c, b.pie); } } else if (!c.s && !(c.tras > 0)) { c.pts = b.pts; c.f = b.f; if (b.pie !== c.pie) coloca(c, b.pie); } } },
    puntos: id => C[id]?.pts || 0, turno: id => C[id]?.f || 0,
    sigue(id) { sigo = id; },
    toque(k, x, y, t) { if (k === 'baja') { L = [[x, y, t]]; x0 = mio()?.obj || 0; } else if (k === 'mueve' && L) { L.push([x, y, t]); const a = L[0]; if (puedo() && a[1] - y < innerHeight * .05) mio().obj = Math.max(-1.15, Math.min(1.15, x0 + (x - a[0]) / innerWidth * 4.2)); if (a[1] - y > innerHeight * .42) suelta(); } else if (k === 'sube') { L?.push([x, y, t]); suelta(); } },
    camara(fase) { const c = C[sigo]; if (fase === 'cara') { const q = C[ids[(ids.indexOf(sigo) + 1) % n]].cx; return [q - 2.4, 2.1, Z - 3.6, q - .55, 1, Z + 1, 3]; } if (c.s) { const z = Z + c.s.b.z; return [c.cx + c.s.b.x * .3, 3.1, Math.max(z + 6, -2.6), c.cx, .4, Math.max(z - 5, -9.4), 6]; } if (c.tras > 0) return [c.cx, 3.1, -2.6, c.cx, .4, -9.4, 5]; return [c.cx + c.x * .35, 4.2, Z + 6.6, c.cx + c.x * .15, .2, -3.6, 4]; },
    guia() { const b = m?.b[yo]; if (!b) return ['', '']; if (m.oro && b.o === -2) return ['Bola de oro', 'Se la juegan los empatados']; if (b.ya) return m.oro || C[yo].s || C[yo].tras > 0 ? ['', ''] : ['Has terminado', 'A ver qué hace el resto']; return puedo() ? [m.oro ? '¡Bola de oro!' : b.pie !== ALL ? 'Remata los que quedan' : 'Desliza hacia arriba', b.n < 2 ? 'De lado colocas la bola; en curva, coge efecto' : ''] : ['', '']; },
    fuera() { const b = m?.b[yo]; return !b ? '' : m.oro && b.o === -2 ? 'Bola de oro: se la juegan los empatados' : b.ya && !m.oro && sigo !== yo ? `Has terminado: ahora tira ${marca(jug(sigo))}` : ''; },
    gesto() { if (!puedo() || L) return null; const c = mio(), p = mundo.pantalla(c.cx + c.x, .4, Z); return { k: 'desliza', x: p[0], y: Math.min(p[1] + innerHeight * .04, innerHeight * .8), dx: 0, dy: -innerHeight * .25, lados: [innerWidth * .3, innerHeight * .035] }; },
    estado: () => ({ d: 'bolos', listo: puedo(), pie: m?.b[yo]?.pie }), frames: FRAMES,
    frame(dt, ahora) {
      T = ahora; if (m?.b[yo] && !C[yo].s && !(C[yo].tras > 0)) sigo = m.b[yo].ya && !m.fin ? ids.find(i => m.b[i] && (!m.b[i].ya || C[i].s || C[i].tras > 0)) || yo : yo;   // al terminar, miras a quien sigue tirando
      for (const id of ids) {
        const c = C[id], b = c.b; c.u.frame(dt); if (c.fies > 0 && (c.fies -= dt) <= 0) c.u.gesto = ''; let bx = c.x, bz = 0, ver = true;
        if (c.s) { const s = c.s, antes = s.toca; let k = 0; while (!s.fin && s.t < T - c.t0 && k++ < 400) s.paso(); bx = s.b.x; bz = s.b.z; ver = bz > CARRIL.fin + .3; if (m?.gig && ver && id === sigo) mundo.golpe(.13); if (s.toca > antes && id === sigo) { A.bolo(s.toca - antes); if (!antes) { mundo.golpe(m?.gig ? .9 : .35); if (m?.gig) A.pisa(); mundo.chispas(c.cx + bx, .6, Z + bz, m?.gig ? 34 : 10, m?.gig ? 6 : 4, 0xffffff, .12); } }
          s.p.forEach((p, i) => { const q = c.p[i]; if (!p.cae) return; if (!q.cae) { q.cae = p.cae; q.dir = Math.atan2(p.vx, p.vz); q.gx = Math.random() * 3 - 1.5; } const e = s.t - p.cae, a = Math.min(1.5, e * 8); q.q.position.set(c.cx + p.x, Math.max(.16 * Math.min(1, e * 4), 1.9 * e - 5 * e * e) , Z + p.z); q.q.rotation.set(0, q.dir, 0); q.q.children[0].rotation.set(a, 0, q.gx * Math.min(1, e * 2)); });
          if (s.fin) acaba(id);
        } else if (c.tras > 0) { ver = false; c.tras -= dt; if (c.tras < .4) c.p.forEach(p => { if (p.cae) p.q.position.y -= dt * 4; }); if (c.tras <= 0) { c.p.forEach(p => p.q.children[0].rotation.set(0, 0, 0)); coloca(c, c.fin ?? c.pie); if (id !== yo) c.x = 0; } }
        else c.x += ((id === yo ? c.obj : 0) - c.x) * Math.min(1, dt * 16);
        for (const p of c.p) if (p.on && !p.cae && !c.s && p.q.position.y > 0) { p.vy -= 26 * dt; p.q.position.y = Math.max(0, p.q.position.y + p.vy * dt); if (!p.q.position.y && p.vy < -4) { p.vy = 0; } }
        if (m?.bai) c.p.forEach((p, i) => { if (!p.on || p.cae || c.s?.p[i].cae) return; const w = c.s ? c.s.p[i].x : P0[i][0] + baile(i, T); p.q.position.x = c.cx + w; p.q.children[0].rotation.z = (P0[i][0] - w) * .5; if (!c.s && !p.vy) p.q.position.y = Math.abs(Math.sin(T * 5.2 + i)) * .09; });
        const cae = c.s?.canal ? -.42 : bz < CARRIL.fin + .8 ? -.5 : 0; b.visible = c.sb.visible = ver; const gr = m?.gig ? 1.7 : 1; b.scale.setScalar(gr); c.sb.scale.setScalar(gr); b.position.set(c.cx + bx, .42 * gr + cae, Z + bz); b.rotation.x = bz * 2.4; b.rotation.z = -bx * 2; c.sb.position.set(c.cx + bx, .03 + cae, Z + bz); c.u.G.position.x = c.cx - 1.05 + (c.s ? c.u.G.position.x - c.cx + 1.05 : c.x);
      }
    },
    final(gan) { for (const id of ids) C[id].u.haz(gan.includes(id) ? 'gana' : 'pierde'); },
  };
}
