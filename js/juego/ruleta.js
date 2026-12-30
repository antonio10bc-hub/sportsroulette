// LA RULETA: disco de vóxeles con un deporte en cada gajo. gira(deporte) acaba siempre en uno suyo; el ángulo sale del reloj, así va igual en todos los móviles.
import * as THREE from 'three';
import { boxGeo, solid, mezcla } from './voxel.js';
import { DIB, COL } from './iconos.js';
import { BASE, rueda } from './reglas.js';
const GAJOS = 8, PASO = Math.PI * 2 / GAJOS, TONO = [0xff6b57, 0x7cc56c, 0x4f9fe8, 0x6a45b8, 0xff9ec4, 0x3fc4b4, 0xff9a3c, 0x6a45b8]   // los morados son los especiales;
export function createRuleta() {
  const G = new THREE.Group(), disco = new THREE.Group(), L = [], s = .25, R = 3; G.add(disco); disco.position.y = 4.1;
  for (let x = -R - .5; x <= R + .5; x += s) for (let y = -R - .5; y <= R + .5; y += s) { const r = Math.hypot(x, y); if (r > R + .42) continue; const a = (Math.atan2(x, y) + Math.PI * 2 + PASO / 2) % (Math.PI * 2), g = a / PASO | 0; if ((g === 3 || g === 7) && r <= R && r >= .55) { for (const X of [x - s / 4, x + s / 4]) for (const Y of [y - s / 4, y + s / 4]) { const b = (Math.atan2(X, Y) + Math.PI * 2 + PASO / 2) % PASO / PASO; L.push([s / 2, s / 2, .4, ARCO[Math.min(6, b * 7 | 0)], X, Y, 0]); } continue; }   // la estrella, en arcoíris como la especial
    L.push([s, s, r > R ? .6 : .4, r > R ? 0xfff6e4 : r < .55 ? 0xfff6e4 : mezcla(TONO[g], (a % PASO) < .05 ? .8 : 1), x, y, 0]); }
  for (let i = 0; i < GAJOS * 2; i++) { const a = i * PASO / 2 + PASO / 2; L.push([.24, .24, .2, i % 2 ? 0xffcf6e : 0xf0503c, Math.sin(a) * (R + .22), Math.cos(a) * (R + .22), .36]); } L.push([.6, .6, .3, 0x2a1c12, 0, 0, .25], [.3, .3, .3, 0xffcf6e, 0, 0, .4]); disco.add(solid(L));
  // los dibujos se cambian solos cuando el anfitrión elige otros deportes; los gajos no se mueven
  let RUEDA = [], D = []; const p = .115, pinta = L => L.forEach((d, i) => { if (RUEDA[i] === d) return; if (D[i]) { disco.remove(D[i]); D[i].geometry.dispose(); } const m = D[i] = solid(boxGeo(DIB[d].flatMap((f, y) => [...f].map((c, x) => c === '.' ? null : [p, p, .12, COL[c], (x - 5) * p, (5 - y) * p, 0]).filter(Boolean)))), a = i * PASO; m.position.set(Math.sin(a) * 2, Math.cos(a) * 2, .27); m.rotation.z = -a; disco.add(m); }), viste = dep => { const L = rueda(dep); pinta(L); RUEDA = L; }; viste(BASE);
  G.add(solid([[.5, 4.2, .4, 0x8a5a36, 0, 2.1, -.5], [2.6, .35, 1.4, 0x7a4a2a, 0, .17, -.4], [2, .3, 1, 0xffcf6e, 0, .45, -.4]]));
  const flecha = new THREE.Group(); flecha.position.set(0, 4.1 + R + .75, .35); flecha.add(solid([[.8, .26, .3, 0xf0503c, 0, .2, 0], [.56, .24, .3, 0xf0503c, 0, -.04, 0], [.28, .26, .3, 0xf0503c, 0, -.28, 0]])); G.add(flecha);
  const mini = createMini(); mini.G.position.set(0, 2.5, 1.6); G.add(mini.G);
  let gajo = 0, golpe = 0;
  return { G, disco, mini, viste,
    // k: de 0 a 1 en el tiempo del giro. semilla: qué gajo de los suyos y cuánto se pasa. Devuelve true cuando la flecha salta de gajo
    gira(d, semilla, k) { const op = RUEDA.map((e, i) => e === d ? i : -1).filter(i => i >= 0); const f = op[semilla % op.length] * PASO + ((semilla * 37 % 100) / 100 - .5) * PASO * .7, e = 1 - (1 - k) ** 3.4, a = f + Math.PI * 2 * 5 * e - Math.PI * 10; return this.pon(a); },
    pon(a) { disco.rotation.z = a; const g = Math.floor(a / PASO + .5); if (g === gajo) return false; gajo = g; golpe = 1; return true; },
    frame(dt) { golpe = Math.max(0, golpe - dt * 9); flecha.rotation.z = golpe * .35; } };
}
// letras de cuadros con su borde oscuro, para que se lean sobre cualquier color
const LETRA = { E: ['www', 'w..', 'ww.', 'w..', 'www'], S: ['www', 'w..', 'www', '..w', 'www'], P: ['www', 'w.w', 'www', 'w..', 'w..'], N: ['w..w', 'ww.w', 'w.ww', 'w..w', 'w..w'], O: ['www', 'w.w', 'w.w', 'w.w', 'www'], R: ['www', 'w.w', 'ww.', 'w.w', 'w.w'], M: ['w...w', 'ww.ww', 'w.w.w', 'w...w', 'w...w'], A: ['www', 'w.w', 'www', 'w.w', 'w.w'], L: ['w..', 'w..', 'w..', 'w..', 'www'], C: ['www', 'w..', 'w..', 'w..', 'www'], B: ['ww.', 'w.w', 'ww.', 'w.w', 'www'], I: ['w', 'w', 'w', 'w', 'w'] };
const borde = F => { const w = F[0].length + 2, G = ['.'.repeat(w), ...F.map(f => `.${f}.`), '.'.repeat(w)]; return G.map((f, y) => [...f].map((c, x) => c !== '.' ? c : [-1, 0, 1].some(a => [-1, 0, 1].some(b => (G[y + a]?.[x + b] ?? '.') !== '.')) ? 'n' : '.').join('')); };
const rotulo = t => borde([0, 1, 2, 3, 4].map(y => [...t].map(c => LETRA[c][y]).join('.')));
// LA PEQUEÑA, de dos gajos: partida normal o cambio especial. Sale delante de la grande cuando esta ya ha parado
const ARCO = [0xf0503c, 0xff9a3c, 0xffd84a, 0x5fc25a, 0x3fa9f5, 0x8a4fe0, 0xff5db1];
function createMini() {
  const G = new THREE.Group(), disco = new THREE.Group(), L = [], s = .17, R = 1.75; G.visible = false; G.add(disco);
  for (let x = -R - s * 2; x <= R + s * 2; x += s) for (let y = -R - s * 2; y <= R + s * 2; y += s) { const r = Math.hypot(x, y); if (r > R + .24) continue; const borde = r > R || Math.abs(y) < s * .6; if (borde || y > 0) { L.push([s, s, r > R ? .46 : .32, borde ? 0xfff6e4 : 0x4f9fe8, x, y, 0]); continue; }
    for (const X of [x - s / 4, x + s / 4]) for (const Y of [y - s / 4, y + s / 4]) L.push([s / 2, s / 2, .32, ARCO[Math.floor(Math.atan2(-Y, -X) / Math.PI * 14) % 7], X, Y, 0]); }
  for (let i = 0; i < 12; i++) { const a = (i + .5) * Math.PI / 6; L.push([.16, .16, .16, i % 2 ? 0xffcf6e : 0xf0503c, Math.sin(a) * (R + .12), Math.cos(a) * (R + .12), .28]); } L.push([.34, .34, .24, 0x2a1c12, 0, 0, .2], [.17, .17, .24, 0xffcf6e, 0, 0, .3]); disco.add(solid(L));
  // cada gajo lleva su palabra; el de los cambios va en arcoíris, con cuadros más finos, para que se vea especial
  const pon = (F, y, p, giro) => { const w = F[0].length, V = []; F.forEach((f, j) => [...f].forEach((c, x) => { if (c !== '.') V.push([p, p, .1, c === 'n' ? 0x2a1c12 : 0xffffff, (x - (w - 1) / 2) * p, ((F.length - 1) / 2 - j) * p, 0]); })); const m = solid(V); m.position.set(0, giro ? -y : y, .22); m.rotation.z = giro; disco.add(m); };
  pon(rotulo('NORMAL'), .72, .098, 0); pon(rotulo('ESPECIAL'), .72, .09, Math.PI);
  const flecha = solid([[.5, .18, .22, 0xf0503c, 0, .14, 0], [.34, .16, .22, 0xf0503c, 0, -.02, 0], [.17, .17, .22, 0xf0503c, 0, -.18, 0]]); flecha.position.set(0, R + .42, .3); G.add(flecha);
  let paso = 0;
  return { G, lado: 0,   // lado: qué gajo hay bajo la flecha (1, cambio). k: de 0 a 1 en el giro. Devuelve true en cada clavija
    gira(cambio, semilla, k) { const e = 1 - (1 - k) ** 3, a = (cambio ? Math.PI : 0) + ((semilla * 53 % 100) / 100 - .5) * .8 + Math.PI * 8 * (e - 1); disco.rotation.z = a; this.lado = Math.cos(a) < 0 ? 1 : 0; const c = Math.floor(a / Math.PI * 6); if (c === paso) return false; paso = c; return true; } };
}
