// DIRECTOR de la partida: lleva a cada móvil por ruleta → duelo → partido → resultado, a la misma hora en todos.
import { mundo, ruleta } from './fondo.js';
import { DUR, REPASO, PLANTON, premio, apostables, acierta, conMini, espera, faltan, esEspecial, finales } from './reglas.js';
import { vistaBolos } from './vista-bolos.js';
import { vistaTenis, vistaPadel } from './vista-tenis.js';
import { vistaArco } from './vista-arco.js';
import { vistaBaloncesto } from './vista-baloncesto.js';
import { vistaGolf } from './vista-golf.js';
import { vistaComba } from './vista-comba.js';
import { vistaVallas } from './vista-vallas.js';
import { vistaPenaltis } from './vista-penaltis.js';
import { vistaMartillo } from './vista-martillo.js';
import { vistaCurling } from './vista-curling.js';
import { vistaBeisbol } from './vista-beisbol.js';
import { vistaHalterofilia } from './vista-halterofilia.js';
import { vistaEslalon } from './vista-eslalon.js';
import { vistaToro } from './vista-toro.js';
import { vistaEscalada } from './vista-escalada.js';
import { createRepaso } from './repaso.js';
import { createMano } from './mano.js';
import { createCaras } from './caras.js';
import { OJO, TIC } from './dibujo.js';
import { icono } from './iconos.js';
import { cab, conCab, marca, rico } from './cabeza.js';
import { NOMBRES, LEMAS, HAZ, SORPRESA, dice } from './textos.js';
const FRENTE = ['tenis', 'padel', 'penaltis'];   // enfrentados: tú a un lado y el rival al otro, no hay confusión
const VISTAS = { bolos: vistaBolos, tenis: vistaTenis, padel: vistaPadel, arco: vistaArco, baloncesto: vistaBaloncesto, golf: vistaGolf, comba: vistaComba, vallas: vistaVallas, penaltis: vistaPenaltis, martillo: vistaMartillo, curling: vistaCurling, beisbol: vistaBeisbol, halterofilia: vistaHalterofilia, eslalon: vistaEslalon, toro: vistaToro, escalada: vistaEscalada }, PROPIOS = ['vallas', 'penaltis', 'martillo', 'curling', 'halterofilia', 'eslalon', 'escalada'], TINTE = ['#ff5d8f', '#2fb5e8', '#8ed23f', '#ffb020', '#a06bff'], LEER = { golf: 2.6, penaltis: 2, martillo: 2, curling: 2 }, GIRO = [1, 4.4], RIVAL = [4.7, 6.2], MINI = [4.9, 6.9], quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
// PROPIOS: avisan ellos de que ya sabes hacer el gesto; en los demás vale con mandar una jugada
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// RELOJ común: cada mensaje trae la hora del anfitrión; el que menos ha tardado en llegar es el que manda
function createReloj() { let L = [], v = null, u = 0; const ya = () => performance.now() / 1000; return {
  hora(t) { const o = ya() - t; if (L.length && Math.abs(o - Math.min(...L)) > 1.5) { L = []; v = null; } L.push(o); if (L.length > 14) L.shift(); if (v === null) v = o; }, reinicia() { L = []; v = null; },
  get t() { if (v === null) return 0; const n = ya(), m = Math.min(...L); v += (m - v) * Math.min(1, (n - u) * 4); u = n; return n - v; } }; }

export function createGame({ box: raiz, act, me, A, pop, buzz, S, otroDep }) {
  const box = document.createElement('div'); box.className = 'sr-capa'; raiz.append(box); const mano = createMano(); raiz.append(mano.e);
  const reloj = createReloj(); let r = null, clave = '', vista = null, P = null, mio = false, hechos = {}, cierre = 0, mirar = 0, firma = '', firmaH = '', hudT = 0, repaso = null, viendo = '', firmaL = '';
  const jug = id => r?.players.find(p => p.id === id) || { id, name: 'Alguien', color: '#a8b4c4', score: 0 }, $$ = s => box.querySelector(s), una = (k, f) => { if (!hechos[k]) { hechos[k] = 1; f(); } };
  const caras = createCaras({ raiz, act, me, jug, A, buzz, partido: () => r?.g?.fase === 'partido' ? P : null });
  const esp = () => !!P && esEspecial(P.d), tinte = () => esp() ? '#ffc52e' : TINTE[Math.max(0, r.g.P.indexOf(P)) % 5], quita = () => { mundo.clima(''); mundo.vacio(false); if (vista) { mundo.actores.remove(vista.G); vista.G.traverse(o => o.geometry?.dispose()); vista = null; } };
  const nom = id => esc(id === me() ? 'Tú' : jug(id).name), tu = id => id === me() ? '<var class="tu">(tú)</var>' : '';
  function elige(i) { P = r.g.P[i] || null; mio = !!P && P.j.includes(me()); }
  function monta() { quita(); if (!P) return; vista = VISTAS[P.d]({ mundo, ids: [...P.j], yo: me(), jug, A, pop: (a, b, x, y) => pop(a, b, x, y, LEER[P?.d]), buzz, s: P.s, act: a => { if (!a.fallo && P && !PROPIOS.includes(P.d)) mano.hecho(P.d); act(a); }, hecho: id => mano.hecho(P.d, id) }); mundo.pon(P.d + (P.s === 'hielo' || P.s === 'luna' ? P.s : ''), P.j.length); mundo.clima(P.s); mundo.alRayo = () => A.trueno(); if (mio) vista.C[me()]?.u.tuyo(); }
  const marcador = () => { const u = vista?.hud?.(mano.avance) || ''; if (u !== firmaH && performance.now() - hudT > 45) { firmaH = u; hudT = performance.now(); const e = $$('.sr-hud'); if (e) e.innerHTML = u; } const h = P && vista && !esp() ? P.j.map(id => { const m = vista.turno(id); return `<li class="${id === me() ? 'me' : ''}" style="--c:${jug(id).color}">${cab(jug(id))}<span>${esc(jug(id).name)}${tu(id)}</span>${vista.nota?.(id) ? `<small>${vista.nota(id)}</small>` : m >= 0 ? `<i>${Array.from({ length: vista.turnos || 3 }, (_, k) => `<u class="${k < m ? 'ya' : ''}"></u>`).join('')}</i>` : ''}<b>${vista.puntos(id)}</b></li>`; }).join('') + (P.s ? `<li class="sor"><span>${SORPRESA[P.s][0]}</span></li>` : '') : ''; if (h !== firma) { firma = h; const e = $$('.sr-marc'); if (e) e.innerHTML = h; } };

  // CONFIRMAR: la ronda no empieza hasta que lo dicen todos
  const lista = L => { const n = L.map(marca); return n.length < 2 ? n[0] || '' : n.length < 4 ? n.slice(0, -1).join(', ') + ' y ' + n.at(-1) : `${n.slice(0, 2).join(', ')} y ${n.length - 2} más`; };
  function listos(t) {
    const g = r.g, b = $$('.sr-listo'); if (!b) return; const F = faltan(r), yo = !g.ok.includes(me()), solo = !yo && F.length && t > PLANTON, el = g.fase === 'resultado' && !g.pr && g.n === r.opts.rondas - 1 ? g.eli : null, k = `${yo}${solo}${el?.d}${F.map(p => p.id)}`; b.hidden = g.fase === 'resultado' && t < 2.6; if (k === firmaL) return; const antes = firmaL; firmaL = k;
    b.className = 'sr-listo' + (yo ? '' : ' ya') + (g.pr ? ' pr' : yo && el?.id === me() ? ' eli' : ''); b.innerHTML = g.pr ? yo ? '<button class="btn warm" data-otro-dep>Otro deporte</button><button class="btn gold">Otra vez</button>' : '<p>¡Allá vamos!</p>' : yo && el?.id === me() ? `<small>Vas último: tú eliges la final</small>${finales(r).map(d => `<button class="btn gold" data-final="${d}">${icono(d)}${NOMBRES[d]}</button>`).join('')}` : yo ? `<button class="btn gold">¡A por la ronda ${g.n + 1}!</button><small>${el ? `${conCab(jug(el.id))} va último y ${el.d ? 'ya ha elegido' : 'elige'} la final` : F.length > 1 ? 'Empieza al confirmar todos' : 'Solo faltas tú'}</small>` : `<p>${F.length ? `Falta${F.length > 1 ? 'n' : ''} ${rico(lista(F))}` : '¡Allá vamos!'}</p>${solo ? '<button class="btn warm">Seguir sin esperar</button>' : ''}`;
    for (const li of box.querySelectorAll('[data-id]')) { const ok = g.ok.includes(li.dataset.id); if (ok && !li.classList.contains('ok')) { li.classList.add('ok'); li.insertAdjacentHTML('beforeend', TIC); if (antes) A.listo(g.ok.length); } }
  }
  // la mano pulsa el botón hasta que confirmas. Con dos finales para elegir, va de uno a otro
  let boton = null, sitio = null, medido = 0;
  function invita(dt, t) {
    const L = t > (r.g.fase === 'resultado' ? 3.2 : .9) && !r.g.ok.includes(me()) ? box.querySelectorAll('.sr-listo:not([hidden]) .gold') : [], b = L[Math.floor(t / 2.8) % L.length] || null, n = performance.now();
    if (b !== boton || n - medido > 400) { boton?.classList.remove('pulsa'); boton = b; medido = n; const q = b?.getBoundingClientRect(); sitio = q && { k: 'toca', x: q.right - (L.length > 1 ? 8 : 28), y: q.top + q.height * .42, dur: 1.4, urge: true, fijo: true, id: b.dataset.final || 'ok' }; }
    mano.frame('listo', sitio, dt); boton?.classList.toggle('pulsa', mano.pulsa);
  }
  raiz.addEventListener('click', e => { const b = e.target.closest('.sr-listo button'); if (!b || !r?.g || !espera(r.g)) return; if ('otroDep' in b.dataset) return otroDep(); if (r.g.ok.includes(me())) return act({ listo: 2 }); A.enter(); buzz(20); act({ listo: 1, n: r.g.n, ...b.dataset.final && { d: b.dataset.final } }); });
  // MIRANDO: franjas de cine, colores apagados y un rótulo con el ojo. txt vacío = estás jugando
  function mirando(txt) {
    if (txt === viendo) return; const cambia = !txt !== !viendo; viendo = txt; let e = $$('.sr-mira'); if (cambia) { mundo.apaga(txt ? 1 : 0); $$('.sr-marco')?.classList.toggle('mira', !!txt); if (!txt) return e?.remove(); if (r.g.fase === 'partido') A.recoloca(); }
    if (!e) { e = document.createElement('div'); e.className = 'sr-mira'; box.append(e); } e.innerHTML = `${OJO}<div><b>Estás mirando</b><small>${rico(txt)}</small></div>`;
  }
  // APOSTAR: mientras miras a otros, eliges quién crees que gana
  let firmaA = '';
  function apuesta(T) {
    let e = $$('.sr-apu'); const g = r.g, mia = g.ap[me()], abre = !mio && !!P && apostables(g, me(), T).includes(P), tarde = !abre && !mia && !mio && !!P?.m && !esEspecial(P.d), ve = !mio && !!P && !P.m?.fin && (abre || tarde || mia && P.j.includes(mia)), k = ve ? `${abre}${tarde}${mia}${P.j}` : ''; if (k === firmaA && !!e === ve) return; firmaA = k; if (!ve) return e?.remove();
    if (!e) { e = document.createElement('div'); e.className = 'sr-apu'; box.append(e); } e.innerHTML = abre ? `<b>Apuesta mientras esperas</b><div>${P.j.map(id => `<button data-ap="${esc(id)}" style="--c:${jug(id).color}">${conCab(jug(id))}</button>`).join('')}</div><small>Toca quién crees que va a ganar: +1 punto</small>` : `<b>${mia ? `Has apostado por ${conCab(jug(mia))}` : 'Ya no se puede apostar'}</b>`;
  }
  raiz.addEventListener('click', e => { const b = e.target.closest('[data-ap]'); if (!b || !r?.g) return; A.option(); buzz(20); act({ ap: b.dataset.ap, n: r.g.n }); });
  const quien = () => esp() ? 'Entras en la próxima ronda' : lista(P.j.map(jug)).replace(/, | y /g, ' contra ');

  function fase(f, tarde) {   // entra en una fase. tarde: ya iba empezada (acabas de llegar)
    ruleta.mini.G.visible = false; hechos = {}; firma = firmaH = firmaL = viendo = ''; mundo.apaga(0); mano.empieza(); mundo.vacio(false); caras.ve(f !== 'duelo' && f !== 'ruleta'); if (f !== 'partido') repaso = null; dice.t = dice.s = ''; const g = r.g; if (f !== 'partido') cierre = mirar = 0;
    if (f === 'listos') { quita(); P = null; mundo.pon('plaza', 0); box.innerHTML = `<div class="sr-ronda"><small>Ronda</small><b>1</b><small>de ${r.opts.rondas}</small></div><ul class="sr-gente">${r.players.map((p, i) => `<li data-id="${p.id}" class="${p.id === me() ? 'me' : ''}" style="--c:${p.color};--i:${i}">${conCab(p)}${tu(p.id)}</li>`).join('')}</ul><div class="sr-listo"></div>`; }
    if (f === 'ruleta') { elige(g.P.findIndex(p => p.j.includes(me()))); quita(); mundo.pon('plaza', 0); box.innerHTML = `<div class="sr-ronda"><small>Ronda</small><b>${g.n}</b><small>de ${r.opts.rondas}</small></div><div class="sr-rival" hidden></div><div class="sr-vamos"><b>${g.n === r.opts.rondas ? '¡Última ronda!' : `Ronda ${g.n}`}</b><span>¡Vamos!</span></div>`; $$('.sr-ronda').hidden = true; }
    if (f === 'duelo') { if (!P || !g.P.includes(P)) elige(Math.max(0, g.P.findIndex(p => p.j.includes(me())))); monta(); duelo(); }
    if (f === 'partido') { if (!P || !vista) { elige(Math.max(0, g.P.findIndex(p => p.j.includes(me())))); monta(); } else { const i = g.P.findIndex(p => p.j.join() === P.j.join()); if (i >= 0) P = g.P[i]; } box.innerHTML = `<div class="sr-marco" style="--tin:${tinte()}"></div><ul class="sr-marc"></ul><div class="sr-hud"></div>`; A.pista(esp() ? 'especial' : 'game'); if (!tarde) { A.pito(); pop('¡Ya!', ''); if (mio) vista?.C[me()]?.u.enfoca(); } }
    if (f === 'resultado') resultado(tarde);
  }
  // PREVIA: en el campo aún vacío, quién juega, a qué y cómo se gana
  const ficha = () => `<div class="sr-dep">${icono(P.d)}<b>${NOMBRES[P.d]}</b><small>${LEMAS[P.d]}</small>${P.s ? `<small class="cambio"><i>${SORPRESA[P.s][0]}</i>${SORPRESA[P.s][1]}</small>` : ''}</div>`;
  function duelo() {
    if (!P) { box.innerHTML = ''; return; }
    if (esp()) { box.innerHTML = `<div class="sr-marco" style="--tin:${tinte()}"></div><div class="sr-duelo todos" style="--tin:${tinte()}"><div class="sr-arriba"><div class="sr-tira der" style="--c:#6a45b8"><b>¡Todos juegan!</b></div><ul>${P.j.map((id, i) => `<li class="${id === me() ? 'me' : ''}" style="--c:${jug(id).color};--i:${i}">${conCab(jug(id))}${tu(id)}</li>`).join('')}</ul></div><div class="sr-abajo">${ficha()}</div></div>`; return; }
    const o = mio ? P.j.filter(i => i !== me()) : P.j.slice(1), yo = mio ? me() : P.j[0], tira = (id, c) => `<div class="sr-tira ${c}" style="--c:${jug(id).color}">${cab(jug(id))}<b>${esc(jug(id).name)}</b>${tu(id)}</div>`;
    box.innerHTML = `<div class="sr-marco" style="--tin:${tinte()}"></div><div class="sr-duelo n${P.j.length}" style="--tin:${tinte()}"><div class="sr-arriba">${o.map((id, i) => tira(id, i % 2 ? 'izq' : 'der')).join('')}</div><div class="sr-medio">${ficha()}</div><div class="sr-abajo">${tira(yo, 'izq')}</div></div>`;
  }
  function resultado(tarde) {
    const g = r.g, ult = g.n >= r.opts.rondas, gan = P?.m?.gan || [], M = g.P.find(p => p.j.includes(me())), mg = M?.m?.gan || [], yo = mg.includes(me()), n = g.sube[me()] || 0; A.pista('game');
    // el título habla siempre de tu partido; debajo, como mucho una línea: la apuesta o, si no, quién ha ganado
    const ganan = (G, que) => !G.length ? '' : `${lista(G.map(jug))} ${G.length > 1 ? 'empatan' : 'gana'}${que}`, otro = !!M && M.j.join() !== P?.j.join();
    const t = !M ? !P ? '' : gan.length > 1 ? 'Empate' : `Gana ${marca(jug(gan[0]))}` : yo ? mg.length > 1 ? '¡Empate!' : '¡Ganas!' : M.m?.seg?.includes(me()) ? '¡Segundo!' : 'Has perdido';
    const sub = g.ap[me()] ? !acierta(g, me()) ? 'Apuesta fallada' : 'Apuesta acertada: +1 punto' : !M ? '' : !yo ? ganan(mg, otro ? ' tu partido' : '') : otro ? ganan(gan, ' el otro partido') : '';
    vista?.final(gan); if (mio && !tarde) { yo ? A.pleno() : n ? A.great() : A.bad(); buzz(yo ? [60, 40, 60, 40, 160] : 60); }
    box.innerHTML = `<div class="sr-fin ${n ? 'si' : ''}"><b>${rico(t)}</b>${sub ? `<small>${rico(sub)}</small>` : ''}</div>`; repaso = createRepaso({ box, jug: r.players, sube: g.sube, yo: me(), titulo: g.pr ? 'Práctica' : ult ? 'Última ronda' : `Ronda ${g.n} de ${r.opts.rondas}`, A, buzz, quieto: quieto || tarde }); if (!ult) { const b = document.createElement('div'); b.className = 'sr-listo'; b.hidden = true; box.append(b); $$('.sr-tabla').classList.add('con'); }
    if (yo && vista) { const c = vista.C[me()]?.u.G.position; if (c) mundo.chispas(c.x, 2.6, c.z, 90, 7, [0xffcf6e, 0xff6b57, 0x4fc3e8, 0x7cc56c, 0xffffff], .2, true); }
  }
  // cada fotograma según la fase; t: segundos dentro de ella
  const F = {
    listos(dt, t) { const alto = innerHeight > innerWidth; ruleta.G.visible = true; ruleta.G.scale.setScalar(1); ruleta.pon(t * .35); ruleta.frame(dt); mundo.mira(0, alto ? 4.6 : 4, alto ? 15 : 10.5, 0, alto ? 2.2 : 3.6, 0, 1.6); listos(t); invita(dt, t); },
    ruleta(dt, t) {
      const alto0 = innerHeight > innerWidth; if (t < DUR.intro) { ruleta.G.visible = false; una('hola', () => A.turn()); if (t > 1.4) una('vamos', () => A.enter()); mundo.mira(0, alto0 ? 4.6 : 4, alto0 ? 15 : 10.5, 0, alto0 ? 3.2 : 3.6, 0, 2.5); return; }   // primero, el escenario vacío y la ronda; luego sale la ruleta
      t -= DUR.intro; una('sale', () => { $$('.sr-vamos')?.remove(); const c = $$('.sr-ronda'); if (c) c.hidden = false; A.drop(); });
      const g = r.g, k = Math.max(0, Math.min(1, (t - GIRO[0]) / (GIRO[1] - GIRO[0]))), alto = innerHeight > innerWidth, e = $$('.sr-rival'); ruleta.G.visible = true; const z = Math.min(1, t / .35); ruleta.G.scale.setScalar(Math.max(.001, z * (1 + Math.sin(z * Math.PI) * .18)));
      if (P && t > GIRO[0] - .05) { if (ruleta.gira(esp() ? 'especial' : P.d, g.n * 3 + r.round, k) && k < 1) A.tic(k); } ruleta.frame(dt);
      mundo.mira(0, alto ? 4.6 : 4, alto ? 15 - k * 2.4 : 10.5, 0, alto ? 3.2 : 3.6, 0, 2.5); if (k >= 1) una('dep', () => { if (!P) return; if (esp()) { A.pleno(); mundo.golpe(1.1); mundo.destello(.7); mundo.chispas(0, 4.5, 1, 110, 9, [0xffcf6e, 0xffffff, 0xb78af0, 0xff9ec4], .24, true); pop('¡Ronda especial!', g.n === r.opts.rondas ? 'La última vale doble' : '', innerWidth / 2, innerHeight * .24); } else { A.great(); mundo.golpe(.5); mundo.destello(.35); mundo.chispas(0, 4, 0, 40, 6, [0xffcf6e, 0xffffff, 0xff6b57], .18); } });
      if (!P) { dice.t = 'Espera un momento'; dice.s = 'Entras en la próxima ronda'; return; }
      const con = conMini(g), MI = esp() ? MINI.map(x => x + 3.2) : MINI, RV = con && !esp() ? RIVAL.map(x => x + DUR.mini) : RIVAL;
      if (con && e && t > MI[0] - .3 && (esp() || t < RV[0])) {   // la pequeña: ¿partida normal o con cambio? En las especiales sale después de saber cuál toca
        const M = ruleta.mini, u = Math.max(0, Math.min(1, (t - MI[0]) / (MI[1] - MI[0]))), z = Math.min(1, (t - MI[0] + .3) / .3); if (!M.G.visible) { M.G.visible = true; A.drop(); } M.G.scale.setScalar(Math.max(.01, z * (1 + Math.sin(z * Math.PI) * .25))); if (M.gira(!!P.s, g.n * 7 + r.round + g.P.indexOf(P) * 3, u) && u < 1) A.tic(u);
        const v = u < 1 ? M.lado : 'fin'; e.hidden = false; if (e.dataset.m !== String(v)) { e.dataset.m = v; e.classList.toggle('ya', u >= 1); e.style.setProperty('--tin', P.s ? '#d6337c' : '#4f9fe8'); const c = u < 1 ? M.lado : P.s; e.innerHTML = `<small>${NOMBRES[P.d]}</small><b class="esp" style="background:${c ? '#d6337c' : '#4f9fe8'}">${u < 1 ? c ? 'Cambio especial' : 'Partida normal' : c ? SORPRESA[c][0] : 'Partida normal'}</b>${u < 1 ? '' : `<small>${c ? SORPRESA[c][1] : 'Sin cambios'}</small>`}`; }
        if (u >= 1) una('mini', () => { buzz(20); if (P.s) { mundo.alRayo = () => A.trueno(); mundo.clima(P.s); A.great(); mundo.golpe(.5); mundo.destello(.35); mundo.chispas(0, 2.5, .8, 40, 6, [0xffcf6e, 0xffffff, 0xf0559b], .18); pop('¡Cambio especial!', '', innerWidth / 2, innerHeight * .24); } else A.good(); });
      } else if (con && !esp() && t >= RV[0]) una('quita', () => { ruleta.mini.G.visible = false; e?.classList.remove('ya'); });
      if (t > RV[0] && e && !(con && esp() && t > MI[0] - .3)) { e.hidden = false; const q = Math.min(1, (t - RV[0]) / (RV[1] - RV[0])), o = mio ? P.j.filter(i => i !== me()) : P.j; if (q < 1) { const L = r.players.filter(p => p.id !== me()), i = Math.floor((1 - (1 - q) ** 2) * 13), p = L[i % L.length];
        if (esp()) { if (e.dataset.i !== String(i)) { e.dataset.i = i; A.tic(q); const d = finales(r)[i % 2]; e.innerHTML = `<small>${P.por ? P.por === me() ? 'La final que has elegido' : `La final que elige ${conCab(jug(P.por))}` : 'Ronda especial'}</small><b class="esp">${icono(d)}${NOMBRES[d]}</b>`; } return; } if (e.dataset.i !== String(i)) { e.dataset.i = i; A.tic(q); e.innerHTML = `<small>${NOMBRES[P.d]} contra</small><b style="--c:${p.color}">${conCab(p)}</b>`; } } else una('riv', () => { e.classList.add('ya'); e.style.setProperty('--tin', tinte()); const cae = esp() && !con && P.s; if (cae) mundo.clima(P.s); e.innerHTML = esp() ? `<small>${P.por ? P.por === me() ? 'Has elegido tú' : `Ha elegido ${conCab(jug(P.por))}` : 'Ronda especial: jugáis todos'}</small><b class="esp">${icono(P.d)}${NOMBRES[P.d]}</b><small>${P.j.length > 2 ? `${premio(g, r.opts.rondas, P)[0]} puntos al primero, ${premio(g, r.opts.rondas, P)[1]} al segundo` : `Vale ${premio(g, r.opts.rondas, P)[0]} puntos`}</small>${cae ? `<small class="sor">${SORPRESA[P.s][0]}: ${SORPRESA[P.s][1].toLowerCase()}</small>` : ''}` : mio ? `<small>${NOMBRES[P.d]} contra</small>${o.map(i => `<b style="--c:${jug(i).color}">${conCab(jug(i))}</b>`).join('')}${P.s ? `<small class="sor">${SORPRESA[P.s][0]}: ${SORPRESA[P.s][1].toLowerCase()}</small>` : ''}` : `<small>${NOMBRES[P.d]}</small>${o.map(i => `<b style="--c:${jug(i).color}">${conCab(jug(i))}</b>`).join('')}`; A.turn(); buzz(mio ? [30, 40, 80] : 20); }); }
    },
    duelo(dt, t) {
      ruleta.G.visible = false; if (!vista) return; const d = t - DUR.previa; vista.frame(dt, -1);
      if (d < 0) { mundo.vacio(true); vista.G.visible = false; mundo.mira(Math.sin(t * .5) * 3, 11, 21, 0, 0, 0, 3); return; }
      una('cae', () => { mundo.vacio(false); A.drop(); mundo.golpe(.3); $$('.sr-duelo')?.classList.add('fuera'); }); vista.G.visible = true; vista.G.position.y = Math.max(0, (.45 - d) * 14);
      mundo.mira(...vista.camara(t < DUR.duelo - 1 ? 'cara' : 'juego'));
    },
    partido(dt, t, T) {
      if (mio && vista) vista.C[me()]?.u.marca(!FRENTE.includes(P.d) && !P.m?.fin);   // el reborde, solo cuando hay otros a tu lado jugando a la vez
      ruleta.G.visible = false; if (!vista || !P) return; vista.G.visible = true; vista.G.position.y = 0; vista.frame(dt, T); mundo.mira(...vista.camara('juego')); marcador(); const m = P.m; const fuera = m && !m.fin ? mio ? vista.fuera?.() || '' : quien() : mio ? '' : m ? quien() : ''; mirando(fuera); apuesta(T); [dice.t, dice.s] = mio && !fuera ? vista.guia() : ['', ''];
      const ges = mio && !fuera && m && !m.fin ? vista.gesto() : null; if (mano.frame(P.d, ges, dt) && ges && !dice.t) dice.t = HAZ[ges.id ? `${P.d}:${ges.id}` : P.d];
      if (m?.fin) { if (!cierre) { cierre = T; vista.final(m.gan); if (mio) { const yo = m.gan.includes(me()); yo ? A.great() : A.bad(); } } const o = r.g.P.findIndex(p => p.m && !p.m.fin); if (o < 0 || o === r.g.P.indexOf(P)) { dice.t = ''; dice.s = ''; } else { dice.t = m.gan.includes(me()) ? '¡Has ganado!' : mio ? 'Has perdido' : ''; dice.s = 'Vamos a ver a los demás'; if (T - cierre > DUR.marcador && !mirar) { mirar = 1; elige(o); mio = false; monta(); vista.state(P.m); box.innerHTML = `<div class="sr-marco" style="--tin:${tinte()}"></div><ul class="sr-marc"></ul><div class="sr-hud"></div>`; firma = firmaH = viendo = ''; cierre = mirar = 0; } } }
    },
    resultado(dt, t, T) { if (vista) vista.C[me()]?.u.marca(false); repaso?.frame(t); listos(t); invita(dt, t); if (!vista || !P) return; vista.frame(dt, T); const g = P.m?.gan?.[0], c = vista.C[g]?.u.G; if (c) { const a = c.rotation.y + Math.sin(t * .5) * .5, alto = innerHeight > innerWidth; mundo.mira(c.position.x + Math.sin(a) * 7, 3, c.position.z + Math.cos(a) * 7, c.position.x, alto ? .9 : 1, c.position.z, 3); } },
  };
  // el dedo
  const toque = k => e => { if (r?.g?.fase !== 'partido' || !mio || !vista) return; if (k !== 'mueve') mano.toca(k === 'baja'); if (k === 'baja') { try { raiz.setPointerCapture(e.pointerId); } catch {} } vista.toque(k, e.clientX, e.clientY, performance.now()); }; for (const [ev, k] of [['pointerdown', 'baja'], ['pointermove', 'mueve'], ['pointerup', 'sube'], ['pointercancel', 'sube']]) raiz.addEventListener(ev, toque(k));
  return {
    begin(room) { r = room; clave = ''; quita(); P = null; box.innerHTML = ''; mano.empieza(); caras.limpia(); caras.ve(false); reloj.reinicia(); },
    hora(t) { reloj.hora(t); },
    state(room) { r = room; reloj.hora(room.time); const g = room.g, c = g.n + g.fase; if (c !== clave) { const antes = clave; clave = c; fase(g.fase, room.time - g.ini > 1.5 || !antes && g.fase !== 'ruleta'); } if (P && g.fase !== 'ruleta') { const q = g.P.find(p => p.d === P.d && p.j.some(i => P.j.includes(i))); if (q) P = q; if (P.m && vista) vista.state(P.m); } },
    fx(f) { caras.llega(f); },
    frame(dt, room) { r = room; if (!room.g || !clave) { if (room.phase === 'count') { ruleta.G.visible = true; ruleta.G.scale.setScalar(1); const alto = innerHeight > innerWidth; mundo.mira(0, alto ? 4.6 : 4, alto ? 15 : 10.5, 0, alto ? 3.2 : 3.6, 0, 1.6); } return; } const T = reloj.t; A.tormenta(mundo.hay); A.brasas(['fuego', 'llamas', 'volcan'].includes(P?.s) && !!vista && !P.m?.fin);
      F[room.g.fase]?.(Math.min(dt, .05), Math.max(0, T - room.g.ini), T); },
    clear() { quita(); A.tormenta(false); A.brasas(false); if (ruleta) ruleta.mini.G.visible = false; mano.empieza(); caras.limpia(); mundo?.apaga(0); box.innerHTML = ''; clave = ''; P = null; dice.t = dice.s = ''; if (ruleta) ruleta.G.scale.setScalar(1); },
    estado: () => r?.g?.fase === 'partido' && mio && vista ? vista.estado() : null, get vista() { return vista; }, reloj,
  };
}
