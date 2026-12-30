// LA CABEZA de cada jugador, para que vaya con su nombre allá donde salga. Se dibuja una vez por aspecto y queda como una regla de estilo:
// así el HTML que la usa es corto y no parpadea. En los textos que se escapan viaja como una marca que solo rico() entiende.
import * as THREE from 'three';
import { boxGeo, toon, cabeza } from './voxel.js';
import { aspecto } from './aspecto.js';
const L = 192, M = 7, TINTA = '#2a1c12', hechas = new Map(), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let gl = null, hoja = null, fallos = 0, V = null, reposo = 0; const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 20), lienzo = () => { const k = document.createElement('canvas'); k.width = k.height = L; return k; };
{ const sun = new THREE.DirectionalLight(0xfff0cf, 1.3); sun.position.set(-3, 6, 6); scene.add(sun, new THREE.HemisphereLight(0xffffff, 0xffe2c8, 2.65)); cam.position.set(0, 1.6, 8); cam.lookAt(0, .5, 0); cam.updateMatrixWorld(); }
function dibuja(p, a) {
  if (gl?.getContext().isContextLost()) { gl.dispose(); gl = null; }   // el móvil la suelta a veces al cambiar de app
  clearTimeout(reposo); reposo = setTimeout(() => { if (gl) { gl.dispose(); gl.forceContextLoss(); gl = null; } }, 2e4);   // cuando ya están todas, se devuelve la memoria
  if (!gl) { gl = new THREE.WebGLRenderer({ antialias: true, alpha: true }); gl.setPixelRatio(1); gl.setSize(L, L, false); gl.outputColorSpace = THREE.LinearSRGBColorSpace; }
  const m = new THREE.Mesh(boxGeo(cabeza(parseInt(p.color.slice(1), 16), a)), toon), q = m.geometry.attributes.position, b = [9, 9, -9, -9]; m.rotation.y = .5; m.updateMatrixWorld(); V ||= new THREE.Vector3();
  for (let i = 0; i < q.count; i++) { V.fromBufferAttribute(q, i).applyMatrix4(m.matrixWorld).applyMatrix4(cam.matrixWorldInverse); b[0] = Math.min(b[0], V.x); b[1] = Math.min(b[1], V.y); b[2] = Math.max(b[2], V.x); b[3] = Math.max(b[3], V.y); }
  const w = Math.max(b[2] - b[0], b[3] - b[1]) * L / (L - 2 * M), mg = w * M / L, cx = (b[0] + b[2]) / 2; Object.assign(cam, { left: cx - w / 2, right: cx + w / 2, bottom: b[1] - mg, top: b[1] - mg + w }); cam.updateProjectionMatrix();   // justa, con los pies abajo
  scene.add(m); gl.render(scene, cam); scene.remove(m); m.geometry.dispose(); if (gl.getContext().isContextLost()) throw new Error('Sin gráfica');
  // borde oscuro alrededor, para que se lea sobre cualquier color
  const s = lienzo(), sg = s.getContext('2d'), k = lienzo(), g = k.getContext('2d'); sg.drawImage(gl.domElement, 0, 0); g.drawImage(s, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = TINTA; sg.fillRect(0, 0, L, L); g.globalCompositeOperation = 'destination-over'; for (let i = 0; i < 16; i++) g.drawImage(s, Math.cos(i * Math.PI / 8) * (M - 1), Math.sin(i * Math.PI / 8) * (M - 1)); return k;
}
const clave = p => {   // '' si no se puede dibujar: entonces sale solo el nombre
  const a = aspecto(p), k = `${p.color.slice(1)}-${a.pi}-${a.pe}-${a.ba}-${a.so}`; if (hechas.has(k)) return k; if (fallos > 2) return '';
  try { const c = dibuja(p, a); if (!hoja) { const e = document.createElement('style'); document.head.append(e); hoja = e.sheet; } hoja.insertRule(`.k-${k}{background-image:url(${c.toDataURL()})}`, hoja.cssRules.length); hechas.set(k, c); return k; } catch (e) { fallos++; console.warn('Sin cabeza:', e); return ''; }
};
const etiqueta = (k, c = '') => `<cara-yo class="k-${k} ${c}" aria-hidden="true"></cara-yo>`;
export const cab = (p, c) => { const k = clave(p); return k && etiqueta(k, c); };                       // HTML: solo la cabeza
const pega = (h, n) => h ? n.replace(/^(&#\d+;|.)/u, `<quien-es>${h}$1</quien-es>`) : n;   // la cabeza no se separa de la primera letra al cambiar de línea
export const conCab = p => pega(cab(p), esc(p.name));                                                         // HTML: cabeza y nombre
export const marca = p => { const k = clave(p); return (k && `\u0001${k}\u0002`) + p.name; };            // texto: hay que sacarlo con rico()
export const rico = t => esc(t).replace(/\u0001([\da-f]{6}-\d+-\d+-\d+-\d+)\u0002(&#\d+;|.)/gu, (_, k, c) => pega(etiqueta(k), c));
export const lienzoDe = p => hechas.get(clave(p)) || null;                                               // para la postal
