// CARTÓN: el aspecto del juego. Cartulina de colores vivos con cantos de cartón ondulado y un cielo de papel recortado. Todo sale por código, sin imágenes.
import * as THREE from 'three';
const RUIDO = `float h1(vec2 p){ p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + 1.), f.x), f.y); }
float fbm(vec2 p){ return n2(p) * .5 + n2(p * 2.1 + 7.) * .3 + n2(p * 4.3 + 3.) * .2; }`;
// fino: con fibra y grano de papel, o liso para los móviles que no llegan. Cambiarlo vuelve a compilar los materiales
let conFibra = true; const hechos = []; export function fino(v) { if (v === conFibra) return; conFibra = v; for (const m of hechos) m.needsUpdate = true; }
// convierte un material de vóxeles en cartulina. suelo: las casillas, con el costado ondulado; el resto lleva el canto del papel a la vista
export function cartulina(m, suelo = false) {
  m.onBeforeCompile = s => {
    s.vertexShader = 'attribute vec4 aE; varying vec4 vE; varying vec3 vP, vO;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n vE = aE; vO = normal; vP = ${suelo ? '(instanceMatrix * vec4(position, 1.)).xyz' : 'position'};`);
    s.fragmentShader = `varying vec4 vE; varying vec3 vP, vO; ${RUIDO}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { vec3 c = diffuseColor.rgb, a = abs(vO), kr = vec3(.93, .75, .51); vec2 q = a.y > a.x && a.y > a.z ? vP.xz : a.x > a.z ? vP.zy : vP.xy;
        c = mix(clamp(mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.12), 0., 1.), vec3(1., .914, .769), .09); ${conFibra ? 'c *= .93 + .05 * fbm(q * vec2(9., 60.)) + .05 * h1(floor(q * 90.));' : 'c *= .98;'}
        ${suelo ? 'if (a.y < .5) { float y = vP.y * 5., v = fract(y), o = .5 + .33 * sin(q.x * 38. + floor(y) * 2.); c = kr * mix(.66, 1.06, max(smoothstep(.09, .05, min(v, 1. - v)), smoothstep(.13, .07, abs(v - o)))); }'
      : 'if (min(vE.z, vE.w) > .3) { float b = min(min(vE.x, vE.z - vE.x), min(vE.y, vE.w - vE.y)); c = mix(kr * 1.12, c, smoothstep(.013, .022, b)); }'}
        diffuseColor.rgb = c; }`); };
  m.customProgramCacheKey = () => 'carton' + suelo + conFibra; m.needsUpdate = true; hechos.push(m); return m;
}
// acabado de pantalla: pone el cielo detrás, oscurece un poco los rincones y aplica el destello y el gris del repaso
export const acabado = U => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `uniform sampler2D t, d; uniform vec2 px; uniform float asp, foco, rincon, fino, flash, gris, tor, rayo, seno, sop, tt, nie, nd, noc, fue, fi; uniform vec4 fo; uniform vec3 fb; varying vec2 u; ${RUIDO}
  float iz(vec2 p){ float z = texture2D(d, p).r * 2. - 1.; return (400.3 - z * 399.7) / 240.; }
  float nube(vec2 p, vec2 o, float s){ p = (p - o) / s; float d = min(min(length(p) - .5, length(p - vec2(.55, -.12)) - .38), min(length(p + vec2(.55, .14)) - .36, length(p - vec2(.2, .22)) - .4)); return max(d, -.42 - p.y) * s; }
  // recorte pegado: sombra debajo, canto y papel
  vec3 pega(vec3 k, vec3 c, float d, float ds){ k *= 1. - .16 * smoothstep(.022, -.012, ds); k = mix(k, c * .9, smoothstep(.002, -.001, d)); return mix(k, c, smoothstep(-.004, -.007, d)); }
  vec3 cielo(){ vec2 p = u * vec2(asp, 1.), s = vec2(-.008, .014); vec3 k = mix(vec3(.80, .93, .97), vec3(.45, .77, .93), smoothstep(.2, 1., u.y)), b = mix(vec3(1., .985, .95), vec3(.45, .48, .60), tor), g = mix(vec3(.50, .56, .68), vec3(.20, .24, .38), smoothstep(.3, 1., u.y));
    vec2 q = (p - vec2(asp - .055, .945)) * 1.15, q2 = q + s; float a = atan(q.y, q.x) * 14. / 6.28319, ra = .112 + .06 * abs(fract(a) - .5); ra *= 1. - noc; k = pega(k, vec3(1., .72, .25), length(q) - ra, length(q2) - ra); k = pega(k, mix(vec3(1., .86, .36), vec3(.90, .92, 1.), noc), length(q) - .085, length(q2) - .085);
    k = mix(k, g + rayo * .3, tor);
    k = mix(k, mix(vec3(.16, .20, .42), vec3(.05, .07, .20), smoothstep(.3, 1., u.y)), noc); b = mix(b, vec3(.22, .26, .46), noc);
    if (noc > .01) { vec2 e = p * 26., i = floor(e), f = fract(e) - .5; float v = h1(i); k += noc * step(.86, v) * smoothstep(.13, .08, max(abs(f.x), abs(f.y))) * (.5 + 3. * (v - .86)); }
    // tormenta: el rayo, recortado en papel, y encima un techo de nubes que corren con el viento
    if (tor > .01) { float y = p.y, bx = asp * (.22 + .56 * h1(vec2(seno, 3.))) + (abs(fract(y * 4. + seno) - .5) - .25) * .22 + (abs(fract(y * 11. + seno * 3.) - .5) - .25) * .05, w = abs(p.x - bx) - .003 - .014 * smoothstep(.4, .95, y); if (y > .44) k = mix(k, mix(vec3(1., .80, .30), vec3(1., .98, .86), smoothstep(.0, -.004, w)), smoothstep(.006, .003, w) * smoothstep(.12, .3, rayo) * tor);
      for (int i = 0; i < 5; i++) { float f = float(i), an = asp + .7; vec2 n = vec2(mod(f * an / 5. + sop * tt * (.035 + .012 * f), an) - .35, .97 - .055 * mod(f * 2., 3.) + (1. - tor) * .5); k = pega(k, mix(vec3(.27, .30, .43), vec3(.38, .41, .54), mod(f, 2.)) + rayo * .16, nube(p, n, .24), nube(p + s, n, .24)); } }
    vec2 o = vec2(asp * .1, .67); k = pega(k, b, nube(p, o, .13), nube(p + s, o, .13)); o = vec2(asp * .93, .60); k = pega(k, b, nube(p, o, .11), nube(p + s, o, .11)); return fino > .5 ? k * (.975 + .04 * fbm(p * vec2(9., 60.))) : k; }
  // lluvia: tiras finas de papel, inclinadas hacia donde sopla
  float lluvia(){ float r = 0.; for (int i = 0; i < 2; i++) { float f = float(i), e = 17. + 13. * f; vec2 p = u * vec2(asp, 1.); float c = (p.x + sop * .42 * p.y) * e, id = floor(c), v = h1(vec2(id, f + 5.)), y = p.y * (1.7 + f) + tt * (3.1 + v * 1.4) + v * 9.; r += step(.42, h1(vec2(id, floor(y)))) * smoothstep(.09, .05, abs(fract(c) - .5)) * step(fract(y), .16) * (.62 - .22 * f); } return min(1., r); }
  // sombra de rincón: compara cada punto con dos vecinos opuestos. Sin recortar ninguno de los dos: si no, el suelo plano visto en ángulo se oscurece solo y deja un cerco claro alrededor de las piezas
  float oclu(float r){ float w = iz(u), z = 1. / w, o = 0.; if (z > 90.) return 1.; for (int i = 0; i < 8; i++) { float a = (float(i) + h1(gl_FragCoord.xy) * .9) * .3927, k = r * w * foco * (i < 4 ? 1. : .45); vec2 v = vec2(cos(a * 2.6), sin(a * 2.6)) * k * px; float m = z - 2. / (iz(u + v) + iz(u - v)); o += smoothstep(.015, r * .55, m) * (1. - smoothstep(r * 1.5, r * 4., m)); } return 1. - o / 8.; }
  void main(){ vec4 c = texture2D(t, u); vec2 pf = u * vec2(asp, 1.);
    // de noche: todo a oscuras menos el foco del suelo (fo) y lo que rodea a la bola (fb)
    if (noc > .01) { float f = max(smoothstep(1., .82, length((pf - fo.xy) / fo.zw)), smoothstep(1., .55, length(pf - fb.xy) / fb.z)) * fi; f = max(f, fue * step(.985, c.r) * step(c.b, .14) * step(.99, c.a));   // el fuego brilla solo: es lo único rojo o naranja puro
      c.rgb *= mix(vec3(1.), mix(vec3(.20, .24, .42), mix(vec3(1.08, 1.02, .86), vec3(1.25, .82, .48), fue), f), noc); }
    if (c.a < .999) c.rgb += cielo() * (1. - c.a); if (rincon > 0.) c.rgb *= mix(vec3(1.), vec3(1., .93, .86) * oclu(.3), .34);
    if (noc > .01) { float h = pf.y - fo.y, w = max(.004, fo.z * (1. - h / 1.3)); c.rgb += noc * (1. - fue) * vec3(1., .94, .74) * .13 * step(0., h) * smoothstep(1., .75, abs(pf.x - fo.x) / w); }
    // niebla: tapa lo que está a la altura del objetivo (nd) o más lejos; cuánto, lo dice nie
    if (nie > .01) c.rgb = mix(c.rgb, vec3(.86, .90, .93) * (.95 + .07 * fbm(pf * 2.6 + vec2(tt * .16, 0.))), nie * smoothstep(nd * .42, nd * .86, 1. / iz(u)));
    if (tor > .01) c.rgb = mix(c.rgb, vec3(.86, .92, 1.), lluvia() * tor * .62);
    c.rgb = mix(c.rgb, vec3(dot(c.rgb, vec3(.3, .59, .11))) * vec3(.74, .76, .88), gris * .72); gl_FragColor = vec4(mix(c.rgb, vec3(1.), flash), 1.); }` });
