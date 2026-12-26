// Huella de lo que se publica: si cambia algo del juego, cambia V. La escribe sola «npm test» (pretest); no se edita a mano.
import { createHash } from 'node:crypto'; import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const root = new URL('../', import.meta.url), h = createHash('sha1');
const walk = d => readdirSync(new URL(d, root), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1).flatMap(f => f.isDirectory() ? walk(d + f.name + '/') : [d + f.name]);
const L = ['index.html', ...walk('js/'), ...walk('css/')].filter(f => /\.(html|js|css)$/.test(f) && f !== 'js/version.js');
for (const f of L) h.update(f).update(readFileSync(new URL(f, root))); writeFileSync(new URL('js/version.js', root), `export const V = '${h.digest('hex').slice(0, 8)}';\n`);
