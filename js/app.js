// PANTALLAS: portada, sala, marco de la partida, ajustes, ayuda e invitaciones. Común a todos los juegos: lo propio está en juego/.
import { createScene, ruleta } from './juego/fondo.js';
import { createGame } from './juego/pantalla.js';
import { guia, HELP } from './juego/textos.js';
import { SLUG, NOMBRE, INVITA } from './config.js';
import * as Room from './room.js';
import * as R from './rules.js';
import { V } from './version.js';
import { A } from './audio.js';
import { createFinal, wins } from './final.js';
import { postal } from './postal.js';
import { DEPORTES, esEspecial, BASE, NORMALES } from './juego/reglas.js';
import { NOMBRES, LEMAS } from './juego/textos.js';
import { icono } from './juego/iconos.js';
import { cab, rico } from './juego/cabeza.js';
import { createHelp } from './ayuda.js';
import { createEditor } from './editor.js';
const $ = i => document.getElementById(i), S = Room.S, Q = new URLSearchParams(location.search), body = document.body;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), say = (() => { let t; return m => { $('toast').textContent = m; $('toast').classList.add('on'); clearTimeout(t); t = setTimeout(() => $('toast').classList.remove('on'), 3200); }; })();
const buzz = p => { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(p); };
const pop = (big, sub = '', x = innerWidth / 2, y = innerHeight * .34, seg = 1.15) => { const d = document.createElement('div'); d.innerHTML = `${rico(big)}<small>${rico(sub)}</small>`; d.style.left = Math.max(90, Math.min(innerWidth - 90, x)) + 'px'; d.style.top = y + 'px'; d.style.animationDuration = seg + 's'; for (const o of [...$('pop').children]) if (!o.classList.contains('face') && Math.abs(parseFloat(o.style.top) - y) < 90) o.remove(); $('pop').append(d); setTimeout(() => d.remove(), seg * 1000 + 50); };

const sc = createScene($('c'));
let view = 'home', phase = '', secs = -1;
const feed = (t, bad) => { const li = document.createElement('li'); li.textContent = t; if (bad) li.className = 'mine'; $('feed').prepend(li); while ($('feed').children.length > 3) $('feed').lastChild.remove(); setTimeout(() => li.remove(), 4200); };
const name = id => S.room?.players.find(p => p.id === id)?.name || 'Alguien';
const juego = createGame({ box: $('juego'), S, act: Room.act.juego, me: () => S.id, mine: Room.mine, A, pop, feed, buzz, name, otroDep: () => { quit(); elegir(true); } });
const sure = (b, f) => { const t = b.textContent; let q; b.onclick = () => { clearTimeout(q); const off = () => { b.classList.remove('sure'); b.textContent = t; }; if (b.classList.contains('sure')) { off(); return f(); } b.classList.add('sure'); b.textContent = '¿Seguro? Toca otra vez'; q = setTimeout(off, 3500); }; };   // salir o terminar pide un segundo toque
const fin = createFinal({ A, me: () => S.id, host: () => S.host, tabla: () => tabla(true), otra: () => { A.enter(); Room.act.lobby(); }, sal: () => quit(), sure, buzz, postal, say });

// ---------- pantallas ----------
let count = 0, optKey = '', boardKey = '';
const waiting = t => { editor.cierra(false); listKey = $('list').innerHTML = $('opts').innerHTML = optKey = ''; $('count').textContent = '…'; $('bot').hidden = $('b-tabla').hidden = true; $('start').disabled = true; $('start').textContent = t; count = 0; };
function show(v) { view = v; if (v === 'home') { ruleta?.viste(BASE); $('deps').hidden = true; } body.dataset.v = v; body.classList.toggle('solo', S.solo); refresh(); despierta(); }
// PANTALLA ENCENDIDA mientras estás en una sala. El sistema la suelta al salir de la página: al volver se pide otra vez
let vela = null, pide = false;
async function despierta() {
  if (view === 'home') { vela?.release().catch(() => {}); vela = null; return; } if (vela || pide || document.hidden || !navigator.wakeLock) return; pide = true;
  try { const w = await navigator.wakeLock.request('screen'); w.addEventListener('release', () => { if (vela === w) vela = null; }); vela = w; if (view === 'home') despierta(); } catch {} pide = false;   // sin batería o sin permiso: se queda como siempre
}
const LAPIZ = '<svg class="lapiz" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg>';
// opciones de la sala: una fila por cada una de OPCIONES. «Otro» deja escribir un número
const cap = x => String(x)[0].toUpperCase() + String(x).slice(1);
function drawOpts(r) {
  const key = JSON.stringify([r.opts, S.host]); if (key === optKey || $('opts').querySelector('input')) return; optKey = key;
  $('opts').innerHTML = R.OPCIONES.map(o => { const v = r.opts[o.k], tx = o.txt || cap, libre = !o.valores.includes(v); return `<div><span class="micro">${esc(o.t)}</span><div class="chips">${o.valores.map((x, i) => `<button class="chip ${x === v ? 'on' : ''}" data-k="${o.k}" data-i="${i}" ${S.host ? '' : 'disabled'}>${esc(tx(x))}</button>`).join('')}${o.otro ? `<button class="chip ${libre ? 'on' : ''}" data-otro="${o.k}" ${S.host ? '' : 'disabled'}>${libre ? esc(tx(v)) : 'Otro'} ${S.host ? LAPIZ : ''}</button>` : ''}</div></div>`; }).join('') + `<div><span class="micro">Deportes</span><button class="chip dep-b" id="dep-b" aria-label="${S.host ? 'Cambiar' : 'Ver'} los deportes">${r.opts.dep.map(icono).join('')}${S.host ? LAPIZ : ''}</button></div>`;
  if (!$('deps').hidden) pintaDeps();
}
// DEPORTES de la partida: el anfitrión cambia uno por otro de su clase, así que siempre son los mismos. Los demás solo los ven
let cambia = -1; const tile = (d, a) => `<button ${a}>${icono(d)}<span>${esc(NOMBRES[d])}</span></button>`;
function deps(on) { if (on === !$('deps').hidden) return; cambia = -1; on ? A.open() : A.close(); $('deps').hidden = !on; if (on) { pintaDeps(); $('dep-x').focus({ preventScroll: true }); } }
function pintaDeps() {
  const L = S.room.opts.dep, h = S.host; if (!h) cambia = -1; const f = cambia >= 0 ? Object.keys(DEPORTES).filter(d => esEspecial(d) === cambia >= NORMALES && !L.includes(d)) : null, g = (a, b) => L.slice(a, b).map((d, i) => tile(d, h ? `data-de="${a + i}"` : 'disabled')).join('');
  $('dep-h').innerHTML = f ? `<h2>${esc(NOMBRES[L[cambia]])} por…</h2>` : '<h2>Deportes de la partida</h2>' + (h ? '<p>Toca uno para cambiarlo por otro</p>' : '<p>Los elige el anfitrión</p>');
  $('dep-l').innerHTML = f ? `<div class="deps por">${f.map(d => `<button data-por="${d}">${icono(d)}<span>${esc(NOMBRES[d])}<small>${esc(LEMAS[d])}</small></span></button>`).join('')}</div>` : `<div class="deps">${g(0, NORMALES)}</div><span class="micro">Especiales: jugáis todos</span><div class="deps dos">${g(NORMALES)}</div>`;
  $('dep-r').hidden = !!f || !h || L.every((d, i) => d === BASE[i]); $('dep-x').textContent = f ? 'Volver' : 'Listo';
}
$('deps').onclick = e => {
  if (e.target === $('deps')) return deps(false); const b = e.target.closest('button'); if (!b || !S.room) return; const L = [...S.room.opts.dep];
  if (b.id === 'dep-x') { if (cambia < 0) return deps(false); cambia = -1; A.close(); } else if (b.id === 'dep-r') { A.option(); Room.act.set('dep', [...BASE]); } else if (b.dataset.de) { cambia = +b.dataset.de; A.option(); } else if (b.dataset.por) { L[cambia] = b.dataset.por; cambia = -1; A.good(); Room.act.set('dep', L); }
  pintaDeps();
};
function otro(b) {
  const o = R.OPCIONES.find(q => q.k === b.dataset.otro), n = document.createElement('input'); Object.assign(n, { className: 'chip otro', inputMode: 'numeric', maxLength: 4, placeholder: `${o.otro.min}–${o.otro.max}`, ariaLabel: `${o.t} en ${o.otro.u}` }); b.replaceWith(n); n.focus();
  let done = false; const end = ok => { if (done) return; done = true; const t = n.value.trim(), v = +t; n.remove(); optKey = ''; if (ok && t && !(Number.isInteger(v) && v >= o.otro.min && v <= o.otro.max)) say(`Entre ${o.otro.min} y ${o.otro.max} ${o.otro.u}`); else if (ok && t) { A.option(); Room.act.set(o.k, v); } if (S.room) render(S.room); };
  n.onkeydown = e => { if (e.key === 'Enter') end(true); if (e.key === 'Escape') { e.stopPropagation(); end(false); } }; n.onblur = () => end(true);
}
// CLASIFICACIÓN DE LA SALA: suma de todas las partidas. Hay botón en la sala desde que acaba la primera, y en el final desde la segunda
let tbKey = ''; const son = (n, a, b) => `${n} ${n === 1 ? a : b}`;
function tabla(on) { if (on === !$('tabla').hidden) return; on ? A.open() : A.close(); $('tabla').hidden = !on; tbKey = ''; if (on) { pintaTabla(); $('tabla').querySelector('.game-in').scrollTop = 0; $('tb-x').focus({ preventScroll: true }); } }
function pintaTabla() {
  if ($('tabla').hidden || !S.room) return; const h = R.acumulada(S.room).map(p => `<li class="fila ${p.id === S.id ? 'yo' : ''} ${p.fuera ? 'off' : ''}" style="--c:${p.color}"><span class="pos">${p.pos}</span>${cab(p)}<span class="nom"><b>${esc(p.name)}${p.id === S.id ? ' <var class="tu">(tú)</var>' : ''}</b><small>${son(p.n, 'partida', 'partidas')}${p.fuera ? ' · Ya no está' : ''}</small></span>${wins(p.wins)}<span class="pts">${p.pts}</span></li>`).join('');
  $('tb-n').textContent = `Puntos sumados en ${son(S.room.tabla?.n || 0, 'partida', 'partidas')}`; if (h !== tbKey) $('tb-l').innerHTML = tbKey = h;
}
$('b-tabla').onclick = () => tabla(true); $('tb-x').onclick = () => tabla(false); $('tabla').onclick = e => { if (e.target === $('tabla')) tabla(false); };
// jugadores: tocando tu fila cambias tu personaje. Hasta que lo abres una vez, un aviso te lo dice
const VISTO = SLUG + '.personaje'; let visto = false; try { visto = !!localStorage.getItem(VISTO); } catch {}
const row = p => { const n = `${cab(p)}<span>${esc(p.name)}</span>`, yo = p.id === S.id; return `<li class="player-row ${yo ? 'yo' : ''} ${yo && !visto ? 'nuevo' : ''} ${p.on || p.bot ? '' : 'off'}" style="--c:${p.color}">${yo ? `<button class="yo-b" aria-label="Cambiar tu personaje, ${esc(p.name)}">${n}${LAPIZ}</button>${visto ? '' : '<b class="pista" aria-hidden="true">¡Toca y cambia tu personaje!</b>'}` : n}${wins(p.wins)}${p.id === S.hostId ? '<em class="tag">Anfitrión</em>' : p.bot ? '<em class="tag">Bot</em>' : p.on ? '' : '<em class="tag">Sin red</em>'}${S.host && !yo ? `<button class="rm" data-rm="${esc(p.id)}" aria-label="Quitar a ${esc(p.name)}">✕</button>` : ''}</li>`; };
let listKey = ''; const drawList = r => { const h = r.players.map(row).join(''); if (h !== listKey) $('list').innerHTML = listKey = h; };   // si no cambia nada no se toca, para no cortar un toque
const editor = createEditor($('pj'), {
  mine: Room.mine, room: () => S.room, look: Room.act.look, A, onClose: () => setTimeout(refresh, 400),
  name: v => { const n = R.cleanName(v); $('name').value = n; try { localStorage.setItem(SLUG + '.name', n); } catch {} Room.act.name(n); },
});
const edit = () => { if (phase !== 'lobby' || !Room.mine()) return; visto = true; try { localStorage.setItem(VISTO, 1); } catch {} drawList(S.room); editor.abre(); };
function render(r) {
  ruleta?.viste(r.opts.dep); const seated = R.seated(r); if (r.phase !== phase) { const was = phase; phase = r.phase; onPhase(was); }
  if (r.phase === 'lobby') {
    $('code').textContent = S.code; $('count').textContent = r.players.length; $('b-tabla').hidden = !r.tabla?.n; drawList(r); drawOpts(r); editor.pinta();
    $('bot').hidden = !S.host || r.players.length >= R.MAX; const few = seated.length < R.MIN; $('start').disabled = !S.host || few; $('start').textContent = !S.host ? 'Espera al anfitrión' : few ? R.MIN - seated.length > 1 ? `Faltan ${R.MIN - seated.length} jugadores` : 'Falta otro jugador' : '¡A jugar!';
    if (count && r.players.length !== count) r.players.length > count ? A.join(r.players.at(-1).bot) : A.leave(); if (r.players.length > count) $('list').scrollTop = 1e4; count = r.players.length;   // que se vea al que acaba de entrar
  } else count = 0;
  const bo = R.ranking(r).map(p => `<li class="${p.id === S.id ? 'me' : ''} ${p.on || p.bot ? '' : 'off'}" style="--c:${p.color}"><span>${esc(p.name)}${p.id === S.id ? ' (tú)' : ''}</span>${wins(p.wins)}<b>${p.score}</b></li>`).join(''); if (bo !== boardKey) $('board').innerHTML = boardKey = bo;
  drawGame(); if (r.phase === 'play' && r.g) juego.state(r);
  if (r.phase === 'end') fin.pie(); pintaTabla();
}
function onPhase(was) {
  game(false); if (phase !== 'lobby') { editor.cierra(); $('deps').hidden = true; } if (phase !== 'end') fin.para();
  if (phase === 'lobby') { juego.clear(); optKey = ''; show('lobby'); }
  if (phase === 'count' || phase === 'play') { tabla(false); settings(false); help.close(); if (phase === 'count' || was !== 'count') { secs = -1; hintKey = ''; $('big').textContent = $('pop').innerHTML = $('feed').innerHTML = ''; juego.begin(S.room); } show('play'); }
  if (phase === 'end') { settings(false); juego.clear(); $('pop').innerHTML = $('feed').innerHTML = ''; show('end'); fin.empieza(S.room); }
  A.play(phase); if (phase === 'play' && was === 'count') A.count(0);
}
Room.init({
  state: render, note: say, out: m => { phase = ''; goHome(); say(m); }, slow: () => say('El anfitrión no contesta. ¿Está bien el código?'), old: () => update(true),
  net: st => { $('net').textContent = st === 'connected' ? '' : 'Conectando…'; }, fx: f => { if (phase === 'play') juego.fx(f); }, beat: t => juego.hora?.(t),
});
// VERSIÓN: si hay otra más nueva publicada, se recarga solo (nunca en plena ronda) y vuelve a su sala. Si el viejo es el otro, se avisa.
let stale = false, asking = false, asked = -1e4;
async function update(odd) {
  if (stale || asking || performance.now() - asked < 8000) return; asking = true; asked = performance.now();
  try { const t = await (await fetch('./js/version.js', { cache: 'no-store' })).text(), n = /'(\w+)'/.exec(t)?.[1]; if (n && n !== V && sessionStorage.getItem(SLUG + '.upd') !== n) { stale = n; refresh(); } else if (odd && !S.host && !S.ok) say('El anfitrión tiene una versión antigua: que recargue la página'); } catch {} asking = false;
}
function refresh() { if (stale && (view === 'home' ? !$('name').matches(':focus') : view === 'lobby' && !editor.abierto)) { sessionStorage.setItem(SLUG + '.upd', stale); stale = false; location.reload(); } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) { update(); despierta(); } }); $('name').addEventListener('blur', () => setTimeout(refresh, 400));
function goHome() { tabla(false); editor.cierra(false); settings(false); game(false); fin.para(); juego.clear(); show('home'); A.play(''); }

// ---------- botones ----------
const nameOf = () => { const n = R.cleanName($('name').value); try { localStorage.setItem(SLUG + '.name', n); } catch {} return n; };
let invite = ''; const invited = c => { invite = c; $('v-home').classList.toggle('inv', !!c); $('name-t').textContent = c ? `Te invitan a la sala ${c}. Escribe tu nombre` : 'Escribe tu nombre'; $('create').textContent = c ? 'Entrar en la sala' : 'Crear sala'; $('own').hidden = !c; };   // con un enlace de sala, el botón grande es entrar
$('own').onclick = () => { $('incode').value = ''; invited(''); };
$('create').onclick = () => { if (invite) return $('join').requestSubmit();  A.enter(); phase = ''; Room.create(nameOf()); };
$('join').onsubmit = e => { e.preventDefault(); const c = R.cleanCode($('incode').value); if (c.length !== 5) return A.playError(), say('El código tiene 5 letras o números'); A.enter(); phase = ''; $('code').textContent = c; waiting('Buscando la sala…'); show('lobby'); Room.enter(nameOf(), c); };
$('incode').oninput = e => { e.target.value = R.cleanCode(e.target.value); };
$('start').onclick = () => { A.enter(); Room.act.start(); }; $('bot').onclick = () => Room.act.bot();
$('v-lobby').addEventListener('click', e => { const c = e.target.closest('[data-k]'), ot = e.target.closest('[data-otro]'), rm = e.target.closest('[data-rm]'); if (c) { A.option(); Room.act.set(c.dataset.k, R.OPCIONES.find(o => o.k === c.dataset.k).valores[c.dataset.i]); } if (ot) otro(ot); if (rm) Room.act.kick(rm.dataset.rm); if (e.target.closest('#dep-b')) deps(true); const yo = e.target.closest('.yo'); if (yo && !rm) edit(); });
const quit = () => { Room.quit(); phase = ''; goHome(); };
for (const b of document.querySelectorAll('[data-quit]')) b.onclick = quit;
const link = () => { const u = new URL(location.pathname, location.origin); u.searchParams.set('sala', S.code); return u.href; };
$('mesa').onclick = $('share').onclick = async () => { const text = `${INVITA} Sala ${S.code}`; try { if (navigator.share) return await navigator.share({ title: NOMBRE, text, url: link() }); await navigator.clipboard.writeText(link()); say('Enlace copiado'); } catch (e) { if (e?.name !== 'AbortError') say(link()); } };
const sndText = () => { for (const k of ['mus', 'snd']) { $(k).checked = A[k]; $('game').querySelector(`[data-snd=${k}]`).checked = A[k]; } }, mute = () => { A.toggle(); sndText(); say(A.on ? 'Con música y sonidos' : 'Todo en silencio'); }; sndText();
for (const k of ['mus', 'snd']) for (const c of [$(k), $('game').querySelector(`[data-snd=${k}]`)]) c.onchange = e => { A.set(k, e.target.checked); sndText(); };
function settings(on) { if (on === !$('settings').hidden) return; on ? A.open() : A.close(); $('settings').hidden = !on; $('leave').hidden = view !== 'lobby'; if (on) $('set-x').focus(); }
$('b-set').onclick = () => settings(true); $('set-x').onclick = () => { settings(false); $('b-set').focus(); }; $('settings').onclick = e => { if (e.target === $('settings')) settings(false); }; addEventListener('keydown', e => { if (e.key === 'Escape') settings(false); });
// ajustes en plena partida: sonido, jugadores, invitar y salir. La partida sigue detrás
let gKey = '', qrOf = '';
function game(on) { if (on === !$('game').hidden) return; on ? A.open() : A.close(); $('game').hidden = !on; gKey = ''; if (!on) return; $('game').querySelector('.game-in').scrollTop = 0; $('g-end').hidden = !S.host; $('g-code').textContent = S.code; $('g-copy').textContent = 'Copiar enlace'; drawGame(); drawQr(); $('g-x').focus({ preventScroll: true }); }
function drawGame() {
  if ($('game').hidden || !S.room) return; $('g-end').hidden = !S.host;
  const h = S.room.players.map(p => `<li class="${p.id === S.id ? 'me' : ''} ${p.on || p.bot ? '' : 'off'}" style="--c:${p.color}">${cab(p)}<span><b>${esc(p.name)}${p.id === S.id ? ' (tú)' : ''}</b><small>${p.id === S.hostId ? 'Anfitrión' : p.bot ? 'Bot' : p.on ? 'Jugando' : 'Sin red'}</small></span>${S.host && p.id !== S.id ? `<button class="btn warm" data-out="${esc(p.id)}" aria-label="Sacar a ${esc(p.name)}">Sacar</button>` : ''}</li>`).join('');
  if (h !== gKey) $('g-list').innerHTML = gKey = h;
}
function drawQr() {
  if (qrOf === S.code) return; if (!window.qrcode) { if (drawQr.asked) return; drawQr.asked = true; const s = document.createElement('script'); s.src = 'vendor/qrcode-2.0.4.js'; s.onload = drawQr; s.onerror = () => { drawQr.asked = false; s.remove(); }; document.head.append(s); return; }
  if (!S.code) return; const q = window.qrcode(0, 'M'); q.addData(link()); q.make(); $('g-qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 8, scalable: true }); qrOf = S.code;
}
$('b-game').onclick = () => game(true); $('g-x').onclick = () => game(false); $('game').onclick = e => { if (e.target === $('game')) game(false); }; addEventListener('keydown', e => { if (e.key === 'Escape') game(false); });
$('g-list').onclick = e => { const b = e.target.closest('[data-out]'); if (!b) return; if (b.classList.contains('sure')) return Room.act.kick(b.dataset.out); b.classList.add('sure'); b.textContent = '¿Seguro?'; setTimeout(() => { b.classList.remove('sure'); b.textContent = 'Sacar'; }, 3000); };
$('g-copy').onclick = async () => { try { await navigator.clipboard.writeText(link()); $('g-copy').textContent = 'Enlace copiado'; } catch { say(link()); } };
sure($('g-end'), () => Room.act.finish()); sure($('g-quit'), quit);
const help = createHelp($('info'), HELP, { onOpen: () => A.open(), onClose: () => A.close(), onStep: () => A.option() }); $('b-info').onclick = () => help.open();
{ const l = $('sobremesa'), s = l.firstElementChild, t = s.textContent; let q; const off = () => { delete l.dataset.armed; s.textContent = t; };   // sale del juego: pide un segundo toque
  l.onclick = e => { clearTimeout(q); if (l.dataset.armed) { q = setTimeout(off, 300); return; } e.preventDefault(); l.dataset.armed = 1; s.textContent = '¿Salir? Toca otra vez'; q = setTimeout(off, 3500); }; }
addEventListener('storage', e => { if (e.key === SLUG + '.snd') A.setSfx(e.newValue !== 'off'); else if (e.key === SLUG + '.mus') A.setMusic(e.newValue !== 'off'); else return; sndText(); });   // el silencio vale para todas las ventanas abiertas

// PRÁCTICA: eliges deporte y juegas contra bots, sin sala
function elegir(on) { if (on === !$('practica').hidden) return; on ? A.open() : A.close(); $('practica').hidden = !on; if (on) $('pr-x').focus({ preventScroll: true }); }
$('pr-lista').innerHTML = Object.keys(DEPORTES).map(d => `<button data-d="${d}">${icono(d)}<span>${esc(NOMBRES[d])}</span></button>`).join('');
$('solo').onclick = () => elegir(true); $('pr-x').onclick = () => elegir(false); $('g-solo').onclick = () => quit();
$('practica').onclick = e => { if (e.target === $('practica')) return elegir(false); const b = e.target.closest('[data-d]'); if (!b) return; elegir(false); A.enter(); phase = ''; Room.practica(nameOf(), b.dataset.d, esEspecial(b.dataset.d) ? 3 : 1); };
addEventListener('keydown', e => { if (e.key === 'Escape') { tabla(false); elegir(false); if (cambia >= 0) { cambia = -1; pintaDeps(); } else deps(false); } });

addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'm' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input')) mute(); });   // M: silencio total, menos al escribir

let tam = '', hintKey = '', last = performance.now(), T = 0;
function frame(dt) {
  T += dt; const r = S.room;
  if (view === 'play' && r) {
    if ((phase === 'play' || phase === 'count') && r.g) juego.frame(dt, r);
    const s = Math.ceil(r.left); if (s !== secs) { secs = s; const reloj = phase === 'play' && r.left > 0; $('time').textContent = reloj ? `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}` : ''; $('time').classList.toggle('hurry', reloj && s <= 10); if (phase === 'count') { $('big').textContent = s > 3 || s < 1 ? '' : s; if (s <= 3 && s > 0) A.count(s); } else { $('big').textContent = ''; if (reloj && s <= 10) A.hurry(s); } }
    const [t, sub, cls = ''] = guia(r, Room.mine()); if (t + sub + cls !== hintKey) { hintKey = t + sub + cls; $('hint').textContent = t; $('hint').className = cls; $('sub').textContent = sub; }
  }
  const li = sc.mundo.nivel > 1; if (li !== body.classList.contains('lite')) body.classList.toggle('lite', li);
  if (view !== 'end' && !editor.abierto || tam !== innerWidth + 'x' + innerHeight) { tam = innerWidth + 'x' + innerHeight; sc.frame(dt, T, view === 'play'); }   // con el editor abierto, o tapado por el final, el fondo no se pinta
}
function loop(n) { requestAnimationFrame(loop); const dt = Math.min(.05, (n - last) / 1000); last = n; if (dt > 0) frame(dt); }
requestAnimationFrame(loop);
self.juego = { S, A, sc, fin, juego, act: Room.act };   // para el simulador y las pruebas desde la consola

// ---------- arranque: enlace de sala, volver tras recargar y simulador ----------
try { $('name').value = Q.get('name') || localStorage.getItem(SLUG + '.name') || ''; } catch {}
const came = R.cleanCode(Q.get('sala')); if (came) { $('incode').value = came; if (came.length === 5) invited(came); }
show('home'); A.play('');
if (Q.get('crear')) Room.create(Q.get('name') || 'Ana', R.cleanCode(Q.get('crear')));
else if (Q.get('auto') && came) $('join').requestSubmit();
else { const s = Room.resume(); if (s) { $('code').textContent = s.code; waiting('Volviendo a la sala…'); show('lobby'); } }
