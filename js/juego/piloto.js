// PILOTO de sim.html: juega un móvil con gestos, como una persona. El juego no carga este archivo.
export function createPilot(win, onTouch) {
  let at = 0, n = 0, G = null; const ev = (k, x, y) => { if (win.juego?.juego.espejo) x = win.innerWidth - x; win.document.getElementById('juego').dispatchEvent(new win.PointerEvent('pointer' + k, { bubbles: true, clientX: x, clientY: y, pointerId: 7 })); onTouch(x, y, k !== 'up'); };
  return now => {
    const ok = win.document.querySelector('.sr-listo:not(.ya):not([hidden]) button'); if (ok && now > at) { at = now + 900; if (Math.random() < .6) ok.click(); return; }
    if (G) { const k = Math.min(1, (now - G.t) / G.d), x = G.x + G.dx * k, y = G.y + G.dy * k; if (k < 1) return ev('move', x, y); ev('move', x, y); ev('up', x, y); G = null; return; }
    const e = win.juego?.juego.estado?.(), W = win.innerWidth, H = win.innerHeight; if (!e || now < at) return; const va = (dx, dy, d) => { G = { t: now, d, x: W * .5, y: H * .74, dx, dy }; ev('down', G.x, G.y); };
    if (e.d === 'bolos') { if (!e.listo) { at = now + 500 + Math.random() * 900; n = 0; return; } if (n++) va((Math.random() - .5) * W * .16, -H * (.2 + Math.random() * .12), 130 + Math.random() * 90); at = now + 500; }
    else if (e.d === 'comba') { if (e.vivo && e.tk && e.tk - e.t < .27 && e.tk !== n) { n = e.tk; if (Math.random() > .03) { ev('down', W / 2, H * .7); ev('up', W / 2, H * .7); } } }
    else if (e.d === 'vallas') { if (!e.vivo) return; if (e.falta < .3 && !e.aire) { va(0, -H * .1, 50); at = now + 200; } else { ev('down', W / 2, H * .7); ev('up', W / 2, H * .7); at = now + 120 + Math.random() * 70; } }
    else if (e.d === 'arco') { if (!e.listo) { at = now + 400; return; } if (!e.tira) { ev('down', W * .5, H * .7); n = [W * .5, H * .7]; } else if (Array.isArray(n)) { const px = win.innerHeight * .055; n[0] += Math.max(-9, Math.min(9, e.dx * px * .12)); n[1] -= Math.max(-9, Math.min(9, e.dy * px * .12)); ev('move', ...n); if (e.tira > 1.3 + Math.random()) { ev('up', ...n); n = 0; at = now + 500; } } }
    else if (e.d === 'baloncesto') { if (!e.listo) return; const l = H * (e.largo + (Math.random() - .5) * .07), k = (e.aro[0] - e.bola[0]) / (e.bola[1] - e.aro[1]); va(l * (k + (Math.random() - .5) * .06), -l, 160); at = now + 700; }
    else if (e.d === 'golf') { if (!e.listo) { at = now + 700; return; } const h = e.m.ho[e.m.k], w = e.m.vi[e.m.k], D = 9 - h[1], p = 4 + D * 3.6 + (Math.random() - .5) * 12, a = (h[0] - e.x0 - w * 1.2) / D * 100, dy = p / 100 * H * .3; va(-a / 62 * dy, dy, 500); at = now + 1500; }
    else if (e.d === 'penaltis') { if (!e.listo) { at = now + 400 + Math.random() * 500; return; } if (e.para) return va((Math.random() - .5) * W * .5, -20, 160); const p = e.pt((Math.random() - .5) * 1.9, .15 + Math.random() * .75); va(p[0] - W * .5, p[1] - H * .74, 180); }
    else if (e.d === 'martillo') { const cx = W / 2, cy = H * .62, R = Math.min(80, W * .2); if (e.gira) { const s = (now - n.t) / 1000; n.f += n.w * (now - n.u) / 1000; n.u = now; n.w = Math.min(n.m, 4 + s * 9); const p = [cx + Math.cos(n.f) * R, cy + Math.sin(n.f) * R]; ev('move', ...p); if (s > 1.7 && Math.abs(e.a) < 9 && e.a !== null || s > 5) { ev('up', ...p); at = now + 900; } } else if (e.listo) { n = { t: now, u: now, f: 0, w: 4, m: 11 + Math.random() * 4 }; ev('down', cx + R, cy); } else at = now + 300; }
    else if (e.d === 'curling') { if (e.frota) { va(W * .2, 0, 120); at = now + 100; } else if (e.listo) { va((Math.random() - .5) * W * .05, -H * (.21 + Math.random() * .06), 220); at = now + 900; } }
    else if (e.d === 'beisbol') { if (e.k >= 0 && e.k !== n && e.falta < .03 + (Math.random() - .5) * .06) { n = e.k; ev('down', W / 2, H * .7); ev('up', W / 2, H * .7); } }
    else if (e.d === 'halterofilia' || e.d === 'escalada') { if (!e.vivo) return; let l = e.d === 'escalada' ? (e.l ? 1 : -1) : Math.abs(e.q) > .08 ? -Math.sign(e.q) : (n = n > 0 ? -1 : 1); if (e.d === 'escalada' && Math.random() < .03) l = -l; ev('down', W * (.5 + l * .25), H * .7); ev('up', W * (.5 + l * .25), H * .7); at = now + 150 + Math.random() * 90; }
    else if (e.d === 'eslalon') { if (e.vivo && Math.abs(e.falta) > .02) va(Math.max(-.45, Math.min(.45, e.falta)) * W, 0, 90); }
    else if (e.d === 'toro') { if (e.vivo && e.k >= 0 && e.k !== n && e.falta < .4) { n = e.k; if (Math.random() > .04) va(e.l * W * .25, 0, 60); } }
    else if (e.toca && e.falta < .1 && e.n !== n) { n = e.n; if (Math.random() < .12) return; va((Math.random() - .5) * W * .5, -70, 60); }
  };
}
