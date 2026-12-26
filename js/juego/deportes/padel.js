// PÁDEL: es el tenis con paredes. La mitad de las bolas te pasan, dan en el cristal y vuelven: hay que esperarlas.
import * as tenis from './tenis.js';
export * from './tenis.js';
export const nuevo = (j, T, lim) => Object.assign(tenis.nuevo(j, T, lim), { par: 1 });
