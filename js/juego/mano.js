// LA MANO que enseña el gesto. Sale SIEMPRE la primera vez que haces algo en cada deporte, y también cuando te toca y no haces nada.
// Cada vista dice con gesto() qué hay que hacer ahora: { k: 'desliza' | 'toca' | 'manten' | 'gira' (en círculos de radio r), x, y, dx, dy, p?, id?, urge?, fijo? } o null. dos: [x izquierda, x derecha] dianas que toca alternando (o solo la de lado: 0 | 1). vaiven: va y vuelve sin levantar. La primera vez (PASOS) sale además el movimiento dibujado y escrito. p: en qué punto del gesto va, si depende del juego. fijo: señala justo ahí (un botón), aunque sea el borde de abajo
import { cuadros, MANO } from './dibujo.js';
import { SLUG } from '../config.js';
import { PASOS } from './textos.js';
const VECES = { comba: 3, toro: 3, escalada: 12, halterofilia: 12, beisbol: 2, eslalon: 3, 'curling:frota': 4, tenis: 2, padel: 2, 'vallas:corre': 8, 'vallas:salta': 2 }, ESPERA = { tenis: 5, padel: 5, comba: 2.2, vallas: 1.3, toro: 2.4, escalada: 1.5, halterofilia: 1.5, eslalon: 4 }, DURA = { desliza: 1.5, toca: .9, manten: 2.3, gira: 2.6 }, LADO = 74, CLAVE = SLUG + '.gestos2';
const leer = () => { try { return new Set(JSON.parse(localStorage.getItem(CLAVE)) || []); } catch { return new Set(); } }, suave = u => u * u * (3 - 2 * u), tramo = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
export function createMano() {
  const sabe = leer(), va = {}, e = document.createElement('div'); e.className = 'sr-mano'; e.innerHTML = `<i></i><u></u>${cuadros(MANO)}<s></s><b></b><b></b><em></em>`; const [ras, aro, dedo, via, izq, der, pasos] = e.children, todo = document.createElement('div'); todo.className = 'sr-leccion'; todo.append(e, pasos); let hasta = 0, leccion = ''; let t = 0, ult = 0, desde = 0, abajo = false, k0 = '', ve = 0, pulsa = false;
  const clave = (d, g) => g.id ? `${d}:${g.id}` : d;
  return { e: todo, get visible() { return ve > .5; }, get pulsa() { return pulsa && ve > .5; },
    empieza() { ult = desde = performance.now() / 1000; abajo = false; k0 = ''; ve = 0; pulsa = false; e.style.opacity = 0; hasta = 0; pasos.hidden = true; },
    toca(baja) { ult = performance.now() / 1000; abajo = baja; },
    hecho(d, id) { const c = id ? `${d}:${id}` : d; if (sabe.has(c) || (va[c] = (va[c] || 0) + 1) < (VECES[c] || 1)) return; sabe.add(c); try { localStorage.setItem(CLAVE, JSON.stringify([...sabe])); } catch {} },
    // devuelve true mientras se ve
    frame(d, g, dt) {
      const n = performance.now() / 1000, c = g ? clave(d, g) : ''; // los pasos se quedan aunque la mano solo asome un instante (tenis, comba…): hasta que lo aprendes
      if (sabe.has(leccion) || n > hasta || (leccion && !leccion.startsWith(d))) pasos.hidden = true;
      if (c !== k0) { k0 = c; t = 0; if (g && g.p === undefined) desde = n; }
      const nuevo = !!g && !!PASOS[c] && !sabe.has(c), quiero = !!g && (nuevo || !abajo) && (g.urge || !sabe.has(c) || n - Math.max(ult, g.p === undefined && !g.id ? desde : 0) > (ESPERA[d] || 3)); if (!quiero && ve < .02) { if (e.style.opacity !== '0') e.style.opacity = 0; t = 0; pulsa = false; return false; }
      ve += ((quiero ? 1 : 0) - ve) * Math.min(1, dt * (quiero ? 9 : 16)); e.style.opacity = ve.toFixed(2); if (!g) return quiero; t += dt; const p = g.p === undefined ? t / (g.dur || DURA[g.k]) % 1 : Math.max(0, Math.min(1, g.p));
      const toca = g.k === 'toca', a = toca ? .3 : .16, b = toca ? .55 : .86, m = suave(tramo(p, a + .08, b - (g.k === 'manten' ? .22 : .08))), en = p > a && p < b, dx = toca ? 0 : g.dx || 0, dy = toca ? 0 : g.dy || 0, y0 = g.fijo ? g.y : Math.min(g.y, innerHeight - 160 - Math.max(0, dy)), vu = g.k === 'gira' ? tramo(p, a, b) * Math.PI * 5 : 0, x = g.x + (vu || g.k === 'gira' ? Math.cos(vu) * g.r : dx * m), y = y0 + (g.k === 'gira' ? Math.sin(vu) * g.r : dy * m), alza = en ? 0 : Math.min(1, Math.min(Math.abs(p - a), Math.abs(p - b)) * 7), L = Math.hypot(dx, dy) * m;
      pulsa = en; let px = x, baja = en;
      // dos dianas: alterna rápido (o insiste en la que toca). vaiven: de lado a lado sin levantar
      if (g.dos) { const i = g.lado ?? Math.floor(t / .3) % 2; baja = t % .3 < .18; px = g.dos[i]; [izq, der].forEach((b, k) => { b.style.transform = `translate(${g.dos[k]}px,${y}px) scale(${k === i && baja ? .82 : 1})`; b.className = k === i ? 'on' : ''; }); }
      if (g.vaiven) { const v = t * 2.2 % 2; px = g.x + dx * (v < 1 ? v : 2 - v); baja = true; }
      izq.hidden = der.hidden = !(nuevo && g.dos);
      // primera vez: el recorrido entero con su flecha y los pasos escritos
      const largo = Math.hypot(dx, dy), giro = g.k === 'gira'; via.hidden = !nuevo || !(giro || largo > 4); if (!via.hidden) { via.className = giro ? 'giro' : g.vaiven ? 'doble' : ''; via.style.width = `${giro ? g.r * 2 : largo}px`; via.style.height = giro ? `${g.r * 2}px` : ''; via.style.transform = giro ? `translate(${g.x - g.r}px,${y0 - g.r}px)` : `translate(${g.x}px,${y0}px) rotate(${Math.atan2(dy, dx)}rad)`; }
      if (nuevo) { pasos.hidden = false; hasta = n + 3.5; leccion = c; if (pasos.dataset.c !== c) { pasos.dataset.c = c; pasos.innerHTML = PASOS[c].map((p, i, L) => `<span>${L.length > 1 ? `<i>${i + 1}</i>` : ''}${p}</span>`).join(''); } const arriba = giro ? y0 - g.r : Math.min(y0, y0 + dy); pasos.style.transform = `translate(${innerWidth / 2}px,${Math.max(150, arriba - 34)}px) translate(-50%,-100%)`; }
      dedo.style.transform = `translate(${px - LADO * .41}px,${y - 4 + (g.dos || g.vaiven ? baja ? 0 : 16 : alza * 16)}px) scale(${(baja ? .9 : 1) * (nuevo ? 1.3 : 1)})`; const o = g.dos ? 0 : p > b ? tramo(p, b, b + .16) : en ? .35 : 0; aro.style.transform = `translate(${px}px,${y}px) scale(${baja ? .8 : .8 + o * 1.3})`; aro.style.opacity = baja ? 1 : p > b ? 1 - o : 0;
      ras.style.transform = `translate(${g.x}px,${y0}px) rotate(${Math.atan2(dy, dx)}rad) scaleX(${(L / 100).toFixed(3)})`; ras.style.opacity = !g.vaiven && L > 4 && p < b + .1 ? .85 : 0; return quiero;
    } };
}
