// Lo que comparten las reglas de varios deportes.
export const F = Number.isFinite, ent = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v) || 0)), dos = v => +v.toFixed(2);
export const campana = rnd => rnd() + rnd() + rnd() - 1.5;   // error de los bots: casi siempre pequeño
export const mejores = (L, f) => { const t = Math.max(...L.map(f)); return L.filter(i => f(i) === t); };
export const tandas = (seg, dura, n, max = 12) => n * Math.max(1, Math.floor(Math.min(max, seg / dura) / n));   // cuántos turnos caben, los mismos para cada uno
