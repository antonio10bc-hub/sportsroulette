// LA RULETA: disco de vóxeles con un deporte en cada gajo. gira(deporte) acaba siempre en uno suyo; el ángulo sale del reloj, así va igual en todos los móviles.
import * as THREE from 'three';
import { boxGeo, solid, mezcla } from './voxel.js';
import { DIB, COL } from './iconos.js';
import { RUEDA } from './reglas.js';
const GAJOS = RUEDA.length, PASO = Math.PI * 2 / GAJOS, TONO = [0xff6b57, 0x7cc56c, 0x4f9fe8, 0x6a45b8, 0x2f8f86, 0xff9ec4, 0x3fc4b4, 0xff9a3c, 0x6a45b8, 0x2f8f86]   // los morados son los especiales;
export function createRuleta() {
  const G = new THREE.Group(), disco = new THREE.Group(), L = [], s = .25, R = 3; G.add(disco); disco.position.y = 4.1;
  for (let x = -R - .5; x <= R + .5; x += s) for (let y = -R - .5; y <= R + .5; y += s) { const r = Math.hypot(x, y); if (r > R + .42) continue; const a = (Math.atan2(x, y) + Math.PI * 2 + PASO / 2) % (Math.PI * 2), g = a / PASO | 0; L.push([s, s, r > R ? .6 : .4, r > R ? 0xfff6e4 : r < .55 ? 0xfff6e4 : mezcla(TONO[g], (a % PASO) < .05 ? .8 : 1), x, y, 0]); }
  for (let i = 0; i < GAJOS * 2; i++) { const a = i * PASO / 2 + PASO / 2; L.push([.24, .24, .2, i % 2 ? 0xffcf6e : 0xf0503c, Math.sin(a) * (R + .22), Math.cos(a) * (R + .22), .36]); } L.push([.6, .6, .3, 0x2a1c12, 0, 0, .25], [.3, .3, .3, 0xffcf6e, 0, 0, .4]); disco.add(solid(L));
  const p = .098; for (let i = 0; i < GAJOS; i++) { const m = solid(boxGeo(DIB[RUEDA[i]].flatMap((f, y) => [...f].map((c, x) => c === '.' ? null : [p, p, .12, COL[c], (x - 5) * p, (5 - y) * p, 0]).filter(Boolean)))), a = i * PASO; m.position.set(Math.sin(a) * 2.15, Math.cos(a) * 2.15, .27); m.rotation.z = -a; disco.add(m); }
  G.add(solid([[.5, 4.2, .4, 0x8a5a36, 0, 2.1, -.5], [2.6, .35, 1.4, 0x7a4a2a, 0, .17, -.4], [2, .3, 1, 0xffcf6e, 0, .45, -.4]]));
  const flecha = new THREE.Group(); flecha.position.set(0, 4.1 + R + .75, .35); flecha.add(solid([[.8, .26, .3, 0xf0503c, 0, .2, 0], [.56, .24, .3, 0xf0503c, 0, -.04, 0], [.28, .26, .3, 0xf0503c, 0, -.28, 0]])); G.add(flecha);
  let gajo = 0, golpe = 0;
  return { G, disco,
    // k: de 0 a 1 en el tiempo del giro. semilla: qué gajo de los suyos y cuánto se pasa. Devuelve true cuando la flecha salta de gajo
    gira(d, semilla, k) { const op = RUEDA.map((e, i) => e === d ? i : -1).filter(i => i >= 0); const f = op[semilla % op.length] * PASO + ((semilla * 37 % 100) / 100 - .5) * PASO * .7, e = 1 - (1 - k) ** 3.4, a = f + Math.PI * 2 * 5 * e - Math.PI * 10; return this.pon(a); },
    pon(a) { disco.rotation.z = a; const g = Math.floor(a / PASO + .5); if (g === gajo) return false; gajo = g; golpe = 1; return true; },
    frame(dt) { golpe = Math.max(0, golpe - dt * 9); flecha.rotation.z = golpe * .35; } };
}
