// CARAS: reaccionas y la cara salta en la pantalla de los demás. En pleno partido solo la ven quienes están en ese partido.
import { cuadros, CARAS } from './dibujo.js';
import { cab } from './cabeza.js';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), PAUSA = 1100;
export function createCaras({ raiz, act, me, jug, partido, A, buzz }) {
  const e = document.createElement('div'); e.className = 'sr-caras'; e.innerHTML = `<button class="abre" aria-label="Mandar una cara" aria-expanded="false">${cuadros(CARAS[0][1])}</button><div class="lista" hidden>${CARAS.map(([n, f], i) => `<button data-e="${i}" aria-label="${n}">${cuadros(f)}</button>`).join('')}</div>`;
  const llegan = document.createElement('div'); llegan.className = 'sr-llegan'; raiz.append(llegan, e); const lista = e.querySelector('.lista'), ab = e.firstChild; let libre = 0, q;
  const abre = on => { lista.hidden = !on; ab.setAttribute('aria-expanded', on); clearTimeout(q); if (on) q = setTimeout(abre, 6000, false); };
  function sale(id, i) { const p = jug(id), d = document.createElement('div'), mia = id === me(); d.className = mia ? 'mia' : ''; d.style.setProperty('--c', p.color); d.innerHTML = `${cuadros(CARAS[i][1])}<b>${cab(p)}${esc(mia ? 'Tú' : p.name)}</b>`; for (const o of [...llegan.children]) if (o.dataset.id === id) o.remove(); d.dataset.id = id; llegan.append(d); while (llegan.children.length > 3) llegan.firstChild.remove(); setTimeout(() => d.remove(), 2400); A.cara(i); if (!mia) buzz(15); }
  for (const ev of ['pointerdown', 'pointermove', 'pointerup']) e.addEventListener(ev, x => x.stopPropagation());
  e.addEventListener('click', x => { const b = x.target.closest('button'); if (!b) return; if (b === ab) return abre(lista.hidden); if (performance.now() < libre) return; libre = performance.now() + PAUSA; const i = +b.dataset.e; abre(false); e.classList.add('gasta'); setTimeout(() => e.classList.remove('gasta'), PAUSA); sale(me(), i); act({ emo: i, m: partido()?.j[0] || '' }); });
  return { ve(on) { e.hidden = !on; if (!on) abre(false); }, limpia() { llegan.innerHTML = ''; abre(false); }, llega(f) { const P = partido(); if (f.id === me() || P && f.m && !P.j.includes(f.m)) return; sale(f.id, f.e); } };
}
