// LA MANO que enseña el gesto. Sale SIEMPRE que te toca y no estás tocando la pantalla. Hasta que aprendes el gesto, sale además grande y aunque estés tocando.
// Cada vista dice con gesto() qué hay que hacer ahora: { k: 'desliza' | 'toca' | 'manten' | 'gira' (en círculos de radio r), x, y, dx, dy, p?, id?, urge?, fijo? } o null. dos: [x izquierda, x derecha] dianas que toca alternando (o solo la de lado: 0 | 1). vaiven: va y vuelve sin levantar. lados: [ancho, cuánto más abajo] una flecha pequeña de lado a lado, para lo que también se puede mover. Sale además el recorrido dibujado, sin carteles: no se tapa el juego. p: en qué punto del gesto va, si depende del juego. fijo: señala justo ahí (un botón), aunque sea el borde de abajo
import { cuadros, MANO } from './dibujo.js';
import { SLUG } from '../config.js';
const VECES = { comba: 3, toro: 3, escalada: 12, halterofilia: 12, beisbol: 2, eslalon: 3, 'curling:frota': 4, tenis: 2, padel: 2, 'vallas:corre': 8, 'vallas:salta': 2 }, ESPERA = { vallas: 1.1, escalada: 1, halterofilia: 1, eslalon: .8 }, DURA = { desliza: 1.5, toca: .9, manten: 2.3, gira: 2.6 }, LADO = 74, CLAVE = SLUG + '.gestos2';
const leer = () => { try { return new Set(JSON.parse(localStorage.getItem(CLAVE)) || []); } catch { return new Set(); } }, suave = u => u * u * (3 - 2 * u), tramo = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
export function createMano() {
  const sabe = leer(), va = {}, e = document.createElement('div'); e.className = 'sr-mano'; e.innerHTML = `<i></i><u></u>${cuadros(MANO)}<s></s><b></b><b></b><em></em>`; const [ras, aro, dedo, via, izq, der, lad] = e.children; let avance = 0, t = 0, ult = 0, abajo = false, k0 = '', ve = 0, pulsa = false;
  const clave = (d, g) => g.id ? `${d}:${g.id}` : d;
  return { e, get visible() { return ve > .5; }, get pulsa() { return pulsa && ve > .5; }, get avance() { return ve > .5 ? avance : 0; },   // avance: cuánto lleva deslizado, para que la barra suba con ella
    empieza() { ult = 0; abajo = false; k0 = ''; ve = avance = 0; pulsa = false; e.style.opacity = 0; },
    toca(baja) { ult = performance.now() / 1000; abajo = baja; },
    hecho(d, id) { const c = id ? `${d}:${id}` : d; if (sabe.has(c) || (va[c] = (va[c] || 0) + 1) < (VECES[c] || 1)) return; sabe.add(c); try { localStorage.setItem(CLAVE, JSON.stringify([...sabe])); } catch {} },
    // devuelve true mientras se ve
    frame(d, g, dt) {
      const n = performance.now() / 1000, c = g ? clave(d, g) : '';
      if (c !== k0) { k0 = c; t = 0; }
      const nuevo = !!g && d !== 'listo' && !sabe.has(c), quiero = !!g && (nuevo || g.urge || !abajo && n - ult > (ESPERA[d] || .3)); if (!quiero && ve < .02) { if (e.style.opacity !== '0') e.style.opacity = 0; t = avance = 0; pulsa = false; return false; }
      ve += ((quiero ? 1 : 0) - ve) * Math.min(1, dt * (quiero ? 9 : 16)); e.style.opacity = ve.toFixed(2); if (!g) return quiero; t += dt; const p = g.p === undefined ? t / (g.dur || DURA[g.k]) % 1 : Math.max(0, Math.min(1, g.p));
      const toca = g.k === 'toca', a = toca ? .3 : .16, b = toca ? .55 : .86, m = suave(tramo(p, a + .08, b - (g.k === 'manten' ? .22 : .08))), en = p > a && p < b, dx = toca ? 0 : g.dx || 0, dy = toca ? 0 : g.dy || 0, y0 = g.fijo ? g.y : Math.min(g.y, innerHeight - 160 - Math.max(0, dy)), vu = g.k === 'gira' ? tramo(p, a, b) * Math.PI * 5 : 0, x = g.x + (vu || g.k === 'gira' ? Math.cos(vu) * g.r : dx * m), y = y0 + (g.k === 'gira' ? Math.sin(vu) * g.r : dy * m), alza = en ? 0 : Math.min(1, Math.min(Math.abs(p - a), Math.abs(p - b)) * 7), L = Math.hypot(dx, dy) * m;
      pulsa = en; avance = g.k === 'desliza' && !g.vaiven && p < b + .12 ? m : 0; let px = x, baja = en;
      // dos dianas: alterna rápido (o insiste en la que toca). vaiven: de lado a lado sin levantar
      if (g.dos) { const i = g.lado ?? Math.floor(t / .3) % 2; baja = t % .3 < .18; px = g.dos[i]; [izq, der].forEach((b, k) => { b.style.transform = `translate(${g.dos[k]}px,${y}px) scale(${k === i && baja ? .82 : 1})`; b.className = k === i ? 'on' : ''; }); }
      if (g.vaiven) { const v = t * 4.6 % 2; px = g.x + dx * (v < 1 ? v : 2 - v); baja = true; }
      izq.hidden = der.hidden = !g.dos; lad.hidden = !g.lados; if (g.lados) { lad.style.width = `${g.lados[0]}px`; lad.style.transform = `translate(${g.x - g.lados[0] / 2}px,${y0 + g.lados[1]}px)`; }
      // el recorrido entero con su flecha
      const largo = Math.hypot(dx, dy), giro = g.k === 'gira'; via.hidden = !(giro || largo > 4); if (!via.hidden) { via.className = giro ? 'giro' : g.vaiven ? 'doble' : ''; via.style.width = `${giro ? g.r * 2 : largo}px`; via.style.height = giro ? `${g.r * 2}px` : ''; via.style.transform = giro ? `translate(${g.x - g.r}px,${y0 - g.r}px)` : `translate(${g.x}px,${y0}px) rotate(${Math.atan2(dy, dx)}rad)`; }
      dedo.style.transform = `translate(${px - LADO * .41}px,${y - 4 + (g.dos || g.vaiven ? baja ? 0 : 16 : alza * 16)}px) scale(${(baja ? .9 : 1) * (nuevo ? 1.3 : 1)})`; const o = g.dos ? 0 : p > b ? tramo(p, b, b + .16) : en ? .35 : 0; aro.style.transform = `translate(${px}px,${y}px) scale(${baja ? .8 : .8 + o * 1.3})`; aro.style.opacity = baja ? 1 : p > b ? 1 - o : 0;
      ras.style.transform = `translate(${g.x}px,${y0}px) rotate(${Math.atan2(dy, dx)}rad) scaleX(${(L / 100).toFixed(3)})`; ras.style.opacity = !g.vaiven && L > 4 && p < b + .1 ? .85 : 0; return quiero;
    } };
}
