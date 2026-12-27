// QUÉ SUENA en cada momento. El motor es audio-player.js; la música y los efectos salen de tools/audio.
// Todos los botones ya suenan solos (tap). Aquí van los momentos de la sala y del final; los del juego, al final de la lista.
import { AudioPlayer } from './audio-player.js';
import { SLUG } from './config.js';
class Sound extends AudioPlayer {
  constructor() { super({ base: 'audio/', keys: { sfx: SLUG + '.snd', music: SLUG + '.mus' } }); }
  get on() { return this.isSfxOn() || this.isMusicOn(); } get snd() { return this.isSfxOn(); } get mus() { return this.isMusicOn(); }
  set(k, v) { if (k === 'mus') this.setMusic(v); else { if (!v) this.playToggle(false); this.setSfx(v); } if (v) this.playToggle(true); }
  toggle() { const v = !this.on; this.setSfx(v); this.setMusic(v); return v; }
  hold(p) { this.setMasterMuted(p); }   // en el simulador solo suena un móvil
  play(phase) { this.setMusicTrack({ '': 'lobby', lobby: 'lobby', play: 'game', end: 'final' }[phase] || null); }   // en la cuenta atrás, silencio
  // sala
  enter() { this.playConfirm(); } join(bot) { this._fx(bot ? 'joinbot' : 'join'); } leave() { this._fx('leave'); } option() { this.playOptionSelect(); } edit() { this.playKeyTick(); }
  open() { this.playModalOpen(); this.setMusicMuffled(true); } close() { this.playModalClose(); this.setMusicMuffled(false); }
  // reloj
  count(n) { if (n > 0) this._note('marimba', 67, { vol: .9 }); else this._fx('start'); } hurry(s) { this._note('marimba', s <= 3 ? 84 : 79, { vol: .55 }); }
  // final
  fin(k, o) { this._fx(k, o); } finBaja(ms) { this.duckMusic(ms, .22); }
  // JUEGO: ponle nombre a cada momento. Efectos disponibles: las claves de SPRITE en audio-data.js
  pista(n) { if (this.desiredTrack !== n && this.desiredTrack) this.setMusicTrack(n); }   // las rondas especiales llevan la suya
  pito() { this._fx('silbato'); } listo(n) { this._note('glock', 82 + n * 2, { vol: .7 }); this._fx('pick', { vol: .6 }); } cara(i) { this._fx('cara' + (i + 1)); } ovacion(v = .8) { this._fx('ovacion', { vol: v }); } tablero() { this._fx('wall3', { rate: .8 }); }
  good() { this._note('glock', 88, { vol: .7 }); this._fx('pick'); } great() { this.duckMusic(900, .45); this._fx('trio'); } bad() { this.playError(); } turn() { this._fx('turn'); }
  tic(k) { this._fx('click' + (1 + Math.random() * 3 | 0), { vol: .9, rate: 1.1 - k * .3 }); } drop() { this._fx('drop'); }
  lanzaBola() { this._fx('throw1', { rate: .75 }); } bolo(n) { for (let i = 0; i < Math.min(4, n); i++) this._fx('wall' + (1 + i % 3), { at: i * .035, rate: 1.1 + Math.random() * .5, vol: .9 }); } pleno() { this.duckMusic(1500, .35); this._fx('full'); this.ovacion(); }
  raqueta(q, mia) { this._fx('wall' + (q === 1 ? 1 : 2), { rate: q === 1 ? 1.5 : 1.25, vol: mia ? 1 : .6 }); if (q === 1 && mia) this._note('glock', 91, { vol: .5 }); } sale() { this._fx('pick', { rate: .8 }); } punto(i) { this._fx('select', { vol: .7 }); this._note('glock', [84, 86, 88, 91, 93, 96, 98, 100, 103, 105][Math.min(9, i)], { vol: .8 }); } recoloca() { this._fx('page'); }
  tensa() { this._fx('open', { vol: .5, rate: .7 }); } flecha() { this._fx('throw2', { rate: 1.7 }); } clava(d) { this._fx(d ? 'wall1' : 'settle', { rate: d ? .7 : 1 }); }
  hierro() { this._fx('wall3', { rate: 1.7 }); } canasta(limpia, racha) { this._fx('pick', { rate: 1.3 }); this._note('glock', (limpia ? 91 : 86) + Math.min(8, racha * 2), { vol: .7 }); }
  golf() { this._fx('wall1', { rate: 1.9 }); this._fx('throw1', { vol: .5, rate: 1.3 }); } agua() { this._fx('settle', { rate: .6 }); this._fx('throw1', { rate: .6, vol: .7 }); } cristal() { this._fx('wall2', { rate: 2, vol: .8 }); }
  salto() { this._fx('keep', { rate: 1.3 }); } cuerda(d) { this._fx('throw1', { vol: .55, rate: Math.min(1.9, 1.35 / Math.max(.5, d) + .2) }); this._fx('wall2', { vol: .5, rate: .8 }); } choca(mia) { this._fx('wall3', { rate: .6, vol: mia ? 1 : .5 }); if (mia) this.playError(); } paso(v) { this._fx('click' + (1 + Math.random() * 3 | 0), { vol: .6, rate: .7 + v * .5 }); }
  pisa() { this._fx('wall3', { rate: .45 }); this._fx('settle', { rate: .45, vol: .8 }); }   // algo muy grande contra el suelo
  // TORMENTA: lluvia y truenos hechos de ruido, sin archivos. Se llama en cada fotograma con lo que toca
  ruido() { if (this._ruido) return this._ruido; const c = this.ctx, b = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return this._ruido = b; }
  soplo(tipo, hz, loop) { const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.ruido(); s.loop = loop; f.type = tipo; f.frequency.value = hz; g.gain.value = 0; s.connect(f).connect(g).connect(this.sfxBus); s.start(); return { s, f, g: g.gain }; }
  tormenta(v) {
    v = v && this.snd && this.ctx?.state === 'running'; if (v === !!this._llueve) return; const t = this.ctx?.currentTime; if (!v) { for (const x of this._llueve) { x.g.setTargetAtTime(0, t, .25); x.s.stop(t + 1.5); } this._llueve = null; return; }
    const a = this.soplo('highpass', 2600, true), b = this.soplo('bandpass', 420, true); a.g.setTargetAtTime(.045, t, .5); b.g.setTargetAtTime(.16, t, .5); const o = this.ctx.createOscillator(), h = this.ctx.createGain(); o.frequency.value = .27; h.gain.value = 210; o.connect(h).connect(b.f.frequency); o.start(); b.s.onended = () => o.stop(); this._llueve = [a, b];
  }
  brasas(v) { v = v && this.snd && this.ctx?.state === 'running'; if (v === !!this._arde) return; const t = this.ctx?.currentTime; if (!v) { for (const x of this._arde) { x.g.setTargetAtTime(0, t, .25); x.s.stop(t + 1.5); } this._arde = null; return; } const a = this.soplo('lowpass', 260, true), b = this.soplo('highpass', 5200, true); a.g.setTargetAtTime(.2, t, .4); b.g.setTargetAtTime(.012, t, .4); this._arde = [a, b]; }   // el rumor del fuego
  trueno() { if (!this._llueve) return; const t = this.ctx.currentTime + .25, x = this.soplo('lowpass', 900, false), y = this.soplo('lowpass', 130, true); x.g.setValueAtTime(0, t); x.g.linearRampToValueAtTime(.5, t + .02); x.g.exponentialRampToValueAtTime(.001, t + .5); y.g.setValueAtTime(0, t); y.g.linearRampToValueAtTime(1.3, t + .12); y.g.setTargetAtTime(.5, t + .3, .2); y.g.setTargetAtTime(0, t + .9, .5); y.s.stop(t + 3.4); }
  bote() { this._fx('pick', { vol: .45, rate: .8 }); } aire() { this._fx('throw2', { vol: .7, rate: 1.4 }); }
}
export const A = new Sound();
