// POSTAL: la imagen del resultado para compartir. 1080×1350, dibujada en el móvil; no se sube a ningún sitio.
import { NOMBRE, SLUG, WEB } from './config.js';
import { FICHA } from './juego/textos.js';
import { lienzoDe } from './juego/cabeza.js';
const W = 1080, H = 1350, TINTA = '#3d2b1f', PAPEL = '#fffdf7', ORO = '#ffcf6e', F = (n, f = 'Fredoka') => `700 ${n}px ${f}, sans-serif`;
const dibujo = (svg, c, w, h) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `).replaceAll('var(--c)', c)); });
// L: clasificación · g: quienes ganan · datos: lo más destacado
export async function postal({ L, g, datos }) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H; await Promise.all([document.fonts.load(F(40)), document.fonts.load('400 40px "Gochi Hand"')]);
  const cabe = (t, n, max, f) => { x.font = F(n, f); while (n > 20 && x.measureText(t).width > max) x.font = F(n -= 2, f); return n; };
  const letra = (t, y, n, col, max = W - 120, borde = n * .22) => { cabe(t, n, max); x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = borde; x.strokeStyle = TINTA; x.strokeText(t, W / 2, y + 5); x.strokeText(t, W / 2, y); x.fillStyle = col; x.fillText(t, W / 2, y); };
  const caja = (a, b, w, h, col) => { x.fillStyle = 'rgba(40,25,15,.4)'; x.fillRect(a + 6, b + 9, w, h); x.fillStyle = col; x.fillRect(a, b, w, h); };
  x.fillStyle = '#c4552f'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(255,207,110,.2)'; for (let i = 0; i < 18; i++) { const a = i * Math.PI / 9; x.beginPath(); x.moveTo(W / 2, 430); x.lineTo(W / 2 + Math.cos(a) * 1600, 430 + Math.sin(a) * 1600); x.lineTo(W / 2 + Math.cos(a + .17) * 1600, 430 + Math.sin(a + .17) * 1600); x.fill(); }
  letra(NOMBRE, 130, 92, '#fffaf0');
  // quien gana, con su muñeco. Si nadie ha puntuado, no hay
  const q = g.slice(0, 4), an = q.length > 2 ? 170 : 230, al = an, paso = an + 40, mu = await Promise.all(q.map(p => lienzoDe(p) || dibujo(FICHA, p.color, an, al))); x.imageSmoothingQuality = 'high'; mu.forEach((m, i) => x.drawImage(m, W / 2 + (i - (q.length - 1) / 2) * paso - an / 2, 455 - al, an, al));
  letra(!g.length ? 'Nadie ha ganado nada' : g.length > 1 ? `Empate: ${g.map(p => p.name).join(' y ')}` : `¡Gana ${g[0].name}!`, 570, 88, ORO);
  const n = Math.min(5, L.length); let y = 640; for (let i = 0; i < n; i++, y += 82) { const p = L[i]; caja(110, y, W - 220, 70, p.color); x.fillStyle = PAPEL; x.fillRect(W - 230, y, 120, 70); x.fillStyle = '#2a1c12'; x.textAlign = 'left'; x.font = F(40); x.fillText(1 + L.filter(o => o.score > p.score).length, 136, y + 49); const cb = lienzoDe(p); if (cb) x.drawImage(cb, 182, y - 6, 74, 74); cabe(p.name, 40, 520); x.fillText(p.name, cb ? 272 : 200, y + 49); x.textAlign = 'center'; x.font = F(42); x.fillText(p.score, W - 170, y + 50); }
  const sitio = Math.min(2, Math.floor((1210 - y) / 100)); for (const d of datos.slice(0, sitio)) { caja(110, y + 8, W - 220, 88, PAPEL); x.textAlign = 'left'; x.fillStyle = '#c2512f'; x.font = '400 36px "Gochi Hand"'; x.fillText(d.t, 136, y + 44); x.fillStyle = TINTA; let dx = 136; for (const p of d.p) { const cb = lienzoDe(p); if (cb) { x.drawImage(cb, dx, y + 50, 40, 40); dx += 44; } } cabe(d.n, 32, 556 - dx); x.fillText(d.n, dx + 4, y + 82); x.textAlign = 'right'; cabe(d.d, 32, 390); x.fillText(d.d, W - 136, y + 64); y += 102; }
  letra('Juega gratis con tus amigos', 1262, 40, '#fffaf0'); letra(WEB, 1318, 48, ORO);
  const blob = await new Promise(ok => c.toBlob(ok, 'image/png')), f = new File([blob], SLUG + '.png', { type: 'image/png' });
  const baja = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
  return { blob, baja, comparte: async () => navigator.canShare?.({ files: [f] }) ? navigator.share({ files: [f], text: `${g.length === 1 ? `¡Gana ${g[0].name}! ` : ''}Juega a ${NOMBRE}: https://${WEB}` }) : baja() };
}
