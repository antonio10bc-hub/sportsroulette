// ESCENA de detrás: el mundo de bloques. La portada tiene su propio fondo (portada.js). En la sala es la plaza de la ruleta; en la partida la lleva pantalla.js.
import { createMundo } from './mundo.js';
import { createRuleta } from './ruleta.js';
import { muneco } from './voxel.js';
import { createPortada } from './portada.js';
export let mundo = null, ruleta = null;
export function createScene(canvas) {
  mundo = createMundo(canvas); ruleta = createRuleta(); ruleta.G.position.set(0, 0, -1.5); mundo.scene.add(ruleta.G); mundo.pon('plaza', 0, true);
  const g = ['#4f9fe8', '#ff6b57', '#7cc56c', '#ffcf6e'].map((c, i) => { const u = muneco('demo' + i * 5, c); u.G.position.set([-3.4, 3.3, -1.9, 2.2][i], 0, [1.6, 1.9, 3.6, 4][i]); u.G.rotation.y = [.7, -.6, .25, -.3][i]; mundo.scene.add(u.G); return u; }); let a = 0, prox = 2;
  mundo.mira(0, 6.2, 17, 0, 2.6, 0); mundo.corta();
  let portada = null, listo = false; try { portada = createPortada(document.getElementById('portada'), document.getElementById('v-home')); } catch { document.getElementById('portada').hidden = true; }   // sin WebGL2, la plaza de siempre
  return { mundo, frame(dt, t, juega) {
    if (portada && document.body.dataset.v === 'home') { portada.frame(dt); if (listo) return; listo = true; }   // el mundo se pinta una vez detrás, para que entrar en la sala no dé un tirón
    for (const u of g) { u.G.visible = !juega; if (!juega) u.frame(dt); }
    if (!juega) { if (mundo.campo !== 'plaza0') mundo.pon('plaza', 0); ruleta.G.visible = true; a += dt * .35; ruleta.pon(a); ruleta.frame(dt); ruleta.G.scale.setScalar(1); const alto = innerHeight > innerWidth; mundo.mira(Math.sin(t * .16) * 5, alto ? 6.5 : 5.4, alto ? 22 : 15, alto ? 0 : -5.4, alto ? (innerHeight < 760 ? 4.6 : 1.9) : 4.4, 0, 2); if ((prox -= dt) < 0) { prox = 1.4 + Math.random() * 2; g[Math.random() * 4 | 0].haz('saluda'); } }
    mundo.frame(dt, t);
  } };
}
