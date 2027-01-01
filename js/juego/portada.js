// PORTADA: la ruleta amanece. Cielo de bloques en olas lentas y la ruleta asomando detrás del cuaderno, sin pisar el título ni la frase.
import { cubos, hex, mez, giro, por } from './cubos.js';
import { DIB, COL } from './iconos.js';
import { BASE } from './reglas.js';
const { sin, cos, floor, PI, max, min, hypot, ceil } = Math, OJO = [0, 19, 9], S = .5, R = 6.3, CZ = 7.6, B = .3, ASOMA = 197, GIRO = .22;
const CREMA = hex(0xfff8ea), EJE = hex(0x4a2d18), CIELO = hex(0x6cc0ea), GAJOS = [0xff6b57, 0x7cc56c, 0x4f9fe8, 0x6a45b8, 0xff9ec4, 0x3fc4b4, 0xff9a3c, 0xffcf6e].map(hex);
const quieto = matchMedia('(prefers-reduced-motion:reduce)');
const ola = (x, z, t) => sin(z * .42 - t * .8 + x * .12 + sin(x * .1 + t * .13) * 1.1) * .6 + sin(x * .3 + z * .22 + t * .6) * .3, paso = h => floor(h / .16 + .5) * .16;
const relieve = (c, h) => h > 0 ? mez(c, [1, 1, 1], min(.5, h * .35)) : mez(c, [0, 0, .08], min(.4, -h * .35));   // la cresta, más clara; el valle, más oscuro
// la ruleta no cambia, solo gira: sus bloques se calculan una vez. [x, y, z, lado, alto, color, giro]
const PIEZAS = (() => {
  const L = [], n = GAJOS.length, gajo = PI * 2 / n, p = R * .034;
  for (let x = -R; x <= R; x += B) for (let z = -R; z <= R; z += B) { const r = hypot(x, z); if (r > R) continue; const A = (Math.atan2(x, -z) + PI * 2 + gajo / 2) % (PI * 2), c = GAJOS[floor(A / gajo) % n], aro = r > R - B * 2.2; L.push([x, aro ? .15 : 0, z, B, 1, aro ? CREMA : r < R * .1 ? EJE : A % gajo < B * 1.1 / max(r, 1) ? mez(c, CREMA, .45) : c, null]); }
  BASE.forEach((d, i) => { const A = i * gajo, D = DIB[d], q = giro(0, 1, 0, -A); D.forEach((f, y) => [...f].forEach((c, x) => { if (COL[c] === undefined) return; const u = (x - f.length / 2 + .5) * p, v = (y - D.length / 2 + .5) * p - R * .68; L.push([u * cos(A) - v * sin(A), .62, u * sin(A) + v * cos(A), p, .4, hex(COL[c]), q]); })); });
  return L;
})();
export function createPortada(cv, casa) {
  const C = cubos(cv, 12000), frase = casa.querySelector('.brand p'), hoja = casa.querySelector('.sheet'); let t = 0, mide = 0, w = 0, h = 0, pie = 0, fila = [];
  // dónde va: el centro, tras el borde del cuaderno; si la frase queda muy abajo, la ruleta baja con ella
  function encaja() {
    w = innerWidth; h = innerHeight; const y0 = casa.scrollTop, borde = hoja.getBoundingClientRect().top + y0, b = max(.8, min(1.5, w / 390)) * max(1, w / 1600), tope = frase.getBoundingClientRect().bottom + y0 + 14, e = b * max(.72, min(1, (borde - tope) / 125 / b)), arriba = max(borde - ASOMA * e, tope);   // con poco sitio, ruleta más pequeña: que se vean los deportes
    C.vista(OJO, 34.8 * e, w / 2, arriba - 35.5 * e); pie = w < 520 ? min(h, borde + 20) : h;   // en el móvil, debajo del cuaderno no hace falta pintar
    const z0 = floor((C.suelo(0, 0)[1] - 2) / S) * S, z1 = C.suelo(0, pie)[1] + 1; fila = []; for (let z = z0; z < z1; z += S) fila.push([z, ceil((C.ancho(z, -2) + .5) / S) * S]);
  }
  return { frame(dt) {
    if ((mide -= dt) <= 0 || w !== innerWidth || h !== innerHeight) { mide = .4; encaja(); } if (!quieto.matches) t += dt; C.limpia();
    for (const [z, a] of fila) for (let x = -a; x < a; x += S) { const o = paso(ola(x, z, t) * .5); C.pon(x + S / 2, o - 2.2, z, S, 2, S, relieve(CIELO, o)); }
    const a = -t * GIRO, c = cos(a), s = sin(a), q = giro(0, 1, 0, a), lim = C.suelo(0, pie)[1] + 1;
    for (const [x, y, z, l, al, col, g] of PIEZAS) { const Z = CZ - x * s + z * c; if (Z < lim) C.pon(x * c + z * s, y, Z, l, al, l, col, g ? por(q, g) : q); }
    C.dibuja(CIELO);
  } };
}
