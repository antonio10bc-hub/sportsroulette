// Lo que comparten las vistas de los deportes.
import * as THREE from 'three';
export const ARRIBA = () => [innerWidth / 2, innerHeight > innerWidth ? Math.max(138, innerHeight * .19) : innerHeight * .19];
export const flecha = w => `<svg viewBox="0 0 24 12" style="scale:${w < 0 ? -1 : 1} 1" aria-hidden="true"><path d="M2 4h11V0l9 6-9 6V8H2z" fill="currentColor"/></svg>`;
export const viento = w => `<div class="sr-viento"><small>Viento</small>${flecha(w)}<b>${Math.round(Math.abs(w) * 10)}</b></div>`;
export const barra = (k, zona) => `<div class="sr-fuerza ${zona ? 'zona' : ''}"><i style="height:${Math.round(k * 100)}%"></i></div>`;
// NIEBLA: va y viene con el reloj común, así todos ven lo mismo a la vez. Empieza despejado
export const espesor = s => { const k = .5 - .5 * Math.cos(Math.max(0, s) * 1.25); return .25 + .74 * k * k * (3 - 2 * k); };
export const libre = (g, op = {}) => Object.assign(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, depthTest: false, vertexColors: false, ...op })), { renderOrder: 9, visible: false });   // siempre por encima, como los cuadros de apuntar
export const fila = (ids, i, paso) => (i - (ids.length - 1) / 2) * paso;
