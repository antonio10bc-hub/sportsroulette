// PEINADOS Y SOMBREROS del muñeco, traídos de Maleza (tools/arte/modelos.js). Se escriben en cuadros de su cabeza, de 16 × 15 × 15 con el origen en
// la barbilla, y aquí se pasan a las cajas de voxel.js. c es el color del jugador.
const SX = .04625, SY = .044, Y0 = .03;
const tono = (c, k) => { const f = s => Math.max(0, Math.min(255, Math.round((c >> s & 255) * k))); return f(16) << 16 | f(8) << 8 | f(0); };
const BLANCO = 0xfff6e6, ORO = 0xf7c23c, PAJA = 0xf6d482, CUERO = 0xb9784a, OJO = 0x2b1b17, PELO = [0x7a4526, 0xa5622f, 0x3a2418, 0xec7c2e];
const caja = ([a, b, d, e, f, g, col], k = 1) => [(e - a + 1) * SX * k, (f - b + 1) * SY, (g - d + 1) * SY * k, col, (a + e + 1) / 2 * SX * k, Y0 + (b + f + 1) / 2 * SY, (d + g) / 2 * SY * k];
const par = (a, b, d, e, f, g, col) => [[a, b, d, e, f, g, col], [-1 - e, b, d, -1 - a, f, g, col]];   // lo mismo a los dos lados
const t = (w, y0, y1, h, col) => [-w, y0, -h, w - 1, y1, h - 1, col];   // centrada en la cabeza
const PEINADOS = [
  () => [],
  c => par(-10, -3, -8, -7, 13, 0, PELO[1]),
  c => [[-10, 11, -9, 9, 19, 5, PELO[2]], [-7, 20, -7, 6, 21, 4, PELO[2]], [-10, 5, -10, 9, 12, -5, PELO[2]]],
  c => [...par(-14, 4, -4, -10, 11, 2, PELO[3]), ...par(-10, 9, -3, -9, 12, 1, c)],
];
const FLOR = [0xffffff, 0xf08a3a, ORO, 0xf0789a, 0x9a7ae0];
const MODELOS = [   // [desde qué altura tapa el pelo, cajas]
  [99, () => []],
  [13, c => [t(14, 13, 14, 13, PAJA), t(11, 15, 17, 10, c), t(10, 18, 21, 9, PAJA)]],
  [13, c => [t(10, 13, 20, 10, c), [-8, 13, 10, 7, 14, 16, tono(c, .8)], t(2, 21, 21, 2, BLANCO), [-3, 15, 10, 2, 18, 10, BLANCO]]],
  [13, c => [t(11, 13, 14, 13, CUERO), t(11, 15, 17, 10, c), t(10, 18, 22, 8, CUERO), ...par(-16, 14, -10, -12, 16, 9, tono(CUERO, 1.1)), [-2, 15, 10, 1, 18, 10, ORO]]],
  [11, c => [t(11, 11, 15, 11, BLANCO), t(10, 16, 21, 10, c), t(3, 22, 25, 3, BLANCO)]],
  [13, c => [t(10, 13, 14, 10, tono(c, .8)), [-15, 15, -11, 9, 18, 11, c], [-4, 19, -1, -3, 20, 0, tono(c, .8)]]],
  [13, c => [t(14, 13, 14, 13, 0xeedcae), t(11, 15, 16, 10, c), t(10, 17, 20, 9, 0xf6e7c2), t(6, 21, 22, 6, 0xf6e7c2), [-2, 15, 10, 1, 18, 10, ORO]]],
  [11, c => [t(14, 11, 12, 13, tono(c, .84)), t(11, 13, 15, 10, BLANCO), t(10, 16, 20, 9, c)]],
  [99, () => [t(10, 14, 15, 10, 0x5fa83f), ...[[-8, 9], [-1, 10], [6, 9], [9, 2], [9, -6], [-10, 2], [-10, -6], [-4, -10], [4, -10]].flatMap(([x, z], i) => [[x - 2, 13, z - 1, x + 1, 16, z + 1, FLOR[i % 5]], ...z > 5 ? [[x - 1, 14, z + 2, x, 15, z + 2, i === 2 ? 0xd9742c : ORO]] : x > 8 ? [[x + 2, 14, z, x + 2, 15, z, ORO]] : []])]],   // la corona va sobre el pelo
  [12, c => [t(10, 12, 18, 10, c), t(8, 19, 19, 8, c), ...[[-8, 16], [-3, 13], [1, 17], [5, 14]].map(([x, y]) => [x, y, 10, x + 1, y + 1, 10, BLANCO]), ...[[16, -6], [13, -1], [16, 4]].map(([y, z]) => [10, y, z, 10, y + 1, z + 1, BLANCO]), [-13, 7, -8, -11, 13, -4, tono(c, .84)]]],
  [12, c => [t(11, 12, 13, 11, 0x43363a), t(11, 14, 19, 10, c), t(8, 20, 21, 9, c), [-2, 14, 10, 1, 19, 11, BLANCO], [-2, 20, -10, 1, 22, 9, BLANCO]]],
  [13, () => [t(14, 13, 14, 13, 0x7450cc), t(10, 15, 16, 9, ORO), t(9, 17, 19, 8, 0x8460de), t(6, 20, 22, 5, 0x8460de), t(3, 23, 25, 2, 0x8460de), [-2, 15, 9, 1, 17, 9, BLANCO]]],
  [12, c => [t(11, 12, 20, 10, CUERO), ...par(-12, 21, -2, -7, 24, 1, CUERO), ...par(-11, 21, 2, -8, 22, 2, 0xf6c79c), ...par(-8, 17, 10, -6, 19, 10, OJO), ...par(-13, 2, -2, -11, 11, 1, c), [-4, 13, 10, 3, 16, 11, 0xf6c79c], [-2, 15, 12, 1, 16, 12, OJO]]],
];
export const gorro = (so, c) => MODELOS[so][1](c).map(q => caja(q, 1.015));   // un pelo más grande que la cabeza, para que no se pisen las caras
// el pelo que asomaría por encima del sombrero se corta donde empieza
export const pelo = (pe, so, c) => { const top = MODELOS[so][0] - 1; return [[-9, 13, -8, 8, 17, 8, PELO[pe]], [-9, 5, -9, 8, 17, -6, PELO[pe]], ...PEINADOS[pe](c)].filter(q => q[1] <= top).map(q => caja([...q.slice(0, 4), Math.min(q[4], top), ...q.slice(5)])); };
