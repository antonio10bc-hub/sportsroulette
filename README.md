# Sports Roulette

Un deporte, un rival, un minuto. De 2 a 10 jugadores, cada uno en su móvil. Es un juego de [Sobremesa10bc](https://sobremesa10bc.vercel.app/): comparte sala, estilo y sonidos con los demás.

## Probar
- `npm run dev` y abre `http://localhost:8137`. En `sim.html` hay varios móviles en la misma sala sin internet (`?n=6`, `&bots`, `&net=mqtt` para los servidores de verdad).
- `npm test` prueba las reglas y escribe `js/version.js`: **hay que pasarlo antes de publicar**, porque así los móviles con una versión vieja se recargan solos.
- `npm run revisar` abre el juego en Chromium, recorre las pantallas en varios tamaños y deja capturas en `/tmp/sports-roulette-revision`.

## Cómo funciona
- Antes de cada ronda confirman todos los conectados (fase `listos` y botón de la tabla). Si alguien no responde, a los 20 s quien ya ha confirmado puede seguir sin esperar (`PLANTON`).
- Cada ronda: ruleta (6 s) → duelo (4,4 s) → partido (30 s, 40 s, 1 min o el tiempo que elija el anfitrión al crear la sala —`duracion` en `OPCIONES`—, y si hay empate, hasta 17 s de oro) → resultado (7,6 s, con los +1 volando a la tabla: `js/juego/repaso.js`). Los tiempos están en `DUR`, en `js/juego/reglas.js`.
- Un deporte nuevo son tres piezas: reglas en `js/juego/deportes/`, vista en `js/juego/vista-*.js` y campo en `js/juego/campos.js`.
- Ronda especial cada tres rondas y al final (`tocaEspecial`): todos a la comba o a las vallas; 2 puntos al primero y 1 al segundo.
- `js/juego/mano.js`: la mano que enseña el gesto (la primera vez siempre; después, si no se hace nada). `js/juego/caras.js`: reacciones, dibujadas a cuadros en `dibujo.js`.
- Calidad adaptable en `mundo.js`: si los fotogramas van lentos se pinta más pequeño y sin sombras; el aspecto de cartón está en `carton.js`; `?lite=1` fuerza la más baja.
- Música y efectos: `node tools/audio/render.mjs todo`.
- Cada bola se calcula igual en todos los móviles; por la red solo viaja la jugada.

## Fases
1. Hecha: base, bolos y tenis. 2. Hecha: tiro con arco, baloncesto, golf, pádel, comba gigante y vallas. 3. Hecha: caras, música, icono, ayuda y móviles flojos. Publicado en https://sports-roulette.vercel.app. Pendiente: probar entre móviles reales.

## Dónde está cada cosa
- **Lo propio de este juego:** `js/juego/` (`reglas`, `pantalla`, `textos`, `fondo`, `piloto`), `css/juego.css`, `img/ayuda/`, `icons/`, `img/enlace.jpg` y los momentos de sonido al final de `js/audio.js`.
- **Base común (no tocar salvo para mejorarla en todos):** `js/app.js` pantallas, `js/room.js` anfitrión y relevo, `js/network.js` red, `js/rules.js` sala, `js/final.js` final de partida, `css/base.css` estilo, `js/audio-player.js` sonido.
