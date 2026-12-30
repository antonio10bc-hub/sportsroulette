// VÓXELES: cajas [ancho, alto, fondo, color, x, y, z, giroY] fundidas en una geometría (como en Pique), bolas y muñecos.
import * as THREE from 'three';
import { PIELES, aspecto } from './aspecto.js';
import { pelo, barba, gorro } from './gorros.js';
const BX = new THREE.BoxGeometry(1, 1, 1), BP = BX.attributes.position, BN = BX.attributes.normal, BI = BX.index.array, EJES = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
const CARAS6 = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], cm = v => Math.round(v * 1000);
// caras pegadas a otra igual: no se ven nunca, así que no se dibujan. En una ruleta de cuadros son dos de cada tres
function tapadas(L) {
  const V = new Map(), T = new Set(); if (L.length < 2) return T;
  L.forEach(([w, h, d, , x, y, z, ry = 0], k) => { if (ry) return; CARAS6.forEach(([a, b, c], f) => { const q = f >> 1, m = [w, h, d], K = `${q},${cm(x + a * w / 2)},${cm(y + b * h / 2)},${cm(z + c * d / 2)},${cm(m[(q + 1) % 3])},${cm(m[(q + 2) % 3])}`, o = V.get(K); if (o === undefined) V.set(K, k * 6 + f); else if ((o % 6 ^ f) === 1) { T.add(o); T.add(k * 6 + f); } }); });
  return T;
}
export function boxGeo(L) {
  const p = [], n = [], c = [], e = [], ix = [], T = tapadas(L); let nv = 0;   // e: dónde cae cada vértice en su cara y cuánto mide la cara, para pintar los cantos
  L.forEach(([w, h, d, col, x, y, z, ry = 0], k) => { const cs = Math.cos(ry), sn = Math.sin(ry);
    for (let v = 0; v < 24; v++) { if (T.has(k * 6 + (v >> 2))) continue; const m = [w, h, d], [, i, j] = EJES[v >> 3], P = [BP.getX(v), BP.getY(v), BP.getZ(v)]; e.push((P[i] + .5) * m[i], (P[j] + .5) * m[j], m[i], m[j]); const a = BP.getX(v) * w, b = BP.getZ(v) * d, nx = BN.getX(v), nz = BN.getZ(v); p.push(x + a * cs + b * sn, y + BP.getY(v) * h, z - a * sn + b * cs); n.push(nx * cs + nz * sn, BN.getY(v), nz * cs - nx * sn); c.push((col >> 16 & 255) / 255, (col >> 8 & 255) / 255, (col & 255) / 255); }
    for (let f = 0; f < 6; f++) if (!T.has(k * 6 + f)) { for (let i = 0; i < 6; i++) ix.push(BI[f * 6 + i] - f * 4 + nv); nv += 4; } });
  const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(e, 4)); g.setIndex(ix); return g;
}
export const toon = new THREE.MeshLambertMaterial({ vertexColors: true });
export const luz = { sombras: false };   // con sombras de verdad, el muñeco no necesita la mancha del suelo
export const solid = g => { const m = new THREE.Mesh(Array.isArray(g) ? boxGeo(g) : g, toon); m.castShadow = m.receiveShadow = true; return m; };
export const mezcla = (c, k) => { const f = s => Math.max(0, Math.min(255, Math.round((c >> s & 255) * k))); return f(16) << 16 | f(8) << 8 | f(0); };   // k < 1 oscurece
// bola de cuadros: solo la cáscara
export function bola(r, s, col) { const L = [], m = Math.ceil(r / s), inn = (x, y, z) => x * x + y * y + z * z <= r * r; for (let i = -m; i <= m; i++) for (let j = -m; j <= m; j++) for (let k = -m; k <= m; k++) { const [x, y, z] = [i * s, j * s, k * s]; if (inn(x, y, z) && ![[s, 0, 0], [-s, 0, 0], [0, s, 0], [0, -s, 0], [0, 0, s], [0, 0, -s]].every(o => inn(x + o[0], y + o[1], z + o[2]))) L.push([s, s, s, col(i, j, k), x, y, z]); } return boxGeo(L); }
export const bolaFuego = () => bola(.34, .1, (i, j, k) => (i + j * 2 + k + 30) % 3 ? (j > 0 ? 0xffb52e : 0xff7a1f) : 0xf0401f);
export const bolaTenis = () => bola(.3, .1, (i, j, k) => Math.abs(i * i - k * 2) < 2 && Math.abs(j) < 3 ? 0xffffff : 0xd8ee4a);
export const bolaBolos = c => bola(.42, .12, (i, j, k) => k > 2 && Math.abs(i) + Math.abs(j - 1) === 1 ? 0x2a1c12 : j > 1 ? mezcla(c, 1.18) : c);
export const bolaBasket = () => bola(.34, .1, (i, j, k) => !i || !j || Math.abs(Math.abs(i) - Math.abs(k)) < 1 && Math.abs(i) > 1 ? 0x5a2f1a : 0xf08a3c);
export const bolaGolf = c => bola(.2, .08, (i, j) => j > 1 ? c : 0xffffff);
export const bolo = () => boxGeo([[.26, .12, .26, 0xe8ecf2, 0, .06, 0], [.36, .34, .36, 0xffffff, 0, .29, 0], [.28, .14, .28, 0xffffff, 0, .53, 0], [.19, .1, .19, 0xf0503c, 0, .65, 0], [.17, .06, .17, 0xffffff, 0, .73, 0], [.19, .06, .19, 0xf0503c, 0, .79, 0], [.24, .18, .24, 0xffffff, 0, .91, 0]]);
const GS = new THREE.MeshBasicMaterial({ color: 0x120c1e, transparent: true, opacity: .32, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
export function sombra(r) { const m = new THREE.Mesh(boxGeo([[r * 2, .01, r * 1.2, 0, 0, 0, 0], [r * 1.2, .01, r * 2, 0, 0, 0, 0]]), GS); m.renderOrder = 1; return m; }

// TU SEÑAL. Contorno blanco: una cáscara de cada caja, algo más grande y vista por dentro, así solo asoma por los bordes
const BORDE = new THREE.MeshBasicMaterial({ color: 0xffffff }), GORDO = .07;
function contorno(L) { const g = boxGeo(L.map(([w, h, d, c, x, y, z, ry]) => [w + GORDO, h + GORDO, d + GORDO, c, x, y, z, ry])), i = Array.from(g.index.array); for (let k = 0; k < i.length; k += 3) [i[k], i[k + 2]] = [i[k + 2], i[k]]; g.setIndex(i); return new THREE.Mesh(g, BORDE); }
// y un foco de luz sobre ti al empezar la partida, que dura un segundo
function luzTuya() {
  const G = new THREE.Group(), M = [[1.25, .24, 0xfff6a0], [.95, .18, 0xffffff]].map(([w, o, c]) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false }); m.userData.o = o; G.add(new THREE.Mesh(boxGeo([[w, 60, w, 0, 0, 30, 0]]), m)); return m; });
  return { G, M };
}

// MUÑECO: mira a +z. El color es el del jugador; piel, peinado, barba y sombrero los elige él (aspecto.js) o salen de su id
export const cabeza = (c, { pi, pe, ba, so }) => { const piel = parseInt(PIELES[pi].slice(1), 16); return [[.74, .66, .66, piel, 0, .36, 0], ...pelo(pe, so, c), ...barba(ba, pe), ...gorro(so, c), [.12, .18, .05, 0x2a1c12, -.17, .36, .33], [.12, .18, .05, 0x2a1c12, .17, .36, .33], [.05, .06, .06, 0xffffff, -.15, .41, .335], [.05, .06, .06, 0xffffff, .19, .41, .335], [.2, .06, .05, 0xa8452f, 0, .16, .33]]; };
export function muneco(id, color, asp) {
  const c = parseInt(color.slice(1), 16), a = aspecto({ ...asp, id }), piel = parseInt(PIELES[a.pi].slice(1), 16), osc = mezcla(c, .72), G = new THREE.Group(), cu = new THREE.Group(); G.add(cu);
  const PARTES = [], parte = (L, x, y, z, p = cu) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(solid(L)); p.add(g); PARTES.push([g, L]); return g; };
  const pierna = s => parte([[.24, .3, .26, piel, 0, -.15, 0], [.27, .14, .4, 0xffffff, 0, -.37, .05], [.27, .05, .41, osc, 0, -.44, .05]], s * .17, .46, 0, G);
  const pi = pierna(-1), pd = pierna(1);
  parte([[.68, .5, .42, c, 0, .43, 0], [.7, .18, .44, osc, 0, .1, 0], [.7, .07, .44, 0xffffff, 0, .3, 0]], 0, .42, 0);
  const ca = parte(cabeza(c, a), 0, 1.1, 0);
  const brazo = s => parte([[.2, .22, .24, c, 0, -.06, 0], [.17, .3, .19, piel, 0, -.3, 0]], s * .44, 1.02, 0), bi = brazo(1), bd = brazo(-1);   // bd: la mano que juega
  const som = sombra(.42); som.position.y = .02; G.add(som);
  let t = Math.random() * 6, corre = 0, foco = null, dura = 0, reborde = false;
  const BORDES = [], FIESTA = ['gana', 'pierde', 'saluda'];   // en las celebraciones, sin reborde
  const o = { G, bd, bi, ca, cu, corre: 0, gesto: '', g: 0, mira: 0, fuerza: 0,
    raqueta() { bd.add(solid([[.07, .4, .07, 0x3a2418, 0, -.62, 0], [.1, .08, .1, c, 0, -.84, 0], [.5, .08, .07, c, 0, -.9, 0], [.5, .08, .07, c, 0, -1.42, 0], [.08, .56, .07, c, -.25, -1.16, 0], [.08, .56, .07, c, .25, -1.16, 0], [.42, .46, .03, 0xfff6e4, 0, -1.16, 0]])); return o; },
    pala() { bd.add(solid([[.08, .34, .08, 0x3a2418, 0, -.6, 0], [.44, .1, .1, c, 0, -.8, 0], [.6, .5, .1, c, 0, -1.1, 0], [.44, .1, .1, c, 0, -1.4, 0], [.1, .1, .12, 0xfff6e4, -.12, -1, 0], [.1, .1, .12, 0xfff6e4, .12, -1, 0], [.1, .1, .12, 0xfff6e4, 0, -1.2, 0]])); return o; },
    arco() { bi.add(solid([[.1, .1, .5, 0x8a5a36, 0, -.48, 0], [.09, .12, .42, 0x8a5a36, 0, -.42, .42], [.09, .12, .42, 0x8a5a36, 0, -.42, -.42], [.08, .12, .3, c, 0, -.3, .72], [.08, .12, .3, c, 0, -.3, -.72], [.02, .02, 1.6, 0xffffff, 0, -.22, 0]])); return o; },
    palo() { bd.add(solid([[.07, 1, .07, 0xdfe6ee, 0, -.9, 0], [.09, .3, .09, c, 0, -.5, 0], [.12, .14, .34, 0x8a94a6, 0, -1.4, .1]])); return o; },
    bate() { bd.add(solid([[.1, .42, .1, 0x3a2418, 0, -.68, 0], [.14, .3, .14, 0xe0a860, 0, -1, 0], [.2, .62, .2, 0xe9b670, 0, -1.42, 0], [.21, .1, .21, c, 0, -1.2, 0]])); return o; },
    escoba() { bd.add(solid([[.07, 1.3, .07, 0xf2d08a, 0, -.95, 0], [.5, .14, .2, c, 0, -1.62, 0], [.46, .1, .16, 0xfff6e4, 0, -1.72, 0]])); return o; },
    esquis() { for (const p of [pi, pd]) p.add(solid([[.2, .06, 1.7, c, 0, -.47, .1], [.2, .12, .16, 0xffffff, 0, -.43, .95]])); for (const b of [bi, bd]) b.add(solid([[.05, 1, .05, 0x3a4256, 0, -.75, 0], [.18, .04, .18, 0xffffff, 0, -1.12, 0]])); return o; },
    tuyo() { if (!foco) { for (const [g, L] of PARTES) { const b = contorno(L); b.visible = false; g.add(b); BORDES.push(b); } foco = luzTuya(); foco.G.visible = false; G.add(foco.G); } return o; },
    enfoca() { if (foco) dura = 1.25; },
    marca(v) { reborde = v; },
    haz(k) { o.gesto = k; o.g = 0; },
    frame(dt) {
      t += dt; som.visible = !luz.sombras; corre += (o.corre - corre) * Math.min(1, dt * 12); const w = Math.sin(t * 13), c1 = Math.min(1, Math.abs(corre)); o.g += dt;
      pi.rotation.x = w * .9 * c1; pd.rotation.x = -w * .9 * c1; pi.rotation.z = pd.rotation.z = 0; cu.position.y = c1 * Math.abs(w) * .08 + (1 - c1) * Math.sin(t * 2.4) * .02; cu.rotation.set(c1 * .14, 0, 0); G.position.y = o.suelo || 0;
      bi.rotation.set(-w * .8 * c1, 0, .14); bd.rotation.set(w * .8 * c1 - .3, 0, -.14); ca.rotation.y += (o.mira - ca.rotation.y) * Math.min(1, dt * 8); ca.rotation.x = Math.sin(t * 2.4 + 1) * .03; som.position.y = .02;
      const g = o.g; if (o.gesto === 'golpe') { const k = Math.min(1, g / .3), a = k < .35 ? k / .35 : 1 - (k - .35) / .65; bd.rotation.set(-1.35, 0, k * 2.9 - 1.5); cu.rotation.y = k * 1.4 - .7; if (g > .42) o.gesto = ''; else if (a < 0) o.gesto = ''; }
      else if (o.gesto === 'arma') { bd.rotation.set(-1.2, 0, -1.4); cu.rotation.y = -.6; }
      else if (o.gesto === 'lanza') { const k = Math.min(1, g / .28); bd.rotation.x = 1.2 - k * 3.4; cu.rotation.x = .3; if (g > .7) o.gesto = ''; }
      else if (o.gesto === 'tensa') { cu.rotation.y = 1.1; bi.rotation.set(-1.5, 0, -.1); bi.rotation.z = 1.35; bd.rotation.set(-1.4, 0, .5); ca.rotation.y = -1; }
      else if (o.gesto === 'dispara') { cu.rotation.y = 1.1; bi.rotation.set(-1.5, 0, 1.35); bd.rotation.set(-1.1, 0, -1.2); ca.rotation.y = -1; if (g > .6) o.gesto = ''; }
      else if (o.gesto === 'tiro') { const k = Math.min(1, g / .16); bi.rotation.set(-1 - k * 1.9, 0, .1); bd.rotation.set(-1 - k * 1.9, 0, -.1); G.position.y += Math.sin(Math.min(1, g / .45) * Math.PI) * .45; if (g > .55) o.gesto = ''; }
      else if (o.gesto === 'coge') { bi.rotation.set(-2.5, 0, -.12); bd.rotation.set(-2.5, 0, .12); }
      else if (o.gesto === 'apunta') { cu.rotation.x = .18; bd.rotation.set(-.35, 0, .35 - o.fuerza * 1.9); bi.rotation.set(-.5, 0, -.5); }
      else if (o.gesto === 'golf') { const k = Math.min(1, g / .22); cu.rotation.x = .12; cu.rotation.y = -.3 + k * .7; bd.rotation.set(-.35, 0, -1.5 + k * 3.6); bi.rotation.set(-.5, 0, -.5 + k); if (g > .9) o.gesto = ''; }
      else if (o.gesto === 'salta') { bi.rotation.set(0, 0, 1.9); bd.rotation.set(0, 0, -1.9); pi.rotation.x = .5; pd.rotation.x = .5; }
      else if (o.gesto === 'vuela') { pi.rotation.x = -1.4; pd.rotation.x = 1.1; bi.rotation.set(1, 0, .2); bd.rotation.set(-1.4, 0, -.2); cu.rotation.x = .3; }
      else if (o.gesto === 'cae') { const k = Math.min(1, g / .3); cu.rotation.x = k * 1.35; cu.position.y = -k * .22; pi.rotation.x = k * 1.3; pd.rotation.x = k * 1.3; bi.rotation.set(-2.6 * k, 0, .4); bd.rotation.set(-2.6 * k, 0, -.4); G.position.y += Math.sin(k * Math.PI) * .5; }
      else if (o.gesto === 'gana') { const s = Math.abs(Math.sin(g * 6.5)); G.position.y += s * .75; bi.rotation.set(0, 0, 2.6 + s * .3); bd.rotation.set(0, 0, -2.6 - s * .3); som.position.y = .02 - s * .75; ca.rotation.x = -.15; }
      else if (o.gesto === 'pierde') { cu.rotation.x = .28; ca.rotation.x = .5; ca.rotation.y = Math.sin(g * 3) * .25; bi.rotation.set(.1, 0, 0); bd.rotation.set(.1, 0, 0); }
      else if (o.gesto === 'chuta') { const k = Math.min(1, g / .22); pd.rotation.x = .9 - k * 2.3; cu.rotation.x = -.12; bi.rotation.set(-.7, 0, .7); bd.rotation.set(.8, 0, -.7); if (g > .55) o.gesto = ''; }
      else if (o.gesto === 'porta') { bi.rotation.set(-.6, 0, 1.15); bd.rotation.set(-.6, 0, -1.15); pi.rotation.z = -.25; pd.rotation.z = .25; }
      else if (o.gesto === 'estira') { bi.rotation.set(-2.95, 0, -.12); bd.rotation.set(-2.95, 0, .12); pi.rotation.z = -.2; pd.rotation.z = .15; }
      else if (o.gesto === 'gira') { cu.rotation.x = -.2; bi.rotation.set(-1.5, 0, -.38); bd.rotation.set(-1.5, 0, .38); }
      else if (o.gesto === 'barre') { cu.rotation.x = .35; bd.rotation.set(-.75 + Math.sin(t * 24) * .22 * o.fuerza, 0, .25); bi.rotation.set(-1, 0, -.45); }
      else if (o.gesto === 'bate') { cu.rotation.y = -.7; bd.rotation.set(-2.5, 0, -.5 + Math.sin(t * 5) * .08); bi.rotation.set(-1.9, 0, -.8); }
      else if (o.gesto === 'batea') { const k = Math.min(1, g / .16); cu.rotation.y = -.7 + k * 2; bd.rotation.set(-1.5, 0, -1.3 + k * 2.1); bi.rotation.set(-1.5, 0, -.8); if (g > .5) o.gesto = 'bate'; }
      else if (o.gesto === 'pesa') { const f = o.fuerza; bi.rotation.set(-.5 - f * 2.6, 0, .16); bd.rotation.set(-.5 - f * 2.6, 0, -.16); cu.rotation.x = (1 - f) * .3; pi.rotation.z = -.22; pd.rotation.z = .22; }
      else if (o.gesto === 'esquia') { cu.rotation.x = .42; pi.rotation.x = pd.rotation.x = 0; bi.rotation.set(.65, 0, .4); bd.rotation.set(.65, 0, -.4); }
      else if (o.gesto === 'monta') { pi.rotation.set(-.35, 0, -.95); pd.rotation.set(-.35, 0, .95); bi.rotation.set(-1, 0, -.25); bd.rotation.set(0, 0, -2.5 - Math.sin(t * 9) * .3); }
      else if (o.gesto === 'trepa') { const f = o.fuerza; bi.rotation.set(f > 0 ? -2.9 : -1.7, 0, .15); bd.rotation.set(f > 0 ? -1.7 : -2.9, 0, -.15); pi.rotation.x = f > 0 ? -.2 : -.95; pd.rotation.x = f > 0 ? -.95 : -.2; }
      else if (o.gesto === 'saluda') { bd.rotation.set(0, 0, -2.5 - Math.sin(g * 11) * .35); if (g > 1.6) o.gesto = ''; }
      if (o.suelo) som.position.y = .02 - G.position.y;
      if (foco) { const ve = reborde && !FIESTA.includes(o.gesto); for (const b of BORDES) b.visible = ve; dura = Math.max(0, dura - dt); foco.G.visible = dura > 0; if (dura > 0) { const k = Math.min(1, dura / .25, (1.25 - dura) / .15 + .2); for (const m of foco.M) m.opacity = m.userData.o * k; foco.G.position.y = -G.position.y; } }
    } };
  return o;
}
