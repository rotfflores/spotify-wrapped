# Nuestro Wrapped · Rotf Studio

Regalo digital interactivo para celular, con el ritmo de unas historias a pantalla completa: **se desliza hacia abajo** de una pantalla a la siguiente, con títulos gigantes que cambian de color, arcos y listones de «mapa térmico» que se mueven solos, números que cuentan, **fotos de la pareja que se deslizan como álbumes**, un paquete de tarjetas coleccionable, un **globo en «mapa de calor» que aterriza en la ciudad de tu «alma gemela»**, videos en los recuerdos y en el mensaje final, **video de fondo por sección opcional** y **música que nunca se queda en silencio** (14 canciones en el catálogo: 13 en uso, una distinta en cada sección, y una de repuesto).
Sitio **100 % estático** (HTML + CSS + JS, sin build, sin servidor, sin dependencias externas: las tipografías van en `fonts/`).

Esta versión viene cargada con **contenido de ejemplo completo** (pareja ficticia: Estefanía y Mateo) para enseñársela a clientes. Para un cliente real solo se cambia `js/config.js` y los archivos de `assets/`.

## Probarlo y hospedarlo

```bash
cd nuestro-wrapped
node tools/serve.js . 8080        # abre http://localhost:8080  (servidor con soporte Range)
# o, si prefieres:  python3 -m http.server 8080
```

Para entregarlo sube **la carpeta completa** a cualquier hosting estático con **HTTPS** (Netlify, Vercel, Cloudflare Pages, GitHub Pages…).

- **HTTPS es obligatorio para la cámara** del fotomatón (botón «Tomarme fotos») en celulares (`localhost` también sirve para pruebas). El fotomatón **no depende de la cámara**: arranca solo con las fotos de la pareja y, si no hay cámara, se niega el permiso o la página está dentro de un visor embebido (iframe), avisa y sigue con **nuestras fotos**.
- **Peticiones Range (recomendado):** es lo que permite que cada canción salte directo a su clímax, y todos los hostings anteriores lo soportan. Si el servidor no lo soporta (p. ej. `python3 -m http.server`), la página lo detecta y descarga el archivo completo para poder saltar: funciona igual, solo tarda unos segundos más en arrancar esa canción. Para pruebas locales usa `tools/serve.js` (Node, sin instalar nada).
- Privacidad: las fotos de la cámara se procesan solo en el navegador (canvas). No se envía nada a ningún servidor; la tira se descarga localmente como PNG.

## Cómo se navega

- **Deslizar hacia abajo / arriba** (scroll con imán a pantalla completa), flechas o `Espacio` del teclado, el botón **↓ Siguiente**, o con ratón arrastrando.
- **Barra superior** (como en las historias): botón redondo **‹** para volver, centro con el corazón del regalo y botón redondo de **silenciar**. En las pantallas interactivas, al cambiar de canción o al pausar, el centro se convierte en una píldora «reproduciendo» (portada + título · artista); tocarla pausa o reanuda la música.
- Las pantallas de título avanzan solas (**línea blanca de progreso** abajo); si la persona toca o desliza, se detiene.
- Las pantallas interactivas (quiz, géneros, momentos, fotos, fotomatón, nota de voz, alma gemela, planes) piden completarse; el botón avisa con “¡Listo! Siguiente”.
- **Fotos de la pareja** (son la primera pantalla de «Nuestros momentos en repetición», antes de «Tus top momentos»): se arrastran con el dedo o el ratón (izquierda/derecha), se tocan para pasar a la siguiente, tienen flechas ‹ › y, con teclado, ← →. Avanzan solas al entrar hasta que la persona las toca. El deslizamiento vertical sigue pasando de pantalla.
- **Fotomatón:** al entrar «toma» solo las 4 fotos de la pareja y saca la tira, sin que nadie tenga que elegir. Con **«Tomarme fotos»** la persona usa su cámara en vivo cuando quiera.
- Música: arranca con **Comenzar experiencia** (los navegadores exigen un gesto). Fundido cruzado entre secciones. **Nunca hay silencio**: ver «Música sin silencios» más abajo.
- Fondo: arcos, listones y formas de color en movimiento sobre fondo oscuro (dibujados por `js/fx.js`). Si se quiere, cada sección puede mostrar en su lugar un video de fondo: ver «Videos».
- `prefers-reduced-motion` desactiva animaciones y el avance automático.

## Dónde cambiar el contenido de cada cliente

**Todo está en `js/config.js`** (un único archivo comentado). No hace falta tocar `app.js`.

| Qué | Dónde en `config.js` |
|---|---|
| Nombres (`to` recibe, `from` regala), año, fecha de la tira | `to`, `from`, `year`, `dateText` (`"auto"` = fecha de hoy) |
| **Modo demo** (etiqueta “Demo” + enlace “Crea el tuyo”) | `demo.enabled` → `false` en el regalo real |
| **Estadísticas: días juntos y números** | `time` (ver abajo) |
| Catálogo de canciones (archivo, portada, título, artista, segundo de inicio, volumen) | `tracks` |
| **Qué canción suena en cada sección** (y desde qué segundo) | `sections[].track` (clave de `tracks`), `sections[].startAt` |
| **Video de fondo por sección** (opcional, apagado en la demo) | `videoBackground` (`true`/`false`), `sections[].video`, `sections[].poster` |
| Textos de la portada | `cover` |
| 3 géneros + foto + recuerdo | `genre.items` |
| Quiz: 3 canciones, reacciones, respuesta correcta, texto de revelación | `quiz` (`answer` = índice 0‑2, `answerTrack`) |
| 3 momentos (foto o **video**) y anécdota | `moments.items` (`media` = foto, `video` y `poster` = rutas opcionales, `videoSound: true` = que el video suene) |
| **Fotos de la pareja que se deslizan** (la #5 a la #1; primera pantalla de Momentos) | `albums` (ver abajo) |
| **Fotomatón:** las 4 fotos que salen solas, frase, nombres, colores de la tira, y si sale solo o la persona elige | `booth` (ver abajo) |
| Paquete de tarjetas, **tarjeta coleccionable**, nota de voz + dedicatoria | `person` (`packTitle`, `card`, `voice`, `dedication`, `signature`) |
| **Alma gemela** (ciudad en el globo, 4 datos, texto para compartir) | `soul` (ver abajo) |
| 2 planes futuros e invitación | `future.plans` |
| Resumen final (tarjetas que se deslizan), fotos y **pista oculta** (carta / video) | `final`, `final.hidden` |

### Estadísticas (días juntos y más)

En `time`:

- `since`: fecha y hora en que empezó todo (`"2025-02-14T19:40:00"`). De ahí salen **los días juntos, las semanas** y la pantalla “14 de febrero”; **se actualizan solos** cada día que alguien abre el regalo.
- `items`: tarjetas de números. Cada una usa `perDay` (cifra diaria × días juntos, así crece sola con el tiempo) o un `value` fijo. Ejemplo: `{ label: "mensajes que nos escribimos", perDay: 58, note: "…" }`.
- `where`, `photo`, textos (`startKicker`, `daysKicker`, `daysNote` con `{weeks}`, `{rest}`, `{days}`…).
- Son **recursos narrativos personalizados**, no estadísticas reales de Spotify ni de ninguna app.

### Nuestras fotos (álbumes que se deslizan)

Una pila de «álbumes» **cuadrados** (mismo tamaño y formato que una portada de álbum): primero la portada con el año y, al deslizar, las fotos de la pareja de la **#5 a la #1**, cada una con su título, fecha y una frase. **Es la primera pantalla de la sección «Nuestros momentos en repetición»** (misma canción, Thunder): bajo la portada de la pila se ve el título de la sección (`moments.introTitle`) con el texto de `albums`, y al deslizar aparece cada foto; después vienen «Tus top momentos» y el fotomatón. Si quitas `albums` de `config.js`, esa pantalla vuelve a ser la portada fija de antes (título + pila decorativa que avanza sola). En `albums`:

- `title` (lo que va entre `*asteriscos*` se resalta), `text`, `hint` («Desliza para explorar»), `rankLabel` (`"Tu foto #{rank}"`), `topLabel` (la #1), `shareLabel` y `shareText` (con `{title}`; el botón «Compartir esta historia» aparece en la #1).
- `items`: de la #5 a la #1 (la última es la número uno). Cada una: `rank`, `title`, `sub` (mes y lugar), `note` (frase corta; `*así*` resalta), `photo` (ruta) y `pos` (opcional, p. ej. `"50% 25%"`, mueve el recorte cuadrado para que no corte las caras). **Sirve cualquier foto**: se recorta sola en cuadrado. Puedes poner más o menos de 5 fotos.
- La pila avanza sola al entrar (se detiene en cuanto la persona la toca); con *reducir movimiento* no avanza sola.

### Fotomatón (sale solo; la cámara es opcional)

Al entrar, el fotomatón dice «¡Sonríe!», «toma» **las 4 fotos de `booth.photos`** (cuenta 3‑2‑1, flash, y cada foto aparece en la lente) e imprime la tira, **sin que nadie tenga que elegir nada**. La persona la saca arrastrándola hacia abajo y puede guardarla. En cualquier momento puede pulsar **«Tomarme fotos»** (arriba a la derecha): se corta lo que estaba haciendo, se enciende la cámara y salen sus 4 fotos. Al terminar, el cartel ofrece *Guardar*, *↺ Repetir* y *🖼️ Usar nuestras fotos* (o *📷 Tomarme fotos* si la tira fue con nuestras fotos). Si no hay cámara o no se da permiso, avisa («Mientras tanto, aquí están nuestras fotos») y continúa con las fotos de la pareja. En `booth`:

- `auto: true` (por defecto) = sale solo. `auto: false` = como antes: aparecen los dos botones y la persona elige.
- `photos`: las 4 fotos que salen por defecto (y a las que se vuelve si la cámara falla). Sirve cualquier proporción: se recortan a 4:3.
- Textos: `subAuto`, `subCamera`, `sub` (con `auto:false`), `optionCamera`, `optionPhotos`, `phrase`, `names`, `stripColors`.
- Todo ocurre en el navegador (canvas): ninguna foto sale del dispositivo.

### Alma gemela (globo que gira hasta una ciudad)

Tres pantallas como en el video de referencia: «No entres en pánico, pero tienes un alma gemela» → un **globo en «mapa de calor»** (el mapa del mundo teñido de colores) gira por el mundo dentro de un lente y aterriza en una ciudad → «Tu alma gemela está cerca de…» con la ciudad y **cuatro datos**. Es un recurso narrativo: puedes poner cualquier ciudad. En `soul`:

- `introTitle`, `introSub`, `lead`, `place` (**Durango, México** en la demo) y `lat` / `lon` (grados; el globo aterriza ahí y deja un punto brillante sobre la ciudad. Durango: `24.0277, -104.6532`).
- `facts`: 4 datos `{ label, value }`. En la demo: *Edad*, *Compatibilidad* (reemplaza al signo zodiacal), *Suele escuchar* y *Llegó a tu vida* (`{since}` se rellena solo con mes y año de `time.since`).
- `shareLabel` y `shareText` (con `{place}`): el botón «Compartir esta historia» abre la hoja de compartir del celular o copia el texto con el enlace.
- El globo lo dibuja `js/globe.js` en canvas con una **máscara tierra/mar** de `js/globe-data.js` (Natural Earth 1:110m, dominio público, generada con `python tools/make_globe_data.py`): sin imágenes, librerías ni internet. Cuesta poco (~30 cuadros por segundo, solo mientras la pantalla está a la vista). Con *reducir movimiento* se ve directamente el cuadro final.

### Canciones y su clímax

Cada canción entra directo en su **clímax** (el coro final tras el último quiebre), no desde el principio. Se detectó analizando la energía y la repetición de cada audio, y se deja ~1 s antes del golpe para que el fundido de entrada no se coma el primer acorde.

- `tracks.<clave>.startAt` es el segundo en que entra (y al que vuelve al repetirse). Si prefieres otro momento, cambia ese número (mm:ss → mm×60+ss).
- `tracks.<clave>.endAt` (opcional) es el segundo en que la canción vuelve a `startAt`; sirve si el archivo termina con una cola larga, con silencio o con un fade. Está puesto justo después del último golpe fuerte (lo usan las canciones con cola larga, p. ej. *The One That Got Away* trae ~45 s de cola muy baja).
- `sections[].startAt` lo sobrescribe solo en esa sección (solo hace falta si una canción se reutiliza). Si dos secciones seguidas usan la misma canción, la música continúa sin reiniciarse.
- **Todas están igualadas a –12 LUFS** en su clímax (la misma sonoridad entre una y otra; en iPhone el volumen no se puede ajustar desde la página, así que se igualó en los archivos) y recomprimidas a 96 kbps. Por eso `volume` es 0.9 en todas.

| Canción | Clímax (`startAt`) |
|---|---|
| Run Away With Me — Carly Rae Jepsen | 3:17 · último coro tras el quiebre (`196.6`) |
| End Of Beginning — Djo | 1:32 · segundo coro con el quiebre y la explosión final (`91.8`, `endAt: 154.5`) |
| Beauty And A Beat — Justin Bieber | 4:12 · coro final tras el quiebre (`252.0`, `endAt: 287.5`) |
| Mr. Brightside — The Killers | 2:47 · último coro (`167.0`, `endAt: 217.5`) |
| The Fate of Ophelia — Taylor Swift | 3:04 · coro final tras el puente (`184.4`) |
| Thunder — Imagine Dragons | 2:25 · coro final tras el puente (`144.7`) |
| I Wanna Be Yours — Arctic Monkeys (**libre**: ninguna sección la usa hoy) | 1:43 · la banda vuelve tras la pausa (`103.3`, `endAt: 173.0`) |
| Juno — Sabrina Carpenter | 2:39 · golpe final tras la pausa (`159.0`) |
| A Thousand Years — Christina Perri | 3:48 · coro final con toda la orquesta (`227.7`) |
| BIRDS OF A FEATHER — Billie Eilish | 2:26 · coro final tras el puente (`145.7`, `endAt: 205.0`) |
| back to friends — sombr | 2:16 · coro final (`136.0`, `endAt: 180.0`) |
| The Cure — Olivia Rodrigo | 2:57 · el golpe tras la pausa (`177.4`, `endAt: 266.5`) |
| Yellow — Coldplay | 3:12 · último coro (`192.3`) |
| The One That Got Away — Katy Perry | 2:59 · coro final (`179.0`, `endAt: 243.5`) |

Asignación actual (editable en `sections`): **12 secciones + la pista oculta = 13 canciones en uso, y ninguna se repite.** La de Arctic Monkeys (`arctic`) queda de repuesto: ponla en el `track` de la sección que quieras.

| Sección | Canción |
|---|---|
| Portada | Run Away With Me |
| Tiempo juntos | End Of Beginning |
| Cifras | Beauty And A Beat |
| Género | Mr. Brightside |
| Quiz (suena al revelar; antes sigue la anterior, más bajita) | The Fate of Ophelia |
| Momentos (incluye la pila de fotos que se deslizan) | Thunder |
| Fotomatón | Juno |
| Tu persona (baja de volumen durante la nota de voz) | A Thousand Years |
| Alma gemela | BIRDS OF A FEATHER |
| Futuro | back to friends |
| Final | The Cure |
| Resumen | Yellow |
| Pista oculta (“¿Una canción más?”) | The One That Got Away |

### Música sin silencios

Regla de oro: **en ningún momento del recorrido queda la página sin música**. Qué hace para lograrlo:

- **Por qué antes algunas canciones no sonaban:** iPhone/Safari (y a veces Android) solo deja reproducir un audio si *ese mismo reproductor* se activó con un toque. Antes cada canción creaba su reproductor cuando se llegaba a su sección, y solo la primera (la del botón «Comenzar») tenía permiso. Ahora hay **3 reproductores que se activan juntos con el primer toque** y se reutilizan para todas las canciones.
- **Una canción nueva solo reemplaza a la anterior cuando ya está sonando.** Si tarda, falla o el navegador la bloquea, la anterior sigue sonando; nunca se corta antes de tiempo.
- **La siguiente canción se precarga** (se descarga y se coloca en su clímax) y espera **quieta**; entra exactamente en su `startAt` aunque la persona se quede un buen rato en la sección anterior.
- **Repetición sin hueco:** al llegar al final del archivo (o a `endAt`) la canción vuelve a su `startAt` con un **fundido cruzado de 2 s** entre dos reproductores, sin corte ni pausa. Los puntos de salto se preparan unos segundos antes.
- **Vigilante** (cada medio segundo): si el sonido se atasca lo reanuda; si una canción no carga, pasa a otra de las que sí funcionan y la vuelve a intentar a los 45 s; como último recurso suena un **colchón musical sintetizado** hasta que alguna canción pueda sonar.
- **Si el navegador pide un toque** (por ejemplo, al volver de otra app), aparece la píldora «Toca aquí para activar el sonido» y la música retoma con el siguiente toque.
- **Secciones sin canción:** una sección con `track: ""` sigue con la canción de la anterior. Dos secciones seguidas con la misma canción no la reinician.
- **El quiz** ya no corta la música: mientras se adivina sigue la canción anterior más bajita (`bed`, de 0 a 1) y al revelar entra la elegida. La nota de voz y los videos con sonido bajan el volumen, pero la música sigue.
- **Límites de iPhone:** Safari no permite cambiar el volumen de un audio por código. Ahí los cambios de canción son directos (sin fundido, pero sin hueco), y durante la nota de voz o un video con sonido la música se **pausa** y se retoma al terminar, en lugar de bajar.
- **Hosting:** saltar al clímax necesita peticiones Range (todos los hostings habituales las soportan). Si no las hay, la página descarga el archivo completo y lo reproduce desde memoria; tarda unos segundos más en arrancar, pero suena.
- **Diagnóstico:** abre la página con `?debug` al final de la URL y mira la consola para ver qué hace el motor de audio.

**¿Cuántas canciones hacen falta?** Una por sección: el recorrido tiene **12 secciones + la pista oculta = 13 canciones** y con las 14 que hay (una sobra) **ninguna se repite**. (Si un cliente tiene menos, una sección sin `track` continúa con la anterior y nunca hay silencio; si el mismo tema se reutiliza, usa `sections[].startAt` para que entre por otro coro.) Para agregar o cambiar canciones: copia el mp3 a `assets/audio/`, añade su entrada en `tracks` (con su `startAt` y, si hace falta, `endAt`) y pon su clave en `sections[].track`. Recomendado igualar el volumen (≈ –12 LUFS en el clímax) para que ninguna suene más fuerte que otra.

Si una sección tiene `track: ""` o su archivo no existe, la experiencia sigue sin errores: continúa la canción anterior (o el colchón musical si ninguna puede sonar).

### Videos

- **Recuerdos y mensaje final (activos en la demo):** `moments.items[n].video` y `.poster` (el video se ve en la ventanita al tocar el momento) y `final.hidden.video` y `.poster` (la pista oculta). Por defecto van mudos y en bucle; con `videoSound: true` muestran controles, suenan y la música baja mientras tanto (en iPhone se pausa y se retoma).
- **Video de fondo por sección (opcional, apagado por defecto):** el fondo de la demo es el de arcos y listones. Para que cada sección muestre su propio video detrás de sus pantallas pon `videoBackground: true` en `js/config.js`; usa `sections[].video` (vertical, mudo, en bucle) y `sections[].poster`, con un velo oscuro para que los textos se lean (`full` casi sin velo en las pantallas que son pura foto, `dim` normal, `deep` más oscuro en las pantallas con mucho texto o tarjetas; se define con `vid` en `js/app.js`). Al cambiar de sección el video cambia con un fundido cruzado. Una sección sin `video` (o con el archivo ausente) usa el fondo de arcos.
- El póster es la imagen que se ve mientras carga y la que se queda si el celular tiene **ahorro de datos** o **reducir movimiento** (en ese caso el video no se reproduce).
- Las secciones nuevas reutilizan videos de la demo: **Cifras** usa el de *Tiempo*, **Resumen** el de *Final* (las fotos que se deslizan están dentro de *Momentos* y comparten su video); **Alma gemela** no usa video (su fondo es el globo).
- Incluye **13 videos de ejemplo** en `assets/video/` (9 de sección + 3 recuerdos + 1 mensaje final) con sus pósters. Se generan con `node tools/make_videos.js` a partir de las fotos de la demo (movimiento suave, luces, partículas y el color de cada sección). **Para un cliente real, reemplázalos por sus videos** con el mismo nombre (o cambia la ruta). Detalles y formato recomendado en `assets/video/LEEME.txt`.
- Si un video no existe o falla, se ve el póster o el fondo de siempre, sin errores.
- iPhone: Safari exige un toque para iniciar cada video y no reproduce si el hosting no soporta Range. La página habilita los videos con el primer toque («Comenzar experiencia») y, si hace falta, los descarga completos (son clips de 1–2 MB) para reproducirlos desde memoria.

## Estilo visual (si quieres ajustarlo)

- **Fondo y colores:** `css/styles.css`, bloque `:root` (`--bg` fondo gris casi negro, `--lime`, `--teal`, `--orange`, `--purple`, `--coral`, `--lav`). Cada pantalla toma uno de esos colores para su título (se define con `tone` en `js/app.js`).
- **Arcos, listones, remolinos, halo y estelas** (el «mapa térmico» del fondo): se dibujan en canvas con `js/fx.js`, sin imágenes. Los *presets* están en `PRESETS` (`arcs`, `ribbonsTop`, `swirlBR`, `halo`…) y se pueden cambiar de posición, grosor o intensidad editando sus números; la paleta de colores está en `PAL`. Solo se animan las pantallas visibles.
- **Calcomanías cromadas** (corazón, destello, flor, anillo, rayo, nota, disco): `assets/fx/chrome-*.webp`, generadas con `python tools/make_fx_assets.py` (Pillow + numpy). Son formas propias.
- **Tipografías** (todas con licencia SIL OFL, en `fonts/`, avisos en `fonts/LICENSES.txt`): **Unbounded** para los títulos anchos, **Figtree** para el texto, **Archivo** para etiquetas pequeñas y **Anton** para los nombres y cifras condensados del paquete y la tarjeta.

## Dónde van los archivos (`assets/`)

```
assets/
  audio/   canciones mp3 (ya recomprimidas a 96 kbps)
  img/     fotografías de demo y carátulas de los álbumes, guardadas localmente
  fx/      calcomanías cromadas (generadas con tools/make_fx_assets.py)
  video/   videos de los recuerdos y del mensaje final, y los de fondo por sección (opcionales), con su póster .jpg (ver LEEME.txt)
  voice/   nota de voz (opcional)
```

### Fotografías y carátulas incluidas

Las 24 imágenes de `assets/img/` incluyen **17 fotografías de stock de Pexels para la demo** y **7 carátulas de los álbumes** de las primeras canciones, obtenidas del catálogo de Apple Music/iTunes. **Las 7 canciones nuevas (Djo, Justin Bieber, The Killers, Arctic Monkeys, Billie Eilish, sombr y Olivia Rodrigo) todavía no tienen carátula**: `cover` es opcional (la canción suena igual; solo faltan sus mosaicos en el muro del quiz). Para ponerlas, guarda una imagen cuadrada de 800×800 en `assets/img/` (p. ej. `cover-mr-brightside.jpg`) y añade `cover: "assets/img/cover-mr-brightside.jpg"` a su entrada en `tracks`. Las personas de las fotografías son modelos de stock; no representan a Estefanía y Mateo. Todas las imágenes se sirven localmente, sin depender de enlaces externos durante la experiencia.

Las fuentes, autores, enlaces de descarga y huellas SHA-256 de cada archivo están en `assets/img/sources.json`. Las fotografías remiten a la licencia de Pexels; las carátulas pertenecen a sus respectivos titulares. Si existe, la copia de las ilustraciones anteriores está en `.asset-backups/original-images.zip`.

- **Fotos del cliente:** guarda la tuya con **el mismo nombre** en `assets/img/` o cambia la ruta en `config.js`. Medidas sugeridas: géneros/momentos/final/persona 4:5 (900×1125), fotomatón 4:3 (800×600), portadas cuadradas (800×800). Las fotos de `albums` se recortan solas en cuadrado (`pos` mueve el recorte), así que sirve cualquier proporción.
- **Carátulas incluidas (primeras 7 canciones):** Emotion, Parachutes, The Life of a Showgirl, Evolve, Short n' Sweet, la banda sonora de Breaking Dawn (parte 1) y Teenage Dream. Se usan las portadas de los álbumes correspondientes, no necesariamente las ediciones de sencillo.
- **Volver a descargar:** `python tools/download_assets.py` (requiere Pillow y conexión a internet). Valida las 24 descargas antes de reemplazar los archivos y conserva la primera copia de seguridad.
- **Ilustraciones originales:** `python tools/make_assets.py` genera ilustraciones de reemplazo y **sobrescribe las fotografías y carátulas descargadas**. No lo ejecutes si quieres conservar las imágenes reales.

### Nota de voz, videos y carta

- **Nota de voz:** copia el archivo a `assets/voice/` y pon su ruta en `person.voice` (ej. `"assets/voice/nota-de-voz.mp3"`; mp3/m4a/ogg/wav). Mientras `voice` esté vacío se muestra una animación de ejemplo de `fallbackSeconds` segundos y luego la dedicatoria.
- **Video de un momento:** `moments.items[n].video = "assets/video/momento-1.mp4"` y `poster` (si no pones `poster`, usa `media`). MP4 H.264 (iPhone y Android), 6–12 s, < 2 MB. Con `videoSound: true` suena con controles.
- **Video de fondo de una sección (opcional):** `videoBackground: true` y `sections[n].video` / `sections[n].poster`. Vertical 9:16, mudo, 6–12 s, que el último cuadro se parezca al primero para que el bucle no se note.
- **Video / carta final (pista oculta):** `final.hidden.video` y `final.hidden.poster` (opcionales) y `final.hidden.letter`.

## Archivos

```
index.html · css/styles.css · js/{config,audio,fx,booth,globe-data,globe,app}.js · fonts/ · assets/ · tools/{serve.js,download_assets.py,make_assets.py,make_fx_assets.py,make_globe_data.py,make_videos.js,video-lab.html}
```

- `js/config.js` contenido · `js/app.js` pantallas y navegación · `js/fx.js` arcos, listones y estelas · `js/audio.js` motor de música (reproductores reutilizables, fundidos, repetición sin hueco, vigilante) y efectos de sonido · `js/booth.js` fotomatón · `js/globe.js` + `js/globe-data.js` el globo de «alma gemela» (la máscara de continentes la genera `tools/make_globe_data.py`) · `tools/make_videos.js` + `tools/video-lab.html` generan los videos de ejemplo.
- El mapa del globo usa datos de **Natural Earth** (dominio público, naturalearthdata.com).
- No se usa ningún logotipo, tipografía ni recurso gráfico de terceros: los iconos y las calcomanías son propios y las fuentes son de código abierto. El diseño es una recreación propia inspirada en el lenguaje visual de las historias anuales de reproducción musical; **no es un producto de Spotify ni usa su marca**.
- Nota: las canciones incluidas son las que proporcionó el cliente para este regalo; confirma que tienes derecho a distribuirlas en el hosting final.
