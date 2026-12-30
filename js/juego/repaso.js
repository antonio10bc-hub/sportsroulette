// EL REPASO DE PUNTOS: la tabla sale con los puntos de antes; cada +1 nace grande en el centro, vuela hasta su jugador y le suma el punto;
// cuando han llegado todos, la tabla se recoloca sola. Va con el reloj común, así que pasa a la vez en todos los móviles.
import { cab } from './cabeza.js';
const SALE = 1.15, VUELO = .62, esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export function createRepaso({ box, jug, sube, yo, titulo, A, buzz, quieto }) {
  const antes = p => p.score - (sube[p.id] || 0), puesto = (L, p, f) => 1 + L.filter(q => f(q) > f(p)).length, L = [...jug].sort((a, b) => antes(b) - antes(a)), F = [...jug].map(p => [p, L.indexOf(p)]).sort((a, b) => b[0].score - a[0].score || a[1] - b[1]).map(x => x[0]);
  const e = document.createElement('div'); e.className = 'sr-tabla' + (L.length > 5 ? ' dos' : ''); e.innerHTML = `<h3>${esc(titulo)}</h3><ol>${L.map((p, i) => `<li data-id="${p.id}" class="${p.id === yo ? 'me' : ''}" style="--c:${p.color};--i:${i}"><em>${puesto(L, p, antes)}</em>${cab(p)}<span>${esc(p.name)}${p.id === yo ? ' <var class="tu">(tú)</var>' : ''}</span><b>${antes(p)}</b></li>`).join('')}</ol>`; box.append(e);
  const ol = e.querySelector('ol'), li = Object.fromEntries(L.map((p, i) => [p.id, ol.children[i]])), capa = document.createElement('div'); capa.className = 'sr-vuelos'; box.append(capa);
  // de abajo arriba, para que el último en sumar sea quien va mejor. Quien gana dos recibe dos fichas
  const V = []; [...L].reverse().filter(p => sube[p.id]).forEach((p, i, X) => { const paso = Math.min(.42, 1.9 / X.length); for (let k = 0; k < sube[p.id]; k++) V.push({ p, t: SALE + i * paso + k * .2, k, sale: false, llega: false }); });
  const fin = (V.length ? Math.max(...V.map(v => v.t)) + VUELO : SALE) + .4; let hecho = false;
  const suma = (p, n) => { li[p.id].querySelector('b').textContent = n; };
  function sal(v, i) {
    const d = document.createElement('i'), b = li[v.p.id].querySelector('b').getBoundingClientRect(), W = innerWidth, H = innerHeight, tum = W > H && H < 520, x0 = tum ? W * .26 : W / 2 + (i % 2 ? 1 : -1) * Math.min(70, W * .14), y0 = tum ? H * .56 : Math.min(H * .43, e.getBoundingClientRect().top - 60), x1 = b.left + b.width / 2, y1 = b.top + b.height / 2, en = (x, y, s, g) => `translate(${x}px,${y}px) translate(-50%,-50%) scale(${s}) rotate(${g}deg)`;
    d.className = 'sr-mas'; d.textContent = '+1'; d.style.setProperty('--c', v.p.color); capa.append(d); A.sale();
    const a = d.animate([{ transform: en(x0, y0, 0, -30), easing: 'cubic-bezier(.2,1.6,.4,1)' }, { transform: en(x0, y0, 1.25, 6), offset: .42, easing: 'cubic-bezier(.5,0,.9,.5)' }, { transform: en((x0 + x1) / 2 + (x1 > x0 ? 34 : -34), (y0 + y1) / 2 - 20, 1, -8), offset: .72, easing: 'linear' }, { transform: en(x1, y1, .5, 0) }], { duration: VUELO * 1000, fill: 'both' }); a.onfinish = () => d.remove();
  }
  function llega(v, i) {
    const f = li[v.p.id], b = f.querySelector('b'), q = b.getBoundingClientRect(), mia = v.p.id === yo; suma(v.p, antes(v.p) + v.k + 1); A.punto(i); if (mia) buzz([25, 20, 45]);
    b.animate([{ transform: 'scale(1)' }, { transform: 'scale(2.1) rotate(-10deg)', offset: .3 }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.2,1.4,.4,1)' }); f.animate([{ filter: 'brightness(1.9) saturate(.4)', transform: 'scale(1.06)' }, { filter: 'none', transform: 'none' }], { duration: 380, easing: 'ease-out' });
    for (let k = 0; k < 9; k++) { const c = document.createElement('u'), a = k / 9 * 6.28 + Math.random() * .5, r = 26 + Math.random() * 30, x = q.left + q.width / 2, y = q.top + q.height / 2; c.style.background = k % 3 ? v.p.color : '#fff'; capa.append(c); c.animate([{ transform: `translate(${x}px,${y}px) scale(1.2)` }, { transform: `translate(${x + Math.cos(a) * r}px,${y + Math.sin(a) * r + 14}px) scale(0) rotate(180deg)` }], { duration: 460 + Math.random() * 160, easing: 'cubic-bezier(.1,.7,.4,1)', fill: 'both' }).onfinish = () => c.remove(); }
  }
  function ordena() {
    hecho = true; const de = Object.fromEntries(F.map(p => [p.id, li[p.id].getBoundingClientRect()])), mueve = F.some((p, i) => p !== L[i]); for (const p of F) { suma(p, p.score); li[p.id].querySelector('em').textContent = puesto(F, p, q => q.score); li[p.id].style.animation = 'none'; } if (!mueve) return; for (const p of F) ol.append(li[p.id]); if (quieto) return; A.recoloca();
    for (const p of F) { const f = li[p.id], a = de[p.id], b = f.getBoundingClientRect(), dx = a.left - b.left, dy = a.top - b.top; if (!dx && !dy) continue; const sube1 = F.indexOf(p) < L.indexOf(p); f.style.zIndex = sube1 ? 2 : 1; f.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx * .5}px,${dy * .5}px) scale(${sube1 ? 1.07 : .95})`, offset: .45 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.4,0,.2,1.15)' }); }
  }
  if (quieto) ordena();
  return { frame(t) { if (hecho) return; if (t > fin) { V.forEach((v, i) => { if (!v.llega) { v.llega = true; llega(v, i); } }); return ordena(); } V.forEach((v, i) => { if (!v.sale && t > v.t) { v.sale = true; if (t < v.t + .3) sal(v, i); } if (!v.llega && t > v.t + VUELO) { v.llega = true; llega(v, i); } }); } };
}
