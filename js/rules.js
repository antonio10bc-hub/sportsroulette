// SALA: reglas comunes, sin DOM ni red. Lo propio del juego está en juego/reglas.js; aquí solo se le llama.
// El anfitrión aplica todo esto; los demás solo le cuentan lo que hacen.
import * as J from './juego/reglas.js';
import { ponAspecto, sanoAspecto } from './juego/aspecto.js';
export const { MIN, MAX, OPCIONES } = J;
export const COLORS = ['#ff6b57', '#4f9fe8', '#ffcf6e', '#7cc56c', '#b78af0', '#ff9ec4', '#3fc4b4', '#ff9a3c', '#a8b4c4', '#c98a5a',
  '#d4e157', '#8c9eff', '#f48fb1', '#80deea', '#bcaaa4', '#ffab91', '#aed581', '#ce93d8', '#ffe082', '#90a4ae',
  '#ec6fd0', '#8fe3b8', '#bfae4a', '#ece6da'];
if (MAX > COLORS.length) throw new Error('Faltan colores para tantos jugadores');
const CUENTA = J.CUENTA ?? 3.6;

export const cleanName = s => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14) || 'Jugador';
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';   // sin las que se confunden al dictarlo
export const newCode = (rnd = Math.random) => Array.from({ length: 5 }, () => ABC[rnd() * ABC.length | 0]).join('');
export const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

const okOpt = (o, v) => o.valores.includes(v) || !!o.otro && Number.isInteger(v) && v >= o.otro.min && v <= o.otro.max;
export const newRoom = () => ({ phase: 'lobby', opts: { ...Object.fromEntries(OPCIONES.map(o => [o.k, o.valor])), dep: [...J.BASE] }, left: 0, term: 1, rev: 0, round: 0, time: 0, after: 0, players: [], g: null, tabla: { n: 0, L: [] } });
export const find = (room, id) => room.players.find(p => p.id === id);
export const seated = room => room.players.filter(p => p.on || p.bot);
export const ranking = room => [...room.players].sort((a, b) => b.score - a.score);
export const tied = room => { const m = Math.max(...room.players.map(p => p.score)); return m > 0 ? room.players.filter(p => p.score === m) : []; };   // quien gana, o quienes empatan arriba
export function setOpt(room, k, v) { if (k === 'dep') { if (room.phase !== 'lobby' || !J.sanoDep(v)) return false; room.opts.dep = [...v]; return true; } const o = OPCIONES.find(q => q.k === k); if (room.phase !== 'lobby' || !o || !okOpt(o, v)) return false; room.opts[k] = v; return true; }

// el aspecto de alguien: el color solo si está libre; lo que no valga se ignora
export function viste(room, p, a) { if (!a || typeof a !== 'object') return; if (COLORS.includes(a.color) && !room.players.some(q => q !== p && q.color === a.color)) p.color = a.color; ponAspecto(p, a); }
export function join(room, id, name, bot = false, look = null) {
  const old = find(room, id); if (old) { old.on = true; old.name = cleanName(name); if (room.phase === 'lobby') viste(room, old, look); return old; }
  if (room.players.length >= MAX) return null;
  const color = COLORS.find(c => !room.players.some(p => p.color === c));
  const p = { id, name: cleanName(name), color, score: 0, on: true, bot, wins: room.tabla?.L.find(e => e.id === id)?.wins || 0 }; room.players.push(p); viste(room, p, look); if (room.g) J.entra?.(room, id); return p;
}
export const addBot = room => { const free = J.BOTS.filter(b => !room.players.some(p => p.name === b)); return join(room, 'bot-' + Math.random().toString(36).slice(2, 8), free[Math.random() * free.length | 0] || 'Bot ' + (room.players.length + 1), true); };
export const leave = (room, id) => { if (room.tabla && find(room, id)?.bot) room.tabla.L = room.tabla.L.filter(e => e.id !== id); room.players = room.players.filter(p => p.id !== id); if (room.g) J.sale?.(room, id); };
export function start(room) {
  room.players = seated(room); if (room.players.length < MIN) return false;
  for (const p of room.players) p.score = 0;
  Object.assign(room, { phase: 'count', left: CUENTA, round: room.round + 1, time: 0, after: 0 }); room.g = J.nueva(room); return true;
}
// CLASIFICACIÓN DE LA SALA: lo que suma cada uno entre todas las partidas. Quien se va conserva lo suyo por si vuelve (los bots no). Si nadie ha puntuado, esa partida no cuenta
const orden = (a, b) => b.pts - a.pts || b.wins - a.wins;
function apunta(room) {
  if (!room.players.some(p => p.score > 0)) return; const t = room.tabla ||= { n: 0, L: [] }; t.n++;
  for (const p of room.players) { let e = t.L.find(q => q.id === p.id); if (!e) t.L.push(e = { id: p.id, pts: 0, n: 0 }); e.pts += p.score; e.n++; Object.assign(e, { name: p.name, color: p.color, wins: p.wins }); ponAspecto(e, p); }
  if (t.L.length > MAX) t.L = t.L.sort((a, b) => !!find(room, b.id) - !!find(room, a.id) || orden(a, b)).slice(0, MAX);   // si no caben, salen primero los que ya no están
}
export const acumulada = room => (room.tabla?.L || []).map(e => { const p = find(room, e.id); return { ...e, ...p && { ...p, wins: e.wins }, fuera: !p }; }).sort(orden).map((e, i, L) => ({ ...e, pos: 1 + L.filter(q => orden(q, e) < 0).length }));   // nombre y aspecto, los de ahora
export function finish(room) {   // se acabó: por tiempo, por reglas o porque el anfitrión la da por terminada
  if (room.phase !== 'count' && room.phase !== 'play') return false;
  for (const p of tied(room)) p.wins++; apunta(room);
  room.phase = 'end'; room.left = room.after = 0; return true;
}
export function toLobby(room) { room.phase = 'lobby'; room.g = null; }
// un paso del reloj. ch: hay que contarlo · fx: avisos sueltos (sonidos, frases) para todos
export function tick(room, dt, rnd = Math.random) {
  const out = { ch: false, fx: [] }; if (room.phase === 'end') room.after += dt;   // reloj del final, igual para todos
  if (room.phase === 'count') { room.left -= dt; if (room.left <= 0) { const d = J.duracion(room); Object.assign(room, { phase: 'play', left: d || 0 }); out.ch = true; } return out; }
  if (room.phase !== 'play') return out; room.time += dt;
  const r = J.tick(room, dt, rnd) || {}; out.ch = !!r.ch; out.fx = r.fx || [];
  if (J.duracion(room)) { room.left -= dt; if (room.left <= 0) r.fin = true; } if (r.fin && finish(room)) out.ch = true; return out;
}
// lo que hace un jugador. Devuelve null si no vale, o { fx: [...] }
export function action(room, id, a, now) { const p = find(room, id); return room.phase === 'play' && p && a && typeof a === 'object' ? J.accion(room, p, a, now) || null : null; }
export const botTurn = (room, p, rnd = Math.random) => J.bot(room, p, rnd);
// final: las cifras de «Así ha ido» (cuatro como mucho) y «Lo más destacado» (cinco). En lo destacado solo sale quien sobresale: con más de dos empatados no hay dato
export const resumen = room => { const m = Math.max(1, Math.round(room.time / 60)); return [...J.resumen(room), [m, 'minuto de partida', 'minutos de partida']].slice(0, 4); };
export function destacados(room) {
  const L = room.players, out = []; for (const [t, f, min, di] of J.DATOS) { const x = L.map(p => f(p, room) || 0), m = Math.max(...x), q = L.filter((p, i) => x[i] === m); if (m >= min && q.length <= 2 && q.length < L.length) out.push({ t, n: q.map(p => p.name).join(' y '), p: q, d: di(m) }); }
  return out.slice(0, 5);
}
// lo que llega por la red es de fuera: solo se acepta una sala con pinta de sala
export function sane(r) {
  return !!r && typeof r === 'object' && ['lobby', 'count', 'play', 'end'].includes(r.phase) && !!r.opts && OPCIONES.every(o => okOpt(o, r.opts[o.k])) && J.sanoDep(r.opts.dep) && [r.left, r.term, r.rev, r.round, r.time, r.after].every(Number.isFinite)
    && Array.isArray(r.players) && r.players.length <= MAX && r.players.every(p => p && typeof p.id === 'string' && /^[\w-]{1,24}$/.test(p.id) && typeof p.name === 'string' && p.name.length <= 14 && COLORS.includes(p.color) && sanoAspecto(p) && Number.isFinite(p.score) && Number.isFinite(p.wins))
    && (r.tabla === undefined || !!r.tabla && Number.isInteger(r.tabla.n) && Array.isArray(r.tabla.L) && r.tabla.L.length <= MAX && r.tabla.L.every(e => e && typeof e.id === 'string' && typeof e.name === 'string' && e.name.length <= 14 && COLORS.includes(e.color) && sanoAspecto(e) && [e.pts, e.n, e.wins].every(Number.isFinite)))
    && (r.g === null ? r.phase === 'lobby' : !!r.g && typeof r.g === 'object' && J.sana(r.g));
}
export const saneFx = f => !!f && typeof f === 'object' && !!J.sanoFx(f);
