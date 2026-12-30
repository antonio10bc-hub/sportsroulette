// REGLAS, sin DOM ni red: rondas, emparejamientos y puntos. Cada deporte lleva las suyas en deportes/. Solo las ejecuta el anfitrión.
import * as bolos from './deportes/bolos.js';
import * as tenis from './deportes/tenis.js';
import * as arco from './deportes/arco.js';
import * as baloncesto from './deportes/baloncesto.js';
import * as golf from './deportes/golf.js';
import * as padel from './deportes/padel.js';
import * as comba from './deportes/comba.js';
import * as vallas from './deportes/vallas.js';
import * as penaltis from './deportes/penaltis.js';
import * as martillo from './deportes/martillo.js';
import * as curling from './deportes/curling.js';
import * as beisbol from './deportes/beisbol.js';
import * as halterofilia from './deportes/halterofilia.js';
import * as eslalon from './deportes/eslalon.js';
import * as toro from './deportes/toro.js';
import * as escalada from './deportes/escalada.js';
export const DEPORTES = { bolos, tenis, arco, baloncesto, golf, padel, penaltis, martillo, curling, beisbol, halterofilia, comba, vallas, eslalon, toro, escalada }, ESPECIALES = ['comba', 'vallas', 'eslalon', 'toro', 'escalada'], LISTA = Object.keys(DEPORTES).filter(d => !ESPECIALES.includes(d));
// LOS DE LA PARTIDA (opts.dep): siempre ocho, seis normales y dos especiales. De fábrica, BASE; el anfitrión cambia uno por otro de su clase en la sala y el nuevo ocupa el mismo gajo
export const NORMALES = 6, BASE = ['bolos', 'tenis', 'arco', 'baloncesto', 'golf', 'padel', 'comba', 'vallas'];
export const sanoDep = L => Array.isArray(L) && L.length === BASE.length && new Set(L).size === L.length && L.every((d, i) => (i < NORMALES ? LISTA : ESPECIALES).includes(d));
export const finales = room => room.opts.dep.slice(NORMALES), rueda = L => [L[0], L[1], L[2], 'especial', L[3], L[4], L[5], 'especial'];   // rueda: los gajos de la ruleta
export const esEspecial = d => ESPECIALES.includes(d), tocaEspecial = (n, rondas) => n === rondas || n % 3 === 0 && n < rondas - 1;   // cada tres rondas y la última; juegan todos
// SORPRESAS: desde la ronda 2, una ruleta pequeña de dos gajos dice si el partido es normal o lleva un cambio. La final lo lleva siempre, así que ahí no se gira
export const SORPRESAS = { huracan: ['arco', 'golf'], gigante: ['bolos', 'tenis', 'padel'], monton: ['bolos'], senuelos: ['tenis', 'padel'], gorda: ['arco'], doble: ['baloncesto'], banderas: ['golf'], porterazo: ['penaltis'], setas: ['curling'], niebla: ['arco', 'golf'], canasta: ['baloncesto'], bailones: ['bolos'], llamas: ['tenis'], luna: ['padel'], voladora: ['arco'], loco: ['baloncesto'], volcan: ['golf'], hielo: ['bolos', 'golf', 'vallas'], fuego: ['comba'], noche: ['tenis', 'padel'], porteria: ['penaltis'], pollo: ['martillo'], goma: ['curling'], fantasma: ['beisbol'], pesas: ['halterofilia'], avalancha: ['eslalon'], furioso: ['toro'], caen: ['escalada'] }, TOCA = .5;
export const conMini = g => g.n > 1 && !g.pr && !!g.P.length && !g.ult, duraRuleta = g => DUR.intro + DUR.ruleta + (conMini(g) ? DUR.mini : g.ult ? DUR.ult : 0);
const sorpresa = (d, rnd, fijo) => { if (!fijo && rnd() >= TOCA) return ''; const L = Object.keys(SORPRESAS).filter(s => SORPRESAS[s].includes(d)); return L[rnd() * L.length | 0]; };
function crea(P, T, lim, rnd) { const m = DEPORTES[P.d].nuevo(P.j, T, lim, rnd); if (P.s === 'huracan') m.vi = m.vi.map(v => +(v * 2.2).toFixed(2)); const k = { gigante: 'gig', niebla: 'nie', canasta: 'mov', hielo: 'hie', bailones: 'bai', llamas: 'lla', luna: 'lun', voladora: 'ala', loco: 'loc', volcan: 'vol', porteria: 'pgr', pollo: 'pol', goma: 'gom', fantasma: 'fan', pesas: 'viv', avalancha: 'ava', furioso: 'fur', caen: 'cae', monton: 'mon', senuelos: 'sen', gorda: 'gor', doble: 'dob', banderas: 'ban', porterazo: 'mur', setas: 'set' }[P.s]; if (k) m[k] = 1; if (m.mon) bolos.llena(m); return m; }
// PREMIO de un partido: [quien gana, el segundo]. La última ronda vale el doble, para que se pueda remontar
export const premio = (g, rondas, P) => { const k = g.n === rondas ? 2 : 1; return esEspecial(P.d) ? [2 * k, k] : [k, 0]; };
export const MIN = 2, MAX = 20, CUENTA = 0;   // sin 3-2-1: antes de cada ronda ya se confirma
export const BOTS = ['Croqueta', 'Aceituna', 'Boquerón', 'Migas', 'Torrija', 'Churro', 'Pepinillo', 'Mojama', 'Regañá', 'Gazpacho', 'Morcilla', 'Lenteja', 'Turrón', 'Chorizo', 'Alubia', 'Rosquilla', 'Picatoste', 'Flamenquín', 'Ensaimada', 'Cecina'];
export const OPCIONES = [
  { k: 'rondas', t: 'Rondas', valores: [5, 7], valor: 7, otro: { min: 3, max: 20, u: 'rondas' } },
  { k: 'duracion', t: 'Segundos por ronda', valores: [40, 60], valor: 40, txt: v => v === 60 ? '1 min' : `${v} s`, otro: { min: 20, max: 180, u: 'segundos' } },
];
export const duracion = () => 0;   // acaba por rondas, no por tiempo
export const DUR = { intro: 3.2, previa: 4.8, ruleta: 8.4, mini: 4.5, ult: 1, duelo: 8, extra: 21, marcador: 4, resultado: 9.6 }, FASES = ['listos', 'ruleta', 'duelo', 'partido', 'resultado'], REPASO = 3.4, PLANTON = 20;   // ult: más lectura en la ruleta de la final · marcador: lo que se queda el marcador al acabar el último partido · REPASO: lo mínimo que se ve la tabla · PLANTON: a partir de aquí, quien ya ha confirmado puede seguir sin esperar

// EMPAREJAR: grupos de 2 o 3. Se prueban muchos repartos y se queda el que menos repite rival, deporte y trío
export function tamanos(n, rnd = Math.random) { const o = []; for (let t = n % 2; t * 3 <= n; t += 2) if ((n - t * 3) % 2 === 0) o.push([...Array(t).fill(3), ...Array((n - t * 3) / 2).fill(2)]); return o[rnd() * o.length | 0]; }
const par = (a, b) => a < b ? a + '|' + b : b + '|' + a;
export function empareja(g, ids, rnd = Math.random) {
  let mejor = null, M = 1e9; const tam = tamanos(ids.length, rnd), us = {};
  for (let k = 0; k < 240; k++) {
    const L = [...ids]; for (let i = L.length; i > 1;) { const j = rnd() * i-- | 0; [L[i], L[j]] = [L[j], L[i]]; }
    const P = [], usa = {}; let c = 0, at = 0;
    for (const n of tam) { const j = L.slice(at, at += n); for (let a = 0; a < n; a++) { if (n === 3) c += 3 * (g.st[j[a]]?.trios || 0); for (let b = a + 1; b < n; b++) c += 5 * (g.riv[par(j[a], j[b])] || 0) ** 2 + (g.ant?.includes(par(j[a], j[b])) ? 9 : 0); }
      let d = null, D = 1e9; for (const e of g.dep.slice(0, NORMALES)) { const x = (usa[e] || 0) * 4 + j.reduce((s, i) => s + 2 * (g.st[i]?.d?.[e] || 0) + (g.st[i]?.u === e ? 3 : 0), 0) + rnd(); if (x < D) { D = x; d = e; } } usa[d] = (usa[d] || 0) + 1; c += D; P.push({ d, j }); }
    if (c < M) { M = c; mejor = P; }
  }
  return mejor;
}
const CERO = () => ({ gana: 0, pierde: 0, trios: 0, bolos: 0, plenos: 0, semis: 0, canal: 0, golpes: 0, finos: 0, fallos: 0, peloteo: 0, dianas: 0, canastas: 0, limpias: 0, hoyos: 0, agua: 0, saltos: 0, vallas: 0, aciertos: 0, d: {}, u: '' });
const ficha = (g, id) => g.st[id] ||= CERO();
function ronda(room, T, rnd) {
  const g = room.g, ids = room.players.filter(p => p.on || p.bot).map(p => p.id); g.n++; g.fase = 'ruleta'; g.ini = T; g.ok = []; g.ap = {}; for (const p of room.players) ficha(g, p.id);
  if (g.pr) { g.fase = 'duelo'; g.sube = {}; g.P = [{ d: g.pr, j: ids, m: null }]; return; }   // práctica: directo al deporte elegido
  g.ult = g.n === room.opts.rondas; const esp = tocaEspecial(g.n, room.opts.rondas); const toca = finales(room)[g.e++ % 2], eli = g.n === room.opts.rondas && g.eli?.d ? g.eli : null; if (!esp) g.e--; g.P = ids.length < 2 ? [] : esp ? [{ d: eli?.d || toca, j: ids, m: null, ...eli && { por: eli.id } }] : empareja(g, ids, rnd); g.sube = {}; for (const p of g.P) { p.m = null; p.s = g.ult || conMini(g) ? sorpresa(p.d, rnd, g.ult) : ''; } if (esp) return; g.ant = [];
  for (const { d, j } of g.P) { for (const i of j) { const s = ficha(g, i); s.d[d] = (s.d[d] || 0) + 1; s.u = d; if (j.length === 3) s.trios++; } for (const a of j) for (const b of j) if (a < b) { const k = par(a, b); g.riv[k] = (g.riv[k] || 0) + 1; g.ant.push(k); } }
}
export function nueva(room, rnd = Math.random) { room.g = { n: 0, fase: 'listos', ini: 0, P: [], ok: [], ap: {}, riv: {}, ant: [], sube: {}, st: {}, eli: null, e: rnd() * 2 | 0, dep: [...room.opts.dep] }; for (const p of room.players) ficha(room.g, p.id); return room.g; }
// CONFIRMAR: ninguna ronda empieza hasta que todos los conectados dicen que están listos
export const espera = g => g.fase === 'listos' || g.fase === 'resultado', faltan = room => room.players.filter(p => (p.on || p.bot) && !room.g.ok.includes(p.id));
const apuntar = g => (id, k, n, max) => { const s = ficha(g, id); const v = s[k] || 0; s[k] = max ? Math.max(v, n) : v + n; };
function cierra(room, T) {
  const g = room.g; g.fase = 'resultado'; g.ini = T; g.ok = []; room.left = 0;
  for (const P of g.P) { const m = P.m; if (!m.fin) DEPORTES[P.d].corta ? DEPORTES[P.d].corta(m) : Object.assign(m, { fin: true, gan: [...m.j] }); for (const id of P.j) { const s = ficha(g, id), w = m.gan.includes(id), [a, b] = premio(g, room.opts.rondas, P), n = w ? a : m.seg?.includes(id) ? b : 0; s[w ? 'gana' : 'pierde']++; if (n) suma1(room, id, n); } }
  for (const id in g.ap) if (acierta(g, id)) { ficha(g, id).aciertos++; suma1(room, id, 1); }
  if (!g.pr && g.n === room.opts.rondas - 1) g.eli = ultimo(room);
}
// EL ÚLTIMO ELIGE: antes de la final, quien va último escoge cuál de las especiales se juega. Si empatan, quien menos partidos ha ganado; si van todos igual, nadie
export function ultimo(room) { const L = room.players.filter(p => p.on || p.bot), min = Math.min(...L.map(p => p.score)), U = L.filter(p => p.score === min); if (U.length === L.length) return null; return { id: U.reduce((a, p) => ficha(room.g, p.id).gana < ficha(room.g, a.id).gana ? p : a).id, d: '' }; }
function suma1(room, id, n) { const p = room.players.find(q => q.id === id); if (p) { p.score += n; room.g.sube[id] = (room.g.sube[id] || 0) + n; } }
// APUESTAS: quien ya ha acabado (o acaba de llegar) dice quién gana otro partido. Cada acierto, un punto. Se cierran antes del final, para que no sea ir a lo seguro
export const CIERRA = 3;
const abierta = (P, T) => { const m = P.m; if (!m || m.fin || m.oro || esEspecial(P.d)) return false; if (P.d === 'golf') return m.k < 2; if (DEPORTES[P.d].abierta) return DEPORTES[P.d].abierta(m) && T < m.lim + 4; return T < m.lim - CIERRA && (P.d !== 'bolos' && P.d !== 'arco' || P.j.some(id => P.d === 'bolos' ? m.b[id].f < 2 : m.b[id].n < 3)); };
export const apostables = (g, id, T) => { if (g.fase !== 'partido' || g.ap[id]) return []; const mio = partidoDe(g, id); return mio && !mio.m?.fin ? [] : g.P.filter(P => P !== mio && abierta(P, T)); };
export const acierta = (g, id) => !!g.ap[id] && g.P.some(P => P.m?.gan.includes(g.ap[id]));
export function tick(room, dt, rnd = Math.random) {
  const g = room.g, T = room.time, t = T - g.ini;
  if (g.fase === 'listos') { if (g.ya || g.pr || !faltan(room).length) { ronda(room, T, rnd); g.ya = 0; return { ch: true }; } }
  else if (g.fase === 'ruleta') { if (!g.P.length) { if (t > 3) { ronda(room, T, rnd); g.n--; return { ch: true }; } return {}; } if (t >= duraRuleta(g)) { g.fase = 'duelo'; g.ini = T; return { ch: true }; } }
  else if (g.fase === 'duelo') { if (t >= DUR.duelo) { g.fase = 'partido'; g.ini = T; room.left = room.opts.duracion; for (const P of g.P) P.m = crea(P, T + .4, T + room.opts.duracion, rnd); return { ch: true }; } }
  else if (g.fase === 'partido') {
    let ch = false; room.left = Math.max(0, room.opts.duracion - t); for (const P of g.P) if (!P.m.fin && DEPORTES[P.d].tick(P.m, T, apuntar(g))) { ch = true; if (P.m.fin) P.m.f = T; }
    if (t > room.opts.duracion + DUR.extra || g.P.every(P => P.m.fin && T > (P.m.f || 0) + DUR.marcador)) { cierra(room, T); ch = true; } return { ch };
  } else if (g.n >= room.opts.rondas) { if (t >= DUR.resultado) return { fin: true }; }
  else if (t >= REPASO && (g.ya || !faltan(room).length)) { ronda(room, T, rnd); g.ya = 0; return { ch: true }; }
  return {};
}
export const partidoDe = (g, id) => g.P.find(P => P.j.includes(id));
const calla = new Map();   // cuándo mandó cada uno su última cara: una por segundo como mucho
export function accion(room, p, a) {
  const g = room.g; if (Number.isInteger(a.emo)) { const f = { k: 'emo', id: p.id, e: a.emo, m: a.m || '' }, u = calla.get(p.id); if (!sanoFx(f) || u !== undefined && Math.abs(room.time - u) < 1) return null; calla.set(p.id, room.time); return { fx: [f], lento: true }; }
  if (a.listo) { if (!espera(g) || g.n >= room.opts.rondas) return null; if (a.listo === 2) { if (!g.ok.includes(p.id) || room.time - g.ini < PLANTON) return null; g.ya = 1; return {}; } if (a.n !== g.n || g.ok.includes(p.id)) return null; g.ok.push(p.id); if (g.eli?.id === p.id && !g.eli.d && finales(room).includes(a.d)) g.eli.d = a.d; return {}; }
  if (a.ap !== undefined) { if (a.n !== g.n || !apostables(g, p.id, room.time).some(P => P.j.includes(a.ap))) return null; g.ap[p.id] = a.ap; return {}; }
  const P = g.fase === 'partido' && partidoDe(g, p.id); const o = P && DEPORTES[P.d].jugada(P.m, p.id, a, room.time, apuntar(g)); return !o ? null : o === 'lento' ? { lento: true } : {};
}
// CADA BOT TIENE SU NIVEL, distinto en cada partida: mal multiplica sus errores (1, muy bueno · 2,4, bastante torpe)
export const torpeza = (id, semilla = 0) => { let h = 7 + semilla; for (const c of id) h = h * 31 + c.charCodeAt(0) >>> 0; return [1, 1.35, 1.8, 2.4][(h >>> 4) % 4]; };
export function bot(room, p, rnd = Math.random) {
  const g = room.g, t = room.time - g.ini; if (espera(g) && g.n < room.opts.rondas && !g.ok.includes(p.id) && t > (g.fase === 'listos' ? .8 : REPASO) && rnd() < .09) return { a: { listo: 1, n: g.n, ...g.eli?.id === p.id && { d: finales(room)[rnd() * 2 | 0] } }, wait: .1 };
  if (g.fase === 'resultado' && t > 1 && t < 5 && rnd() < .006) { const gano = !!g.sube[p.id]; return { a: { emo: (gano ? [0, 4, 5] : [1, 2, 3])[rnd() * 3 | 0] }, wait: .1 }; }
  const P = g.fase === 'partido' && partidoDe(g, p.id); if (g.fase === 'partido' && (!P || P.m.fin) && rnd() < .02) { const L = apostables(g, p.id, room.time); if (L.length) { const j = L[rnd() * L.length | 0].j; return { a: { ap: j[rnd() * j.length | 0], n: g.n }, wait: .1 }; } }
  return { a: P && !P.m.fin ? DEPORTES[P.d].bot(P.m, p.id, room.time, rnd, torpeza(p.id, room.round)) : null, wait: .1 };
}
export const entra = (room, id) => { ficha(room.g, id); };   // juega desde la ronda siguiente
export function sale(room, id) {
  const g = room.g, P = partidoDe(g, id); if (!P || g.fase === 'resultado') return; P.j = P.j.filter(i => i !== id); const m = P.m;
  if (P.j.length < 2 && !m) { g.P = g.P.filter(q => q !== P); if (P.j.length || !g.P.length) { if (esEspecial(P.d)) g.e--; g.n--; ronda(room, room.time, Math.random); } return; }   // aún no se jugaba: se vuelve a repartir
  if (m) { m.j = P.j; if (P.j.length < 2) Object.assign(m, { fin: true, gan: [...P.j], f: room.time }); else if ((P.d === 'tenis' || P.d === 'padel') && !m.fin && (m.v.a === id || m.v.de === id)) m.hasta = room.time + .1, m.v = { ...m.v, a: P.j[0], de: P.j[0] }; }
}
const F = Number.isFinite, S = s => typeof s === 'string' && s.length < 25;
export const sana = g => [g.n, g.ini].every(F) && FASES.includes(g.fase) && !!g.st && !!g.riv && Array.isArray(g.ant) && !!g.sube && typeof g.sube === 'object' && Object.values(g.sube).every(F) && F(g.e) && sanoDep(g.dep) && (g.eli == null || S(g.eli.id) && (g.eli.d === '' || ESPECIALES.includes(g.eli.d))) && Array.isArray(g.ok) && g.ok.length <= 40 && g.ok.every(S) && !!g.ap && typeof g.ap === 'object' && Object.keys(g.ap).length <= 40 && Object.values(g.ap).every(S) && Array.isArray(g.P) && g.P.length <= MAX / 2
  && g.P.every(P => P && !!DEPORTES[P.d] && (!P.s || Object.hasOwn(SORPRESAS, P.s)) && (P.por === undefined || S(P.por)) && Array.isArray(P.j) && P.j.length <= (esEspecial(P.d) ? MAX : 3) && P.j.every(S) && (P.m ? Array.isArray(P.m.gan) && P.m.gan.every(S) && Array.isArray(P.m.j) && P.m.j.length <= MAX && F(P.m.lim) && DEPORTES[P.d].sana(P.m) : g.fase === 'ruleta' || g.fase === 'duelo'))
  && Object.values(g.st).every(s => s && Object.keys(CERO()).every(k => k in s) && Object.keys(s).every(k => k === 'd' || k === 'u' || F(s[k])));
export const CARAS = 6, sanoFx = f => f.k === 'emo' && S(f.id) && S(f.m) && Number.isInteger(f.e) && f.e >= 0 && f.e < CARAS;   // lo único suelto son las caras; el resto se cuenta en el estado
// FINAL
const suma = (room, k) => Object.values(room.g.st).reduce((a, s) => a + (s[k] || 0), 0), de = k => (p, room) => room.g.st[p.id]?.[k];
export const resumen = room => [['canastas', 'canasta', 'canastas'], ['bolos', 'bolo derribado', 'bolos derribados'], ['golpes', 'raquetazo', 'raquetazos'], ['saltos', 'salto a la comba', 'saltos a la comba'], ['dianas', 'diana', 'dianas'], ['hoyos', 'hoyo en uno', 'hoyos en uno'], ['plenos', 'pleno', 'plenos'], ['vallas', 'valla tirada', 'vallas tiradas'], ['goles', 'gol', 'goles'], ['kilos', 'kilo levantado', 'kilos levantados'], ['jonrones', 'jonrón', 'jonrones'], ['sacudidas', 'sacudida aguantada', 'sacudidas aguantadas'], ['puertas', 'puerta fallada', 'puertas falladas'], ['echadas', 'piedra echada', 'piedras echadas']].map(([k, a, b]) => [suma(room, k), a, b]).sort((a, b) => !a[0] - !b[0]).slice(0, 3);   // primero lo que ha pasado
export const DATOS = [
  ['Rey de los bolos', de('plenos'), 1, n => `${n} ${n === 1 ? 'pleno' : 'plenos'}`],
  ['Mano caliente', de('limpias'), 3, n => `${n} canastas limpias`],
  ['Hoyo en uno', de('hoyos'), 1, n => n === 1 ? 'y sin despeinarse' : `${n} veces`],
  ['Ojo de halcón', de('dianas'), 2, n => `${n} flechas en el centro`],
  ['Muñeca de oro', de('finos'), 2, n => `${n} golpes perfectos`],
  ['Friega el canalón', de('canal'), 1, n => `${n} ${n === 1 ? 'bola' : 'bolas'} al canal`],
  ['Raqueta con agujero', de('fallos'), 3, n => `${n} bolas sin tocar`],
  ['Pesca con palo', de('agua'), 2, n => `${n} bolas al agua`],
  ['Leñador de pista', de('vallas'), 3, n => `${n} vallas por el suelo`],
  ['Pulmón de acero', de('peloteo'), 4, n => `peloteo de ${n} golpes`],
  ['Ojo clínico', de('aciertos'), 2, n => `${n} apuestas acertadas`],
  ['Pichichi', de('goles'), 3, n => `${n} goles de penalti`],
  ['Manos de pegamento', de('paradas'), 2, n => `${n} penaltis parados`],
  ['Brazo de catapulta', de('metros'), 50, n => `martillo a ${n} metros`],
  ['Aquí mando yo', de('echadas'), 1, n => `${n} ${n === 1 ? 'piedra rival echada' : 'piedras rivales echadas'}`],
  ['La saca del estadio', de('jonrones'), 2, n => `${n} jonrones`],
  ['Fuerza bruta', de('kilos'), 300, n => `${n} kilos levantados`],
  ['Domador de toros', de('sacudidas'), 8, n => `${n} sacudidas aguantadas`],
  ['Dedos de mantequilla', de('resbalones'), 3, n => `${n} resbalones en la pared`],
  ['Remata lo que otros dejan', de('semis'), 2, n => `${n} semiplenos`],
];
