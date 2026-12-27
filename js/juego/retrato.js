// RETRATO: el muñeco del editor y las miniaturas de peinados y sombreros. Usa un lienzo propio, que se suelta al cerrar.
import * as THREE from 'three';
import { boxGeo, toon, muneco, cabeza } from './voxel.js';
import { gorro } from './gorros.js';
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
export function createRetrato(cv) {
  const gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); gl.setPixelRatio(1); gl.setSize(480, 480, false); gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 30), sun = new THREE.DirectionalLight(0xfff0cf, 1.3); sun.position.set(-3, 6, 6); scene.add(sun, new THREE.HemisphereLight(0xffffff, 0xffe2c8, 2.65));
  let u = null, antes = 0, t = 0, vivo = true; const suelta = o => { scene.remove(o); o.traverse(m => m.geometry?.dispose()); };
  const mira = (y, d) => { cam.position.set(0, y + d * .12, d); cam.lookAt(0, y, 0); };
  function saca(dt) { if (!u) return; t += dt; u.corre = quieto ? 0 : .8; u.frame(dt); u.G.rotation.y = .45 + (quieto ? 0 : Math.sin(t * .7) * .55); mira(1.22, 6.9); gl.render(scene, cam); }
  function paso(n) { if (!vivo) return; requestAnimationFrame(paso); const dt = Math.min(.05, (n - antes) / 1000); antes = n; if (!quieto) saca(dt); }
  requestAnimationFrame(paso);
  return {
    viste(p, a) { const g = u?.G; u = muneco(p.id, p.color, a); if (g) suelta(g); scene.add(u.G); saca(0); },
    // una miniatura: la cabeza con ese peinado, o solo el sombrero. Se pinta en el mismo lienzo y se copia
    mini(k, color, a, solo) {
      const c = parseInt(color.slice(1), 16), m = new THREE.Mesh(boxGeo(solo ? gorro(a.so, c) : cabeza(c, a)), toon), x = k.getContext('2d'); m.rotation.y = .5; if (u) u.G.visible = false; scene.add(m);
      m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; const an = (b.max.x - b.min.x) * .88 + (b.max.z - b.min.z) * .48, al = (b.max.y - b.min.y) * 1.33 + .25; mira((b.min.y + b.max.y) / 2, solo ? Math.max(3.2, Math.max(an, al) * 2.45 + .5) : 3.4);   // que quepa entero, sea como sea
      gl.render(scene, cam); x.clearRect(0, 0, k.width, k.height); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, 60, 480, 360, 0, 0, k.width, k.height); suelta(m); if (u) u.G.visible = true;
    },
    fuera() { vivo = false; if (u) suelta(u.G); gl.dispose(); gl.forceContextLoss(); },
  };
}
