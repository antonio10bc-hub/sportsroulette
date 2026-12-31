// MUNDO: un solo escenario de bloques que se transforma. Cambiar de campo hunde los bloques en ola y los levanta con la forma nueva.
// El aspecto (cartulina, cielo de papel) está en carton.js; aquí van la luz, las sombras y la calidad.
import * as THREE from 'three';
import { boxGeo, solid, toon, luz } from './voxel.js';
import { cartulina, acabado, fino } from './carton.js';
import { CAMPOS, publico } from './campos.js';
THREE.ColorManagement.enabled = false;
const S = .5, GX = 56, GZ = 56, N = GX * GZ, NB = 420, HUNDE = .42, SUBE = .62, OLA = .95;
export const TRANSICION = HUNDE + SUBE + OLA;   // lo que tarda en cambiar de campo
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
// CALIDAD: 0 la buena, 1 y 2 para móviles que no llegan. Se pinta más pequeño, con sombras más simples (o sin ellas) y se mueve menos público. Baja sola si los fotogramas van lentos; ?lite=1 fuerza la 2
const CALIDAD = [{ alto: 1100, dpr: 1.5, muestras: 4, sombra: 2048, rincon: 1 }, { alto: 720, dpr: 1, muestras: 4, sombra: 1024, rincon: 0 }, { alto: 480, dpr: 1, muestras: 0, sombra: 0, rincon: 0 }], LENTO = 27, GUARDA = 'calidad', DIAS = 7;
// lo aprendido en este móvil vale unos días: así no repite cada vez el arranque a tirones
const recuerda = n => { try { localStorage.setItem(GUARDA, JSON.stringify([n, Date.now()])); } catch {} }, sabida = () => { try { const [n, t] = JSON.parse(localStorage.getItem(GUARDA)); return Date.now() - t < DIAS * 864e5 && [0, 1, 2].includes(n) ? n : null; } catch { return null; } };
export function createMundo(canvas) {
  let nivel = new URLSearchParams(location.search).get('lite') ? 2 : sabida() ?? (navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2 ? 1 : 0), prev = 0, venia = 0, salta = false, fijo = false, nf = 0, suma = 0, malos = 0, antes = 0, par = 0;
  // mide el tiempo real entre fotogramas, de 80 en 80. Un parón largo (cambiar de app) no cuenta
  const mide = () => { const n = performance.now(), d = n - antes; antes = n; if (d > 250 || fijo) return; suma += d; if (d > 45) malos++; const ahogo = ++nf >= 24 && malos > nf * .8 && !prev && !salta; if (nf < 80 && !ahogo) return; const m = suma / nf; nf = suma = malos = 0; if (salta) { salta = false; return; }
    // si bajar no ha servido (ahorro de batería: 30 fotogramas fijos), se deja como estaba
    if (prev) { if (m > prev * .88) { nivel = venia; fijo = true; recuerda(nivel); api.resize(); return; } prev = 0; }
    if (m > LENTO && nivel < 2) { venia = nivel; nivel = ahogo ? 2 : nivel + 1; prev = m; salta = true; recuerda(nivel); api.resize(); } };   // si va ahogado no espera: de golpe a la más ligera
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); gl.setPixelRatio(1); gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(56, 1, .3, 400), sun = new THREE.DirectionalLight(0xfff0cf, 1.3), hemi = new THREE.HemisphereLight(0xffffff, 0xffe2c8, 2.65), relleno = new THREE.DirectionalLight(0xfff6e8, .3); sun.position.set(-18, 34, 24); gl.shadowMap.enabled = true; gl.shadowMap.autoUpdate = false; gl.shadowMap.type = THREE.PCFSoftShadowMap; Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 17, bottom: -17, near: 5, far: 90 }); sun.shadow.normalBias = .035; sun.shadow.bias = -.0004; sun.shadow.radius = 3; cartulina(toon); scene.add(cam, sun, hemi, relleno, relleno.target);
  // suelo: una columna por casilla
  const suelo = new THREE.InstancedMesh(boxGeo([[1, 1, 1, 0xffffff, 0, 0, 0]]), cartulina(new THREE.MeshLambertMaterial({ vertexColors: true }), true), N), mm = suelo.instanceMatrix.array, col = new Float32Array(N * 3); suelo.instanceColor = new THREE.InstancedBufferAttribute(col, 3); suelo.frustumCulled = false; suelo.castShadow = suelo.receiveShadow = true; scene.add(suelo); mm.fill(0); for (let i = 0; i < N; i++) mm[i * 16 + 15] = 1;
  const vacio = () => ({ h: new Float32Array(N).fill(-99), d: new Float32Array(N), c: new Float32Array(N * 3) });
  let de = vacio(), a = vacio(), ola = new Float32Array(N), t0 = 9, nombre = '', piezas = null, viejas = null, cambiado = true;
  const pinta = (i, x, z, h, d, k) => { const m = i * 16; mm[m] = mm[m + 10] = S * 1.002; mm[m + 5] = d * k; mm[m + 12] = x; mm[m + 13] = h - d * k / 2; mm[m + 14] = z; };
  function llena(o, def, n) { for (let i = 0; i < N; i++) { const x = (i % GX - GX / 2 + .5) * S, z = ((i / GX | 0) - GZ / 2 + .5) * S, q = def.suelo(x, z, n); if (!q) { o.h[i] = -99; continue; } o.h[i] = q[0]; const s = Math.sin(x * 12.9 + z * 78.2) * 43758.5, r = s - Math.floor(s), b = Math.hypot(x, z); o.d[i] = 1 + r * 1.1 + Math.max(0, 1 - b / 13) * 3.4; o.c[i * 3] = (q[1] >> 16 & 255) / 255; o.c[i * 3 + 1] = (q[1] >> 8 & 255) / 255; o.c[i * 3 + 2] = (q[1] & 255) / 255; } }
  // público
  const GEN = 90, gente = new THREE.InstancedMesh(boxGeo([[.56, .5, .4, 0xffffff, 0, .25, 0]]), toon, GEN); const caras = new THREE.InstancedMesh(boxGeo([[.44, .4, .4, 0xf6cfa8, 0, .7, 0], [.48, .14, .44, 0x5a3a28, 0, .94, -.01], [.46, .3, .1, 0x5a3a28, 0, .78, -.2], [.07, .1, .04, 0x2a1c12, -.1, .72, .2], [.07, .1, .04, 0x2a1c12, .1, .72, .2]]), toon, GEN); caras.instanceMatrix = gente.instanceMatrix; caras.frustumCulled = gente.frustumCulled = false; caras.receiveShadow = gente.receiveShadow = gente.castShadow = true; scene.add(caras); gente.count = 0; gente.setColorAt(0, new THREE.Color()); scene.add(gente); let sitios = [], pub = 0, desnudo = false, brota = 1;   // desnudo: solo el suelo, sin nada encima ni público
  // chispas y confeti: un lote de cubos
  const bits = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), NB), P = [], o = new THREE.Object3D(), tc = new THREE.Color(); bits.frustumCulled = false; bits.count = 0; bits.setColorAt(0, tc); scene.add(bits);
  const U = { t: { value: null }, d: { value: null }, px: { value: new THREE.Vector2() }, asp: { value: 1 }, foco: { value: 1 }, rincon: { value: 0 }, fino: { value: 1 }, flash: { value: 0 }, gris: { value: 0 }, tor: { value: 0 }, rayo: { value: 0 }, seno: { value: 0 }, sop: { value: 1 }, tt: { value: 0 }, nie: { value: 0 }, nd: { value: 30 }, noc: { value: 0 }, fue: { value: 0 }, fi: { value: 1 }, fo: { value: new THREE.Vector4(-9, 0, 1, 1) }, fb: { value: new THREE.Vector3(-9, 0, 1) } };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), acabado(U)), ps = new THREE.Scene(), pc = new THREE.Camera(); quad.frustumCulled = false; ps.add(quad);
  let rt = null, hecho = -1;
  function calidad(X, H) { const q = CALIDAD[nivel]; if (hecho !== nivel) { hecho = nivel; rt?.dispose(); rt = new THREE.WebGLRenderTarget(X, H, { samples: q.muestras }); rt.depthTexture = new THREE.DepthTexture(X, H, THREE.UnsignedIntType); U.t.value = rt.texture; U.d.value = rt.depthTexture; U.rincon.value = q.rincon; U.fino.value = nivel < 2 ? 1 : 0; fino(nivel < 2); luz.sombras = sun.castShadow = !!q.sombra; if (q.sombra) { sun.shadow.map?.dispose(); sun.shadow.map = null; sun.shadow.mapSize.set(q.sombra, q.sombra); } } else rt.setSize(X, H); }
  const pos = new THREE.Vector3(0, 9, 17), mir = new THREE.Vector3(0, 1, 0), qp = pos.clone(), qm = mir.clone(), V = new THREE.Vector3(); let k = 3, tiembla = 0, gris = 0, truena = 0, cae = 0, densa = 0, noche = 0, nieva = false, vuelta = 1;
  const suelta = g => g && (scene.remove(g), g.traverse(m => m.geometry?.dispose()));
  const api = {
    THREE, scene, cam, animo: .15, actores: new THREE.Group(), get campo() { return nombre; }, medida: [0, 0], get memoria() { return gl.info.memory.geometries; }, get nivel() { return nivel; }, apaga(v) { gris = v; },
    // TORMENTA: cielo negro, lluvia, rayos y hojas volando. sopla: hacia dónde va el viento; alRayo: para que suene el trueno
    // CLIMA del cambio especial que toque: huracan, niebla, noche, fuego, luna o hielo; con cualquier otra cosa, buen tiempo
    clima(s) { this.tormenta(s === 'huracan'); densa = s === 'niebla' ? .6 : 0; noche = s === 'noche' || s === 'fuego' || s === 'luna' ? 1 : 0; if (noche) { U.fue.value = s === 'fuego' ? 1 : 0; U.fi.value = 1; } nieva = s === 'hielo'; U.nd.value = 30; if (s === 'luna') { U.fo.value.set(0, 5, 60, 60); U.fi.value = .85; } else if (noche) U.fo.value.x = -9; if (noche) U.fb.value.x = -9; },   // en la Luna, cielo de noche con el campo iluminado entero
    bruma(v, x, y, z) { densa = v; U.nd.value = cam.position.distanceTo(V.set(x, y, z)); },   // v: de 0 a 1, cuánto tapa lo que hay en ese punto
    foco(x, y, z, radio = 2.1, luz = 1) { U.fi.value = luz; const d = cam.position.distanceTo(V.set(x, 0, z)), r = radio * U.foco.value * U.px.value.y / d, s = Math.max(.18, (cam.position.y - 0) / d), a = U.asp.value; V.project(cam); U.fo.value.set((V.x * .5 + .5) * a, V.y * .5 + .5, r, r * s); V.set(x, y, z).project(cam); U.fb.value.set((V.x * .5 + .5) * a, V.y * .5 + .5, r * .5); },
    hay: false, sopla: 1, alRayo: null, tormenta(v) { if (v && !this.hay) truena = 1.1; this.hay = v; }, get quieta() { return t0 >= TRANSICION; }, get avance() { return Math.min(1, t0 / TRANSICION); },
    resize() { const w = innerWidth, h = innerHeight, q = CALIDAD[nivel], H = Math.max(1, Math.round(Math.min(h * Math.min(q.dpr, devicePixelRatio || 1), q.alto))), X = Math.max(1, Math.round(H * w / h)); gl.setSize(X, H, false); calidad(X, H); U.px.value.set(1 / X, 1 / H); U.asp.value = w / h; cam.aspect = w / h; cam.fov = cam.aspect < .8 ? 62 : 46; U.foco.value = H / 2 / Math.tan(cam.fov * Math.PI / 360); cam.updateProjectionMatrix(); },
    // vacio(true): solo el suelo del campo. Al volver, las cosas brotan y llega el público
    vacio(v) { if (v === desnudo) return; desnudo = v; if (!v) { brota = 0; pub = 0; } },
    // gira(true): pone lo que rodea al campo (gradas, árboles) al otro lado, para mirarlo desde detrás
    gira(v) { vuelta = v ? -1 : 1; if (piezas) piezas.rotation.y = v ? Math.PI : 0; },
    // transforma el escenario. n: cuántos juegan; ya: sin animación
    pon(c, n = 2, ya = false) {
      const id = c + n; if (id === nombre) return; nombre = id; vuelta = 1; const def = CAMPOS[c]; if (t0 < TRANSICION) fija(); de = a; a = vacio(); llena(a, def, n);
      for (let i = 0; i < N; i++) { const x = i % GX - GX / 2, z = (i / GX | 0) - GZ / 2; ola[i] = Math.min(OLA, Math.hypot(x, z) / 38 * OLA + (i * 7919 % 97) / 97 * .1); }
      suelta(viejas); viejas = piezas; piezas = solid(def.piezas(n)); piezas.scale.setScalar(0); scene.add(piezas); sitios = def.gente(n).slice(0, GEN); pub = 0; t0 = ya || quieto ? TRANSICION : 0; cambiado = true; if (t0) { suelta(viejas); viejas = null; }
      sitios.forEach((_, i) => gente.setColorAt(i, tc.setHex(publico(i)))); if (gente.instanceColor) gente.instanceColor.needsUpdate = true;
    },
    mira(x, y, z, lx, ly, lz, vel = 3) { qp.set(x, y, z); qm.set(lx, ly, lz); k = vel; }, corta() { pos.copy(qp); mir.copy(qm); }, golpe(v) { if (!quieto) tiembla = Math.max(tiembla, v); }, destello(v) { if (!quieto) U.flash.value = v; },
    pantalla(x, y, z) { V.set(x, y, z).project(cam); return [(V.x * .5 + .5) * innerWidth, (.5 - V.y * .5) * innerHeight]; },
    chispas(x, y, z, n, v, c, s = .16, papel = false) { for (let i = 0; i < n && P.length < NB >> nivel; i++) { const q = Math.random() * 6.28, r = v * (.25 + Math.random() * .75); P.push({ x, y, z, vx: Math.cos(q) * r, vy: v * (.5 + Math.random()), vz: Math.sin(q) * r, s: s * (.6 + Math.random() * .8), t: 0, papel, c: Array.isArray(c) ? c[i % c.length] : c }); } },
    frame(dt, t) {
      mide(); par++;
      if (cambiado) { t0 += dt; bloques(); if (t0 >= TRANSICION) { cambiado = false; suelta(viejas); viejas = null; } }
      U.flash.value = Math.max(0, U.flash.value - dt * 3); clima(dt); U.gris.value += (gris - U.gris.value) * Math.min(1, dt * 5);
      pub = Math.min(1, pub + dt * (t0 > HUNDE + .3 ? 2 : 0)); caras.count = gente.count = desnudo ? 0 : Math.min(GEN, sitios.length); if (piezas && desnudo) piezas.visible = false; else if (piezas && brota < 1) { brota = Math.min(1, brota + dt / .55); const q = brota - 1; piezas.visible = true; piezas.scale.set(1, Math.max(.001, 1 + 2.7 * q * q * q + 1.7 * q * q), 1); } if (!nivel || par % (nivel * 2) === 0 || pub < 1) { sitios.forEach(([x, y, z], i) => { const an = api.animo; o.position.set(x * vuelta, y + Math.max(0, Math.sin(t * (6 + i % 5) + i * 1.7)) * an * .5, z * vuelta); o.rotation.set(0, Math.atan2(-x * vuelta, -z * vuelta), 0); o.scale.setScalar(pub * (.9 + i % 3 * .08) + .001); o.updateMatrix(); gente.setMatrixAt(i, o.matrix); }); gente.instanceMatrix.needsUpdate = true; }
      const f = 1 - Math.exp(-k * dt); pos.lerp(qp, f); mir.lerp(qm, f); tiembla = Math.max(0, tiembla - dt * 2.2); cam.position.copy(pos); if (tiembla) cam.position.add(V.set(Math.random() - .5, Math.random() - .5, 0).multiplyScalar(tiembla * .5)); cam.lookAt(mir); cam.updateMatrixWorld();
      // relleno: sale de la cámara y crece cuando el sol queda enfrente (celebraciones), para que las caras nunca estén a contraluz
      V.copy(cam.position).sub(mir).setY(0).normalize(); relleno.position.copy(cam.position); relleno.target.position.copy(mir); relleno.intensity = .3 + .9 * Math.min(1, Math.max(0, .5 - (V.x * -.6 + V.z * .8)));
      let n = 0; for (let i = P.length; i--;) { const p = P[i]; p.t += dt; if (p.papel) { p.vx *= 1 - dt * 1.6; p.vz *= 1 - dt * 1.6; p.vy = Math.max(-1.7, p.vy - 9 * dt); } else p.vy -= 15 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.t > (p.papel ? 3.2 : 1.2) || p.y < -4) P.splice(i, 1); }
      for (const p of P) { o.position.set(p.x, p.y, p.z); o.rotation.set(p.papel ? p.t * 6 : 0, p.papel ? p.t * 4 : 0, 0); const s = p.s * (p.papel ? 1 : Math.max(.15, 1 - p.t * .8)); o.scale.set(s, p.papel ? s * .15 : s, s); o.updateMatrix(); bits.setMatrixAt(n, o.matrix); bits.setColorAt(n++, tc.setHex(p.c)); } bits.count = n; bits.instanceMatrix.needsUpdate = true; bits.instanceColor.needsUpdate = true;
      gl.shadowMap.needsUpdate = !nivel || cambiado || par % 2 === 0;   // en calidad media las sombras van a la mitad de fotogramas
      gl.setRenderTarget(rt); gl.setClearColor(0, 0); gl.clear(); gl.render(scene, cam); api.medida[0] = gl.info.render.calls; api.medida[1] = gl.info.render.triangles; gl.setRenderTarget(null); gl.render(ps, pc);
    },
  };
  function clima(dt) {
    U.nie.value += (densa - U.nie.value) * Math.min(1, dt * 3); U.noc.value += (noche - U.noc.value) * Math.min(1, dt * 2.5); if (densa && !api.hay && !quieto) U.tt.value = (U.tt.value + dt) % 600;
    if (nieva && !quieto && (cae -= dt) < 0 && P.length < NB >> nivel + 1) { cae = .035 + nivel * .03; P.push({ x: mir.x + (Math.random() - .5) * 15, y: 4 + Math.random() * 4, z: mir.z + (Math.random() - .25) * 16, vx: .8, vy: -1.4, vz: 0, s: .15, t: 0, papel: true, c: 0xffffff }); }
    const v = U.tor.value += ((api.hay ? 1 : 0) - U.tor.value) * Math.min(1, dt * 2.2), r = U.rayo.value = Math.max(0, U.rayo.value - dt * 1.7); if (v < .004 && !api.hay) { if (v) { U.tor.value = U.rayo.value = 0; sun.intensity = 1.3; hemi.intensity = 2.65; } return; }
    sun.intensity = 1.3 - .85 * v + r * .5; hemi.intensity = 2.65 - .85 * v + r * .35; const w = api.sopla < 0 ? -1 : 1; U.sop.value += (w - U.sop.value) * Math.min(1, dt * 1.5); if (quieto || !api.hay) return; U.tt.value = (U.tt.value + dt) % 600;
    if ((truena -= dt) < 0) { truena = 3.8 + Math.random() * 4; U.seno.value = Math.random() * 9; U.rayo.value = 1; U.flash.value = Math.max(U.flash.value, .22); api.golpe(.22); api.alRayo?.(); }   // un solo fogonazo suave y espaciado
    if ((cae -= dt) < 0 && P.length < NB >> nivel + 1) { cae = .05 + nivel * .04; const x = mir.x + (Math.random() - .5) * 13, z = mir.z + (Math.random() - .3) * 15; if (Math.random() < .7) P.push({ x, y: .1, z, vx: w, vy: 2.4, vz: 0, s: .07, t: .5, c: 0xdcecff }); else P.push({ x: mir.x - w * 8, y: 1.5 + Math.random() * 4, z, vx: w * (13 + Math.random() * 8), vy: 3, vz: 0, s: .2, t: 0, papel: true, c: [0x7cc56c, 0xb98a4a, 0x5a9a48, 0xe0b060][Math.random() * 4 | 0] }); }
  }
  function fija() { t0 = TRANSICION; bloques(); }
  function bloques() {
    let n = 0;   // las casillas vacías no se mandan a la gráfica
    for (let i = 0; i < N; i++) {
      const u = t0 - ola[i], f = u < HUNDE ? de : a; if (f.h[i] < -50) continue; const x = (i % GX - GX / 2 + .5) * S, z = ((i / GX | 0) - GZ / 2 + .5) * S;
      if (f === de) { const k = Math.max(0, u / HUNDE); pinta(n, x, z, f.h[i] - k * k * 9, f.d[i], 1 - k * k * .9); }
      else { const k = Math.min(1, (u - HUNDE) / SUBE) - 1, e = 1 + 2.4 * k * k * k + 1.4 * k * k; pinta(n, x, z, f.h[i] - (1 - e) * 8, f.d[i], Math.max(.1, Math.min(1, e))); }
      col[n * 3] = f.c[i * 3]; col[n * 3 + 1] = f.c[i * 3 + 1]; col[n * 3 + 2] = f.c[i * 3 + 2]; n++;
    }
    suelo.count = n;
    suelo.instanceMatrix.needsUpdate = suelo.instanceColor.needsUpdate = true;
    if (viejas) { const s = Math.max(0, 1 - t0 / .4); viejas.scale.set(1, s, 1); viejas.position.y = -(1 - s) * 2; }
    if (piezas) { const k = Math.max(0, Math.min(1, (t0 - TRANSICION + .75) / .7)) - 1, e = 1 + 2.7 * k * k * k + 1.7 * k * k; piezas.scale.set(1, Math.max(.001, e), 1); piezas.visible = k > -1; }
  }
  scene.add(api.actores); api.resize(); addEventListener('resize', api.resize); return api;
}
