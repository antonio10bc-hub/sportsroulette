// MUNDO: un solo escenario de bloques que se transforma. Cambiar de campo hunde los bloques en ola y los levanta con la forma nueva.
// Se pinta en pequeño y se amplía a cuadros, con contorno de tinta y cielo de bandas.
import * as THREE from 'three';
import { boxGeo, solid, toon } from './voxel.js';
import { CAMPOS, publico } from './campos.js';
THREE.ColorManagement.enabled = false;
const S = .5, GX = 56, GZ = 56, N = GX * GZ, NB = 420, HUNDE = .42, SUBE = .62, OLA = .95;
export const TRANSICION = HUNDE + SUBE + OLA;   // lo que tarda en cambiar de campo
const quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
// CALIDAD: 0 la buena, 1 y 2 para móviles que no llegan. Se pinta más pequeño y se mueve menos público. Baja sola si los fotogramas van lentos; ?lite=1 fuerza la 2
const ALTO = [[560, 440], [430, 350], [330, 280]], LENTO = 27, GUARDA = 'calidad';
export function createMundo(canvas) {
  let nivel = 0, prev = 0, salta = false, fijo = false, nf = 0, suma = 0, antes = 0, par = 0; try { nivel = new URLSearchParams(location.search).get('lite') ? 2 : Math.min(2, +sessionStorage.getItem(GUARDA) || (navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2 ? 1 : 0)); } catch {}
  // mide el tiempo real entre fotogramas, de 80 en 80. Un parón largo (cambiar de app) no cuenta
  const mide = () => { const n = performance.now(), d = n - antes; antes = n; if (d > 250 || fijo) return; suma += d; if (++nf < 80) return; const m = suma / nf; nf = suma = 0; if (salta) { salta = false; return; }
    // si bajar no ha servido (ahorro de batería: 30 fotogramas fijos), se deja como estaba
    if (prev) { if (m > prev * .88) { nivel--; fijo = true; try { sessionStorage.setItem(GUARDA, nivel); } catch {} api.resize(); return; } prev = 0; }
    if (m > LENTO && nivel < 2) { nivel++; prev = m; salta = true; try { sessionStorage.setItem(GUARDA, nivel); } catch {} api.resize(); } };
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); gl.setPixelRatio(1); gl.outputColorSpace = THREE.LinearSRGBColorSpace;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(56, 1, .3, 400), sun = new THREE.DirectionalLight(0xfff2dc, 2.3), hemi = new THREE.HemisphereLight(0xffffff, 0xb8a0c8, 1.9); sun.position.set(-18, 40, 26); scene.add(cam, sun, hemi);
  // suelo: una columna por casilla, con el costado más oscuro que la tapa
  const cg = boxGeo([[1, 1, 1, 0xffffff, 0, 0, 0]]), cc = cg.attributes.color, cn = cg.attributes.normal, cp = cg.attributes.position; for (let i = 0; i < cc.count; i++) { const k = cn.getY(i) > .5 ? 1 : cp.getY(i) > 0 ? .8 : .46; cc.setXYZ(i, k, k, k * 1.02); }
  const suelo = new THREE.InstancedMesh(cg, toon, N), mm = suelo.instanceMatrix.array, col = new Float32Array(N * 3); suelo.instanceColor = new THREE.InstancedBufferAttribute(col, 3); suelo.frustumCulled = false; scene.add(suelo); mm.fill(0); for (let i = 0; i < N; i++) mm[i * 16 + 15] = 1;
  const vacio = () => ({ h: new Float32Array(N).fill(-99), d: new Float32Array(N), c: new Float32Array(N * 3) });
  let de = vacio(), a = vacio(), ola = new Float32Array(N), t0 = 9, nombre = '', piezas = null, viejas = null, cambiado = true;
  const pinta = (i, x, z, h, d, k) => { const m = i * 16; mm[m] = mm[m + 10] = k ? S * 1.002 : 0; mm[m + 5] = d * k; mm[m + 12] = x; mm[m + 13] = h - d * k / 2; mm[m + 14] = z; };
  function llena(o, def, n) { for (let i = 0; i < N; i++) { const x = (i % GX - GX / 2 + .5) * S, z = ((i / GX | 0) - GZ / 2 + .5) * S, q = def.suelo(x, z, n); if (!q) { o.h[i] = -99; continue; } o.h[i] = q[0]; const s = Math.sin(x * 12.9 + z * 78.2) * 43758.5, r = s - Math.floor(s), b = Math.hypot(x, z); o.d[i] = 1 + r * 1.1 + Math.max(0, 1 - b / 13) * 3.4; o.c[i * 3] = (q[1] >> 16 & 255) / 255; o.c[i * 3 + 1] = (q[1] >> 8 & 255) / 255; o.c[i * 3 + 2] = (q[1] & 255) / 255; } }
  // público
  const GEN = 90, gente = new THREE.InstancedMesh(boxGeo([[.56, .5, .4, 0xffffff, 0, .25, 0]]), new THREE.MeshLambertMaterial({ vertexColors: true }), GEN); const caras = new THREE.InstancedMesh(boxGeo([[.44, .4, .4, 0xf6cfa8, 0, .7, 0], [.48, .14, .44, 0x5a3a28, 0, .94, -.01], [.46, .3, .1, 0x5a3a28, 0, .78, -.2], [.07, .1, .04, 0x2a1c12, -.1, .72, .2], [.07, .1, .04, 0x2a1c12, .1, .72, .2]]), toon, GEN); caras.instanceMatrix = gente.instanceMatrix; caras.frustumCulled = gente.frustumCulled = false; scene.add(caras); gente.count = 0; gente.setColorAt(0, new THREE.Color()); scene.add(gente); let sitios = [], pub = 0;
  // chispas y confeti: un lote de cubos
  const bits = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), NB), P = [], o = new THREE.Object3D(), tc = new THREE.Color(); bits.frustumCulled = false; bits.count = 0; bits.setColorAt(0, tc); scene.add(bits);
  // nubes: siempre detrás de la isla, para que al pasar nunca tapen el campo
  const nubes = []; for (let i = 0; i < 9; i++) { const w = 2.4 + i % 3, m = solid([[w, .6, 1.6, 0xffffff, 0, 0, 0], [w * .6, .6, 1.2, 0xffffff, w * .12, .55, 0], [w * .55, .4, 1.3, 0xf2f4ff, -w * .2, -.4, 0]]); m.position.set((i % 2 ? 1 : -1) * (13 + i * 2.2), -9 + i * 2.3, -34 - (i * 13) % 24); nubes.push(m); scene.add(m); }

  const U = { t: { value: null }, d: { value: null }, px: { value: new THREE.Vector2() }, a: { value: new THREE.Color(0xff9a5c) }, b: { value: new THREE.Color(0xffd9a0) }, flash: { value: 0 }, gris: { value: 0 } };
  const post = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `uniform sampler2D t, d; uniform vec2 px; uniform vec3 a, b; uniform float flash, gris; varying vec2 u; float iz(vec2 o){ float z = texture2D(d, u + o * px).r * 2. - 1.; return (400.3 - z * 399.7) / 240.; }
      void main(){ vec4 c = texture2D(t, u); float w = iz(vec2(0.)), l = iz(vec2(1., 0.)) + iz(vec2(-1., 0.)) + iz(vec2(0., 1.)) + iz(vec2(0., -1.)) - 4. * w; vec3 k = mix(b, a, floor(u.y * 14. + .5) / 14.);
        c.rgb = c.a < .5 ? k : mix(c.rgb, vec3(.11, .07, .1), smoothstep(.07, .16, -l / w) * (1. - smoothstep(50., 110., 1. / w)) * .92); c.rgb = mix(c.rgb, vec3(dot(c.rgb, vec3(.3, .59, .11))) * vec3(.74, .76, .88), gris * .72); gl_FragColor = vec4(mix(c.rgb, vec3(1.), flash), 1.); }` });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post), ps = new THREE.Scene(), pc = new THREE.Camera(); quad.frustumCulled = false; ps.add(quad);
  const rt = new THREE.WebGLRenderTarget(1, 1, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); rt.depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType); U.t.value = rt.texture; U.d.value = rt.depthTexture;
  const pos = new THREE.Vector3(0, 9, 17), mir = new THREE.Vector3(0, 1, 0), qp = pos.clone(), qm = mir.clone(), V = new THREE.Vector3(), cielo = [new THREE.Color(0xff9a5c), new THREE.Color(0xffd9a0)]; let k = 3, tiembla = 0, gris = 0;
  const suelta = g => g && (scene.remove(g), g.traverse(m => m.geometry?.dispose()));
  const api = {
    THREE, scene, cam, animo: .15, actores: new THREE.Group(), get campo() { return nombre; }, medida: [0, 0], get memoria() { return gl.info.memory.geometries; }, get nivel() { return nivel; }, apaga(v) { gris = v; }, get quieta() { return t0 >= TRANSICION; }, get avance() { return Math.min(1, t0 / TRANSICION); },
    resize() { const w = innerWidth, h = innerHeight, H = Math.round(Math.min(h, ALTO[nivel][h > w ? 0 : 1])), X = Math.max(1, Math.round(H * w / h)); gl.setSize(X, H, false); rt.setSize(X, H); U.px.value.set(1 / X, 1 / H); cam.aspect = w / h; cam.fov = cam.aspect < .8 ? 62 : 46; cam.updateProjectionMatrix(); },
    // transforma el escenario. n: cuántos juegan; ya: sin animación
    pon(c, n = 2, ya = false) {
      const id = c + n; if (id === nombre) return; nombre = id; const def = CAMPOS[c]; if (t0 < TRANSICION) fija(); de = a; a = vacio(); llena(a, def, n);
      for (let i = 0; i < N; i++) { const x = i % GX - GX / 2, z = (i / GX | 0) - GZ / 2; ola[i] = Math.min(OLA, Math.hypot(x, z) / 38 * OLA + (i * 7919 % 97) / 97 * .1); }
      suelta(viejas); viejas = piezas; piezas = solid(def.piezas(n)); piezas.scale.setScalar(0); scene.add(piezas); sitios = def.gente(n).slice(0, GEN); pub = 0; cielo[0].setHex(def.cielo[0]); cielo[1].setHex(def.cielo[1]); t0 = ya || quieto ? TRANSICION : 0; cambiado = true; if (t0) { suelta(viejas); viejas = null; U.a.value.copy(cielo[0]); U.b.value.copy(cielo[1]); }
      sitios.forEach((_, i) => gente.setColorAt(i, tc.setHex(publico(i)))); if (gente.instanceColor) gente.instanceColor.needsUpdate = true;
    },
    mira(x, y, z, lx, ly, lz, vel = 3) { qp.set(x, y, z); qm.set(lx, ly, lz); k = vel; }, corta() { pos.copy(qp); mir.copy(qm); }, golpe(v) { if (!quieto) tiembla = Math.max(tiembla, v); }, destello(v) { if (!quieto) U.flash.value = v; },
    pantalla(x, y, z) { V.set(x, y, z).project(cam); return [(V.x * .5 + .5) * innerWidth, (.5 - V.y * .5) * innerHeight]; },
    chispas(x, y, z, n, v, c, s = .16, papel = false) { for (let i = 0; i < n && P.length < NB >> nivel; i++) { const q = Math.random() * 6.28, r = v * (.25 + Math.random() * .75); P.push({ x, y, z, vx: Math.cos(q) * r, vy: v * (.5 + Math.random()), vz: Math.sin(q) * r, s: s * (.6 + Math.random() * .8), t: 0, papel, c: Array.isArray(c) ? c[i % c.length] : c }); } },
    frame(dt, t) {
      mide(); par++;
      if (cambiado) { t0 += dt; bloques(); if (t0 >= TRANSICION) { cambiado = false; suelta(viejas); viejas = null; } }
      const q = Math.min(1, dt * 2.6); U.a.value.lerp(cielo[0], q); U.b.value.lerp(cielo[1], q); U.flash.value = Math.max(0, U.flash.value - dt * 3); U.gris.value += (gris - U.gris.value) * Math.min(1, dt * 5);
      pub = Math.min(1, pub + dt * (t0 > HUNDE + .3 ? 2 : 0)); caras.count = gente.count = Math.min(GEN, sitios.length); if (!nivel || par % (nivel * 2) === 0 || pub < 1) { sitios.forEach(([x, y, z], i) => { const an = api.animo; o.position.set(x, y + Math.max(0, Math.sin(t * (6 + i % 5) + i * 1.7)) * an * .5, z); o.rotation.set(0, Math.atan2(-x, -z), 0); o.scale.setScalar(pub * (.9 + i % 3 * .08) + .001); o.updateMatrix(); gente.setMatrixAt(i, o.matrix); }); gente.instanceMatrix.needsUpdate = true; }
      for (const [i, m] of nubes.entries()) { m.position.x += dt * (.12 + i * .03); if (m.position.x > 36) m.position.x = -36; }
      const f = 1 - Math.exp(-k * dt); pos.lerp(qp, f); mir.lerp(qm, f); tiembla = Math.max(0, tiembla - dt * 2.2); cam.position.copy(pos); if (tiembla) cam.position.add(V.set(Math.random() - .5, Math.random() - .5, 0).multiplyScalar(tiembla * .5)); cam.lookAt(mir); cam.updateMatrixWorld();
      let n = 0; for (let i = P.length; i--;) { const p = P[i]; p.t += dt; if (p.papel) { p.vx *= 1 - dt * 1.6; p.vz *= 1 - dt * 1.6; p.vy = Math.max(-1.7, p.vy - 9 * dt); } else p.vy -= 15 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.t > (p.papel ? 3.2 : 1.2) || p.y < -4) P.splice(i, 1); }
      for (const p of P) { o.position.set(p.x, p.y, p.z); o.rotation.set(p.papel ? p.t * 6 : 0, p.papel ? p.t * 4 : 0, 0); const s = p.s * (p.papel ? 1 : Math.max(.15, 1 - p.t * .8)); o.scale.set(s, p.papel ? s * .15 : s, s); o.updateMatrix(); bits.setMatrixAt(n, o.matrix); bits.setColorAt(n++, tc.setHex(p.c)); } bits.count = n; bits.instanceMatrix.needsUpdate = true; bits.instanceColor.needsUpdate = true;
      gl.setRenderTarget(rt); gl.setClearColor(0, 0); gl.clear(); gl.render(scene, cam); api.medida[0] = gl.info.render.calls; api.medida[1] = gl.info.render.triangles; gl.setRenderTarget(null); gl.render(ps, pc);
    },
  };
  function fija() { t0 = TRANSICION; bloques(); }
  function bloques() {
    for (let i = 0; i < N; i++) {
      const u = t0 - ola[i], x = (i % GX - GX / 2 + .5) * S, z = ((i / GX | 0) - GZ / 2 + .5) * S;
      if (u < HUNDE) { if (de.h[i] < -50) { pinta(i, x, z, 0, 0, 0); continue; } const k = Math.max(0, u / HUNDE), y = k * k * 9; pinta(i, x, z, de.h[i] - y, de.d[i], 1 - k * k * .9); col.set(de.c.subarray(i * 3, i * 3 + 3), i * 3); }
      else { if (a.h[i] < -50) { pinta(i, x, z, 0, 0, 0); continue; } const k = Math.min(1, (u - HUNDE) / SUBE) - 1, e = 1 + 2.4 * k * k * k + 1.4 * k * k; pinta(i, x, z, a.h[i] - (1 - e) * 8, a.d[i], Math.max(.1, Math.min(1, e))); col.set(a.c.subarray(i * 3, i * 3 + 3), i * 3); }
    }
    suelo.instanceMatrix.needsUpdate = suelo.instanceColor.needsUpdate = true;
    if (viejas) { const s = Math.max(0, 1 - t0 / .4); viejas.scale.set(1, s, 1); viejas.position.y = -(1 - s) * 2; }
    if (piezas) { const k = Math.max(0, Math.min(1, (t0 - TRANSICION + .75) / .7)) - 1, e = 1 + 2.7 * k * k * k + 1.7 * k * k; piezas.scale.set(1, Math.max(.001, e), 1); piezas.visible = k > -1; }
  }
  scene.add(api.actores); api.resize(); addEventListener('resize', api.resize); return api;
}
