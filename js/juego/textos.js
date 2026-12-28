// TEXTOS del juego: todo lo que se le dice al jugador sale de aquí. Frases cortas, de tú y sin tecnicismos.
export const FIN = { cartel: '¡Se acabó!', nadie: 'Nadie ha ganado nada' };
export const NOMBRES = { bolos: 'Bolos', tenis: 'Tenis', arco: 'Tiro con arco', baloncesto: 'Baloncesto', golf: 'Golf', padel: 'Pádel', comba: 'Comba gigante', vallas: '110 metros vallas' },
  LEMAS = { bolos: 'Tres turnos: tira más bolos', tenis: 'Suma más puntos antes del pitido', arco: 'Cuatro flechas y mucho viento', baloncesto: 'Mete más antes del pitido', golf: 'Tres hoyos: quédate más cerca', padel: 'Ojo: la bola vuelve del cristal', comba: 'Quien aguante más, gana', vallas: 'Corre, salta y llega antes' };
// sorpresas de la ruleta: nombre corto y qué cambia
export const SORPRESA = { huracan: ['Huracán', 'Sopla más del doble'], gigante: ['Bola gigante', 'Es mucho más fácil acertar'], espejo: ['Mano cambiada', 'Todo va al revés'], bailones: ['Bolos bailones', 'Los bolos no paran quietos'],
  llamas: ['Bola de fuego', 'Cada golpe va más rápido'], luna: ['En la Luna', 'La bola flota y bota altísimo'], voladora: ['Diana voladora', 'La diana echa a volar'], loco: ['Aro loco', 'El aro crece y encoge'], volcan: ['Hoyo volcán', 'Si caes cerca, te traga'],
  niebla: ['Niebla', 'Solo se ve a ratos'], canasta: ['Canasta móvil', 'El aro no para quieto'], hielo: ['Hielo', 'Todo resbala mucho más'], fuego: ['Comba de fuego', 'De noche y la cuerda arde'], noche: ['De noche', 'Un solo foco sigue la bola'] };
// lo que acompaña a la mano cuando enseña el gesto
export const HAZ = { bolos: 'Desliza hacia arriba', tenis: 'Desliza al cerrarse el cuadro', padel: 'Desliza al cerrarse el cuadro', arco: 'Mantén pulsado y apunta', baloncesto: 'Desliza hacia el aro', golf: 'Arrastra hacia atrás y suelta', comba: 'Toca para saltar', 'vallas:corre': 'Toca rápido para correr', 'vallas:salta': 'Desliza hacia arriba para saltar' };
export const detalle = (p, room) => { const s = room.g?.st[p.id] || { gana: 0, pierde: 0 }; return `${s.gana} ${s.gana === 1 ? 'ganada' : 'ganadas'}, ${s.pierde} ${s.pierde === 1 ? 'perdida' : 'perdidas'}`; };
export const FICHA = '<svg class="ficha" viewBox="0 0 12 13" shape-rendering="crispEdges" aria-hidden="true"><path fill="#2a1c12" d="M3 0h6v1h1v5h1v4h-1v3H2v-3H1V6h1V1h1z"/><path fill="#ffd9b8" d="M3 2h6v4H3z"/><path fill="#7a4526" d="M3 1h6v1H3z"/><path fill="#2a1c12" d="M4 3h1v2H4zM7 3h1v2H7z"/><path fill="var(--c)" d="M2 7h8v2H9v1H3V9H2z"/><path fill="#fff" d="M3 11h2v1H3zM7 11h2v1H7z"/></svg>';
// la frase guía la va cambiando pantalla.js según el momento
export const dice = { t: '', s: '' };
export const guia = room => room.phase !== 'play' ? ['Prepárate', 'Un deporte, un rival, un minuto'] : [dice.t, dice.s];
export const HELP = [['ruleta', 'La ruleta elige deporte y rival'], ['tenis', 'Si ganas tu partido, sumas un punto'], ['comba', 'En la especial jugáis todos y vale más'], ['gana', 'Quien suma más puntos, gana']].map(([k, t, x, y]) => ({ img: `img/ayuda/${k}.webp`, t, x, y }));
