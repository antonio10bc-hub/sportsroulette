// BRISA: ráfagas de papel que cruzan el campo hacia donde sopla. Con más viento son más, más largas y más rápidas. Finas por la cola y gruesas por la punta: el sentido se lee hasta en una foto.
import * as THREE from 'three';
const MAX = 9, TR = 18, R = .3, VUELTA = 2 * Math.PI * R, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
const azar = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }, suave = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
// ancho: hasta dónde llega a cada lado; carriles: [y, z] por donde pasan las ráfagas; cam: la cámara, para que de lejos no se queden en un hilo
export function createBrisa({ ancho, carriles, cam }) {
  const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .62, depthWrite: false }), MAX * TR), o = new THREE.Object3D(), P = [0, 0, 0]; m.frustumCulled = false; m.count = 0;
  const S = Array.from({ length: MAX }, (_, i) => ({ u: azar(i, 1), n: i })); let w = 0, hay = 0;
  // punto del camino a u metros del principio: ondea un poco y, en una de cada tres, da una vuelta entera
  const punto = (u, q, giro) => { let x = u, y = 0, a = 0; if (giro) { const c = u - ancho * giro; if (c > 0) { const k = Math.min(1, c / VUELTA); a = k * 2 * Math.PI; x = u - Math.min(c, VUELTA) + Math.sin(a) * R; y = (1 - Math.cos(a)) * R; } } P[0] = x - ancho; P[1] = y + Math.sin(x * .9 + q * 6) * .13; P[2] = a + Math.cos(x * .9 + q * 6) * .117; };
  return { m, frame(dt, v) {
    if (v !== w) { hay = Math.max(0, hay - dt * 3); if (!hay) w = v; } else hay = Math.min(1, hay + dt * 1.6);   // al cambiar el viento, se va y vuelve ya del otro lado
    const f = Math.min(1.2, Math.abs(w)), d = Math.sign(w), largo = 1.1 + f * 1.3, cuantas = f < .05 ? 0 : Math.round(3 + f * 5); let n = 0;
    for (let i = 0; i < cuantas && hay > 0; i++) {
      const s = S[i], q = azar(s.n, 2), giro = s.n % 3 === 1 ? .6 + q * .6 : 0, total = ancho * 2 + largo + (giro ? VUELTA : 0); if (!quieto) s.u += dt * (1.6 + f * 4.4) * (.8 + q * .4) / total; if (s.u > 1) { s.u = 0; s.n += MAX; }
      const [y, z] = carriles[(s.n * 5 + i) % carriles.length], cab = s.u * total, lejos = Math.max(1, Math.min(2.4, Math.abs(cam.position.z - z) / 7.5)), vida = lejos * hay * suave(s.u * 5) * suave((1 - s.u) * 5), tr = largo / TR;
      for (let k = 0; k < TR; k++) { punto(cab - largo + (k + .5) * tr, q, giro); const g = (.018 + .05 * Math.sin(Math.min(1, (k + 1) / TR * 1.12) * Math.PI * .5) ** 2) * vida; o.position.set(P[0] * d, y + (q - .5) * .4 + P[1], z); o.rotation.z = P[2] * d; o.scale.set(tr * 1.005, g, .03); o.updateMatrix(); m.setMatrixAt(n++, o.matrix); }
    }
    m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = true;
  } };
}
