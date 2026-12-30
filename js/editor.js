// TU PERSONAJE, como en Maleza: nombre, camiseta, piel, peinado, barba y sombrero. Se ve andando y cada cambio se aplica al momento.
// Los colores que ya lleva otra persona salen tachados. El dibujo del muñeco está en juego/retrato.js.
import { COLORS } from './rules.js';
import { PIELES, PELOS, BARBAS, GORROS, TINTES, aspecto } from './juego/aspecto.js';
import { createRetrato } from './juego/retrato.js';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export function createEditor(box, { mine, room, look, name, A, onClose }) {
  let ret = null, firma = '', nom = '', vuelve = null; const $ = s => box.querySelector(s);
  const boton = (n, on, no, m = '') => `<button aria-label="${n}" aria-pressed="${on}" class="${on ? 'on' : ''}" ${m && `style="--m:${m}"`} ${no ? 'disabled' : ''}></button>`;
  const marca = (g, i) => [...$(`[data-g=${g}]`).children].forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); });
  // cambia solo lo que hace falta: así no se pierde el foco ni se cortan los toques
  function pinta() {
    if (box.hidden) return; const p = mine(); if (!p) return cierra(false); const a = aspecto(p), usa = room().players.filter(q => q !== p).map(q => q.color), f = [p.color, a.pi, a.pe, a.ba, a.so, usa].join('|'); if (f === firma) return;
    const [c0, pi0, pe0] = firma.split('|'), tinte = c0 !== p.color || +pi0 !== a.pi || !firma, vello = tinte || +pe0 !== a.pe; firma = f; $('.pj-ve').style.setProperty('--c', p.color);
    [...$('[data-g=color]').children].forEach((b, i) => { const no = usa.includes(COLORS[i]); b.disabled = no; b.setAttribute('aria-label', TINTES[i] + (no ? ', ya lo lleva otra persona' : '')); });
    marca('color', COLORS.indexOf(p.color)); marca('pi', a.pi); marca('pe', a.pe); marca('ba', a.ba); marca('so', a.so);
    if (ret && tinte) { [...$('[data-g=pe]').children].forEach((b, i) => ret.mini(b.firstChild, p.color, { ...a, pe: i, ba: 0, so: 0 })); [...$('[data-g=so]').children].forEach((b, i) => i && ret.mini(b.firstChild, p.color, { ...a, so: i }, true)); }
    if (ret && vello) [...$('[data-g=ba]').children].forEach((b, i) => ret.mini(b.firstChild, p.color, { ...a, ba: i, so: 0 }));   // del color del pelo
    ret?.viste(p, a);
  }
  function abre() {
    const p = mine(); if (!p || !box.hidden) return; vuelve = document.activeElement; nom = p.name; firma = ''; box.hidden = false; A.open();
    box.innerHTML = `<div class="card pj" role="dialog" aria-label="Tu personaje"><div class="pj-ve"><canvas width="480" height="480" aria-hidden="true"></canvas></div><div class="pj-in">
      <input id="pj-n" class="input" maxlength="14" autocomplete="off" spellcheck="false" enterkeyhint="done" aria-label="Tu nombre" value="${esc(nom)}">
      <h3>Camiseta</h3><div class="mues" data-g="color">${COLORS.map((c, i) => boton(TINTES[i], false, false, c)).join('')}</div>
      <h3>Piel</h3><div class="mues" data-g="pi">${PIELES.map((c, i) => boton(`Tono de piel ${i + 1}`, false, false, c)).join('')}</div>
      <h3>Peinado</h3><div class="gorros" data-g="pe">${PELOS.map(n => boton(n)).join('')}</div>
      <h3>Barba</h3><div class="gorros" data-g="ba">${BARBAS.map(n => boton(n)).join('')}</div>
      <h3>Sombrero</h3><div class="gorros" data-g="so">${GORROS.map(n => boton(n)).join('')}</div></div><div class="game-foot"><button class="btn gold big" id="pj-x">Listo</button></div></div>`;
    try { ret = createRetrato($('canvas')); } catch (e) { ret = null; console.warn('Sin retrato:', e); }   // sin gráfica libre se elige por el nombre
    for (const [g, L] of [['pe', PELOS], ['ba', BARBAS], ['so', GORROS]]) [...$(`[data-g=${g}]`).children].forEach((b, i) => { if (ret && (g !== 'so' || i)) { const k = document.createElement('canvas'); k.width = 160; k.height = 120; b.append(k); } else b.textContent = L[i]; });
    $('#pj-n').onkeydown = e => { if (e.key === 'Enter') e.target.blur(); }; $('#pj-x').onclick = () => cierra(); pinta(); $('#pj-x').focus({ preventScroll: true });
  }
  function cierra(ok = true) {   // el nombre en blanco se queda como estaba
    if (box.hidden) return; const v = $('#pj-n').value.trim(); box.hidden = true; ret?.fuera(); ret = null; box.innerHTML = ''; A.close(); if (ok && v && v !== nom) name(v); onClose?.(); if (vuelve?.isConnected) vuelve.focus({ preventScroll: true });
  }
  box.addEventListener('click', e => {
    if (e.target === box) return cierra(); const b = e.target.closest('[data-g] button'); if (!b) return; const g = b.parentNode.dataset.g, i = [...b.parentNode.children].indexOf(b);
    A.option(); look({ [g]: g === 'color' ? COLORS[i] : i }); pinta();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') cierra(); });
  return { abre, cierra, pinta, get abierto() { return !box.hidden; } };
}
