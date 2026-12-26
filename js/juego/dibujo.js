// Dibujos a cuadros de la interfaz: la mano que enseña el gesto y las caras para reaccionar. Una letra, un color (los de iconos.js).
import { COL } from './iconos.js';
const hex = n => '#' + n.toString(16).padStart(6, '0');
export function cuadros(f, c = '') {   // junta los cuadros iguales de cada fila: menos piezas
  const w = f[0].length; let s = ''; f.forEach((r, y) => { for (let x = 0; x < w;) { let e = x + 1; while (e < w && r[e] === r[x]) e++; if (r[x] !== '.') s += `<path fill="${hex(COL[r[x]])}" d="M${x} ${y}h${e - x + .02}v1.02H${x}z"/>`; x = e; } });
  return `<svg class="${c}" viewBox="0 0 ${w} ${f.length}" shape-rendering="crispEdges" aria-hidden="true">${s}</svg>`;
}
export const MANO = ['....nn......', '...nwwn.....', '...nwwn.....', '...nwwn.....', '...nwwnnn...', '...nwwnwwnn.', '.nnnwwnwwnwn', 'nwwnwwwwwwwn', 'nwwwwwwwwwwn', '.nwwwwwwwwwn', '..nwwwwwwwwn', '..nwwwwwwwn.', '...nwwwwwwn.', '...nrrrrrrn.', '...nnnnnnnn.'];
export const CARAS = [
  ['Me parto', ['.nnnnnnnnnn.', 'nyyyyyyyyyyn', 'nyyyyyyyyyyn', 'nyynyyyynyyn', 'nynynyynynyn', 'nyyyyyyyyyyn', 'nbynnnnnnybn', 'nbynwwwwnybn', 'nyynrrrrnyyn', 'nyyynnnnyyyn', 'nyyyyyyyyyyn', '.nnnnnnnnnn.']],
  ['Buaaa', ['.nnnnnnnnnn.', 'nyyyyyyyyyyn', 'nynnyyyynnyn', 'nyynnyynnyyn', 'nyybbyybbyyn', 'nyybbyybbyyn', 'nyybynnybyyn', 'nyybnrrnbyyn', 'nyybnrrnbyyn', 'nyybynnybyyn', 'nbbbyyyybbbn', '.nnnnnnnnnn.']],
  ['Grrr', ['.nnnnnnnnnn.', 'noooooooooon', 'nonnoooonnon', 'noonnoonnoon', 'noowwoowwoon', 'noownoonwoon', 'noooooooooon', 'nooonnnnooon', 'noonoooonoon', 'noonoooonoon', 'noooooooooon', '.nnnnnnnnnn.']],
  ['¿Qué?', ['.nnnnnnnnnn.', 'nyyyyyyyyyyn', 'nywwwyywwwyn', 'nywnwyywnwyn', 'nywwwyywwwyn', 'nyyyyyyyyyyn', 'nyyyynnyyyyn', 'nyyynrrnyyyn', 'nyyynrrnyyyn', 'nyyyynnyyyyn', 'nyyyyyyyyyyn', '.nnnnnnnnnn.']],
  ['Facilísimo', ['.nnnnnnnnnn.', 'nyyyyyyyyyyn', 'nyyyyyyyyyyn', 'nnnnnnnnnnnn', 'nnwnnnnwnnnn', 'nynnnyynnnyn', 'nyyyyyyyyyyn', 'nyyyyyyynyyn', 'nyynyyynyyyn', 'nyyynnnyyyyn', 'nyyyyyyyyyyn', '.nnnnnnnnnn.']],
  ['Qué bonito', ['.nnnnnnnnnn.', 'nyyyyyyyyyyn', 'nyryryyryryn', 'nyrrryyrrryn', 'nyyryyyyryyn', 'nyyyyyyyyyyn', 'npyyyyyyyypn', 'nyynyyyynyyn', 'nyyynnnnyyyn', 'nyyyyyyyyyyn', 'nyyyyyyyyyyn', '.nnnnnnnnnn.']],
];
export const OJO = '<svg viewBox="0 0 15 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="#fff" d="M4 0h7v1h2v1h1v1h1v3h-1v1h-1v1h-2v1H4V8H2V7H1V6H0V3h1V2h1V1h2z"/><path fill="#2a1c12" d="M6 2h3v1h1v3H9v1H6V6H5V3h1z"/><path fill="#fff" d="M8 3h1v1H8z"/></svg>';
export const TIC = '<svg class="tic" viewBox="0 0 9 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M7 0h2v2H8v1H7v1H6v1H5v1H4v1H3V6H2V5H1V4H0V2h2v1h1v1h1V3h1V2h1V1h1z"/></svg>';
