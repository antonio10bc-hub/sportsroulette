# Sports Roulette

Un deporte, un rival, un minuto. De 2 a 20 jugadores, cada uno en su móvil. Es un juego de [Sobremesa10bc](https://sobremesa10bc.es/): comparte sala, estilo y sonidos con los demás.

## Probar
- `npm run dev` y abre `http://localhost:8137`. En `sim.html` hay varios móviles en la misma sala sin internet, con botones para saltar de fase, de ronda o al final (`?n=6`, `&bots`, `&net=mqtt` para los servidores de verdad).
- `npm test` prueba las reglas y escribe `js/version.js`: **hay que pasarlo antes de publicar**, porque así los móviles con una versión vieja se recargan solos.
- `npm run revisar` abre el juego en Chromium, recorre las pantallas en varios tamaños y deja capturas en `/tmp/sports-roulette-revision`.

## Cómo funciona
- Antes de cada ronda confirman todos los conectados (fase `listos` y botón de la tabla). Si alguien no responde, a los 20 s quien ya ha confirmado puede seguir sin esperar (`PLANTON`).
- Cada bot tiene su nivel en cada partida (`torpeza`, en `reglas.js`).
- Cada ronda: presentación (1,9 s, escenario vacío) → ruleta (8,4 s, o 12,9 s si sale la pequeña) → previa en el campo vacío (3,6 s) y entran sus cosas (2,8 s) → partido (40 s, 1 min o el tiempo que elija el anfitrión al crear la sala —`duracion` en `OPCIONES`—, y si hay empate, hasta 17 s de oro) → resultado (7,6 s, con los +1 volando a la tabla: `js/juego/repaso.js`). Los tiempos están en `DUR`, en `js/juego/reglas.js`.
- Un deporte nuevo son tres piezas: reglas en `js/juego/deportes/`, vista en `js/juego/vista-*.js` y campo en `js/juego/campos.js` (más su icono, sus textos y su entrada en `LISTA` y `VISTAS`).
- Deportes de la partida (`opts.dep`): siempre 6 normales y 2 especiales, por defecto los de `BASE`. En la sala, el anfitrión cambia uno por otro de su clase y ocupa el mismo gajo; los demás solo los ven. En la reserva: penaltis, martillo, curling, béisbol, halterofilia, eslalon, toro mecánico y escalada.
- Ronda especial cada tres rondas y al final (`tocaEspecial`): las dos especiales de la partida se turnan (comba y vallas si no se cambian); 2 puntos al primero y 1 al segundo. La última ronda vale el doble (`premio`), para que se pueda remontar, y quien va último elige cuál de las dos especiales se juega (`ultimo`).
- Sorpresas (`SORPRESAS` en `reglas.js`): desde la ronda 2 tras la ruleta grande sale una pequeña de dos gajos (`conMini`): partida normal o cambio especial (huracán, bola gigante, niebla, canasta móvil, hielo, de noche y uno propio de cada deporte: bolos bailones, bola de fuego, en la Luna, diana voladora, aro loco, hoyo volcán, portería gigante, martillo pollo, piedras de goma, bola fantasma, pesas vivas, 50 bolos, pelotas de mentira, diana gigante, dos canastas, cinco banderas, portero gigante y pista de setas), al 50 %. Luego sale el rival. En las especiales sale tras saber cuál toca (comba de fuego, pista helada, avalancha, toro furioso o presas que se caen), y la final lleva cambio siempre, sin girarla. Segunda vida: en la comba, el primer tropiezo no elimina (`vuelve`); en vallas, la primera que tiras no te frena. Cada cambio se ve (`mundo.clima` y `carton.js`): niebla que va y viene con el reloj común, noche con un foco, campo helado y nieve, canasta sobre una vía; con huracán hay tormenta ( el sonido, sin archivos, en `audio.js`), la bola gigante hace temblar el suelo, en vale doble llueve papel dorado.
- Apuestas (`apostables`): quien ya ha acabado elige quién gana otro partido; cada acierto, un punto. Se cierran 3 s antes del final y se avisa (`Apuestas cerradas`).
- Últimos 10 s: en baloncesto, tenis y pádel los puntos valen doble. En los de turnos no, porque premiaría esperar.
- Clasificación de la sala (`room.tabla`, `apunta` y `acumulada` en `rules.js`): suma los puntos de todas las partidas. El botón sale en la sala, junto a «Jugadores», desde que acaba la primera, y en el final desde la segunda. Quien se va la conserva por si vuelve; los bots que se quitan, no.
- Práctica (`Room.practica`): una sala sin red contra bots, siempre al mismo deporte (`g.pr`).
- Postal (`js/postal.js`): la imagen del resultado para compartir, dibujada en el móvil. La pantalla no se apaga en la sala (`despierta` en `app.js`).
- `js/juego/mano.js`: la mano que enseña el gesto (siempre que te toca y no estás tocando la pantalla). `js/juego/caras.js`: reacciones, dibujadas a cuadros en `dibujo.js`.
- Tu personaje (tocando tu fila en la sala), igual que en Maleza: `js/editor.js` la ventana, `js/juego/aspecto.js` las listas, `js/juego/gorros.js` peinados y sombreros en cuadros y `js/juego/retrato.js` el muñeco y las miniaturas. Viaja en el `JOIN` (`look`), solo cambia en la sala y se guarda en el móvil. Quien no elige lleva uno que sale de su id.
- La cabeza de cada uno va con su nombre en todas partes: `js/juego/cabeza.js` (`conCab` para HTML; `marca` y `rico` para textos que se escapan).
- Calidad adaptable en `mundo.js`: tres niveles. Si los fotogramas van lentos baja uno (o de golpe al último si va ahogado) y ese móvil lo recuerda 7 días (`localStorage.calidad`). El último pinta más pequeño, sin sombras y con cartón liso; `?lite=1` lo fuerza y pone la clase `lite` en `body`. El aspecto está en `carton.js`. `boxGeo` no dibuja las caras pegadas entre cajas iguales.
- `vendor/three-160-*.min.js` lleva solo las piezas de THREE que se usan. Al usar una nueva, `npm run three` (las pruebas avisan).
- `npm test` escribe también la lista de `modulepreload` de `index.html`.
- Música y efectos: `node tools/audio/render.mjs todo`.
- Cada bola se calcula igual en todos los móviles; por la red solo viaja la jugada.

## Fases
1. Hecha: base, bolos y tenis. 2. Hecha: tiro con arco, baloncesto, golf, pádel, comba gigante y vallas. 3. Hecha: caras, música, icono, ayuda y móviles flojos. Publicado en https://sportsroulette.fun. Pendiente: probar entre móviles reales.

## Dónde está cada cosa
- **Lo propio de este juego:** `js/juego/` (`reglas`, `pantalla`, `textos`, `fondo`, `portada` con su dibujador `cubos`, `piloto`), `css/juego.css`, `img/ayuda/`, `icons/`, `img/enlace.jpg` y los momentos de sonido al final de `js/audio.js`.
- **Base común (no tocar salvo para mejorarla en todos):** `js/app.js` pantallas, `js/room.js` anfitrión y relevo, `js/network.js` red, `js/rules.js` sala, `js/final.js` final de partida, `css/base.css` estilo, `js/audio-player.js` sonido.
