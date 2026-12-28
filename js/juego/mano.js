// LA MANO que enseña el gesto. Sale SIEMPRE la primera vez que haces algo en cada deporte, y también cuando te toca y no haces nada.
// Cada vista dice con gesto() qué hay que hacer ahora: { k: 'desliza' | 'toca' | 'manten' | 'gira' (en círculos de radio r), x, y, dx, dy, p?, id?, urge?, fijo? } o null. p: en qué punto del gesto va, si depende del juego. fijo: señala justo ahí (un botón), aunque sea el borde de abajo
import { cuadros, MANO } from './dibujo.js';
import { SLUG } from '../config.js';
const VECES = { comba: 3, toro: 3, escalada: 12, halterofilia: 12, beisbol: 2, eslalon: 3, 'curling:frota': 4, tenis: 2, padel: 2, 'vallas:corre': 8, 'vallas:salta': 2 }, ESPERA = { tenis: 5, padel: 5, comba: 2.2, vallas: 1.3, toro: 2.4, escalada: 1.5, halterofilia: 1.5, eslalon: 4 }, DURA = { desliza: 1.5, toca: .9, manten: 2.3, gira: 2.6 }, LADO = 74, CLAVE = SLUG + '.gestos';
const leer = () => { try { return new Set(JSON.parse(localStorage.getItem(CLAVE)) || []); } catch { return new Set(); } }, suave = u => u * u * (3 - 2 * u), tramo = (p, a, b) => Math.max(0, Math.min(1, (p - a) / (b - a)));
export function createMano() {
  const sabe = leer(), va = {}, e = document.createElement('div'); e.className = 'sr-mano'; e.innerHTML = `<i></i><u></u>${cuadros(MANO)}`; const [ras, aro, dedo] = e.children; let t = 0, ult = 0, desde = 0, abajo = false, k0 = '', ve = 0, pulsa = false;
  const clave = (d, g) => g.id ? `${d}:${g.id}` : d;
  return { e, get visible() { return ve > .5; }, get pulsa() { return pulsa && ve > .5; },
    empieza() { ult = desde = performance.now() / 1000; abajo = false; k0 = ''; ve = 0; pulsa = false; e.style.opacity = 0; },
    toca(baja) { ult = performance.now() / 1000; abajo = baja; },
    hecho(d, id) { const c = id ? `${d}:${id}` : d; if (sabe.has(c) || (va[c] = (va[c] || 0) + 1) < (VECES[c] || 1)) return; sabe.add(c); try { localStorage.setItem(CLAVE, JSON.stringify([...sabe])); } catch {} },
    // devuelve true mientras se ve
    frame(d, g, dt) {
      const n = performance.now() / 1000, c = g ? clave(d, g) : ''; if (c !== k0) { k0 = c; t = 0; if (g && g.p === undefined) desde = n; }
      const quiero = !!g && !abajo && (g.urge || !sabe.has(c) || n - Math.max(ult, g.p === undefined && !g.id ? desde : 0) > (ESPERA[d] || 3)); if (!quiero && ve < .02) { if (e.style.opacity !== '0') e.style.opacity = 0; t = 0; pulsa = false; return false; }
      ve += ((quiero ? 1 : 0) - ve) * Math.min(1, dt * (quiero ? 9 : 16)); e.style.opacity = ve.toFixed(2); if (!g) return quiero; t += dt; const p = g.p === undefined ? t / (g.dur || DURA[g.k]) % 1 : Math.max(0, Math.min(1, g.p));
      const toca = g.k === 'toca', a = toca ? .3 : .16, b = toca ? .55 : .86, m = suave(tramo(p, a + .08, b - (g.k === 'manten' ? .22 : .08))), en = p > a && p < b, dx = toca ? 0 : g.dx || 0, dy = toca ? 0 : g.dy || 0, y0 = g.fijo ? g.y : Math.min(g.y, innerHeight - 160 - Math.max(0, dy)), vu = g.k === 'gira' ? tramo(p, a, b) * Math.PI * 5 : 0, x = g.x + (vu || g.k === 'gira' ? Math.cos(vu) * g.r : dx * m), y = y0 + (g.k === 'gira' ? Math.sin(vu) * g.r : dy * m), alza = en ? 0 : Math.min(1, Math.min(Math.abs(p - a), Math.abs(p - b)) * 7), L = Math.hypot(dx, dy) * m;
      pulsa = en; dedo.style.transform = `translate(${x - LADO * .41}px,${y - 4 + alza * 16}px) scale(${en ? .9 : 1})`; const o = p > b ? tramo(p, b, b + .16) : en ? .35 : 0; aro.style.transform = `translate(${x}px,${y}px) scale(${en ? .8 : .8 + o * 1.3})`; aro.style.opacity = en ? 1 : p > b ? 1 - o : 0;
      ras.style.transform = `translate(${g.x}px,${y0}px) rotate(${Math.atan2(dy, dx)}rad) scaleX(${(L / 100).toFixed(3)})`; ras.style.opacity = L > 4 && p < b + .1 ? .85 : 0; return quiero;
    } };
}
