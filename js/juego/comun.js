// Lo que comparten las vistas de los deportes.
import * as THREE from 'three';
import { cab } from './cabeza.js';
export const ARRIBA = () => [innerWidth / 2, innerHeight > innerWidth ? Math.max(138, innerHeight * .19) : innerHeight * .19];
export const flecha = w => `<svg viewBox="0 0 24 12" style="scale:${w < 0 ? -1 : 1} 1" aria-hidden="true"><path d="M2 4h11V0l9 6-9 6V8H2z" fill="currentColor"/></svg>`;
export const viento = w => `<div class="sr-viento"><small>Viento</small>${flecha(w)}<b>${Math.round(Math.abs(w) * 10)}</b></div>`;
// zona: hay que llenarla hasta lo verde (0,55 … 0,65) y soltar. El cartel lo va diciendo; si no tocas, sube con la mano que enseña
export const barra = (k, zona) => { const e = !zona ? '' : k > .66 ? 'pasa' : k > .54 ? 'en' : 'sube'; return `<div class="sr-fuerza ${zona ? 'zona ' + e : ''}"><i style="height:${Math.round(k * 100)}%"></i>${zona ? `<b>${{ sube: 'Hasta aquí', en: '¡Suelta!', pasa: '¡Baja!' }[e]}</b>` : ''}</div>`; };
// CARRERA: por dónde va cada uno (f: de 0 a 1) y tu puesto
export const carrera = (ids, yo, jug, f, lugar) => `<div class="sr-carrera"><s></s>${[...ids].sort((a, b) => (a === yo) - (b === yo)).map(i => `<i class="${i === yo ? 'me' : ''}" style="--c:${jug(i).color};left:${Math.round(f(i) * 200) / 2}%">${cab(jug(i))}</i>`).join('')}</div>${lugar ? `<div class="sr-quedan bajo"><b>${lugar}.º</b></div>` : ''}`;
// en las especiales tú vas en la calle del medio: dónde cae el que va en el puesto i de n
export const calle = (i, n, paso) => { const cen = (n - 1) / 2, c = Math.floor(cen), k = i % 2 ? c + (i + 1) / 2 : c - i / 2; return (((k % n) + n) % n - cen) * paso; };
// SEGUNDA VIDA: el corazón, lleno mientras te quede
export const vida = v => `<div class="sr-vida ${v ? '' : 'no'}" role="img" aria-label="${v ? 'Te queda la segunda vida' : 'Sin segunda vida'}"><svg viewBox="0 0 11 10" shape-rendering="crispEdges"><path fill="#2a1c12" d="M2 0h2v1h1v1h1V1h1V0h2v1h1v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1V1h1z"/><path class="c" d="M2 1h2v1h1v1h1V2h1V1h2v1h1v3H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1V2h1z"/></svg></div>`;
// NIEBLA: va y viene con el reloj común, así todos ven lo mismo a la vez. Empieza despejado
export const espesor = s => { const k = .5 - .5 * Math.cos(Math.max(0, s) * 1.25); return .25 + .74 * k * k * (3 - 2 * k); };
export const libre = (g, op = {}) => Object.assign(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, vertexColors: false, ...op })), { renderOrder: 9, visible: false });   // siempre por encima, como los cuadros de apuntar
export const fila = (ids, i, paso) => (i - (ids.length - 1) / 2) * paso;
