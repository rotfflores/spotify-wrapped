/* =====================================================================
   NUESTRO WRAPPED · CONFIGURACIÓN ÚNICA  (Rotf Studio)
   ---------------------------------------------------------------------
   Todo el contenido del regalo vive en este archivo. Para un cliente
   nuevo solo hay que editar aquí (y reemplazar archivos en /assets).
   - Nombres y la fecha de inicio de la relación (de ahí salen los días juntos)
   - `tracks`: catálogo de canciones (archivo, portada, título, artista, desde qué segundo suena)
   - `sections[].track`: QUÉ canción suena en cada sección (cámbiala aquí). Nunca hay silencio: si una canción falla, sigue la anterior.
   - `moments.items[n].video` y `final.hidden.video`: videos de los recuerdos y del mensaje final. `videoBackground` + `sections[].video`: video de fondo por sección (opcional)
   - `albums`: fotos de la pareja que se deslizan como álbumes (de la #5 a la #1; son la primera pantalla de «Nuestros momentos en repetición») · `soul`: «alma gemela», un globo que gira hasta una ciudad (lat/lon)
   - Textos de cada pantalla, fotos, nota de voz, quiz, planes y carta final
   Si un archivo no existe, la experiencia sigue sin errores.
   Las cifras y rankings son recursos narrativos personalizados, no estadísticas reales de Spotify.
   ===================================================================== */
window.WRAPPED = {

  /* ---------- 1. DATOS GENERALES ---------- */
  brand: "Rotf Studio",
  to: "Estefanía",            // quién recibe el regalo
  from: "Mateo",              // quién lo envía
  year: "2026",
  dateText: "auto",           // fecha en la tira del fotomatón ("auto" = hoy, o escribe p. ej. "14 · 02 · 2026")
  shareUrl: "",               // opcional: enlace a compartir (vacío = la URL actual)

  /* ---------- DEMO PARA CLIENTES ----------
     enabled:true muestra la etiqueta "Demo" y un enlace "Crea el tuyo" al final. Ponlo en false en el regalo real. */
  demo: { enabled: true, label: "Demo · Rotf Studio", ctaText: "Crea el tuyo con Rotf Studio", ctaUrl: "" },

  /* ---------- 2. CANCIONES (catálogo de 14; 13 en uso, ninguna se repite) ----------
     file: ruta en assets/audio · cover: portada (opcional; si falta, la canción funciona igual) · volume: 0 a 1
     startAt: segundo en que entra la canción (y al que vuelve al repetirse). Aquí es el CLÍMAX de cada una: el coro final tras el
              último quiebre. Está ~1 s antes del golpe para que el fundido de entrada no se coma el primer acorde.
              Se detectó analizando la energía y la repetición de cada audio. Para cambiarlo, pon otro segundo (mm:ss → mm*60+ss).
     endAt (opcional): segundo en que la canción vuelve a startAt (con fundido cruzado, sin hueco); útil si el archivo termina con una cola
              larga, con silencio o con un fade. Se puso justo después del último golpe fuerte de cada canción.
     Todas las canciones están igualadas a –12 LUFS en su clímax (misma sonoridad entre una y otra; en iPhone el volumen no se puede
     ajustar desde la página, así que se igualó en los archivos). Por eso `volume` es 0.9 en todas. */
  tracks: {
    runaway:  { file: "assets/audio/run-away-with-me.mp3",      cover: "assets/img/cover-run-away-with-me.jpg",      title: "Run Away With Me",      artist: "Carly Rae Jepsen",  startAt: 196.6,                volume: 0.9 },  // 3:17 · último coro tras el quiebre
    djo:      { file: "assets/audio/end-of-beginning.mp3",                                                           title: "End Of Beginning",      artist: "Djo",               startAt: 91.8,  endAt: 154.5, volume: 0.9 },  // 1:32 · segundo coro; incluye el quiebre y la explosión final (2:25)
    bieber:   { file: "assets/audio/beauty-and-a-beat.mp3",                                                          title: "Beauty And A Beat",     artist: "Justin Bieber",     startAt: 252.0, endAt: 287.5, volume: 0.9 },  // 4:12 · coro final tras el quiebre (el archivo trae 4:53 con intro del video)
    killers:  { file: "assets/audio/mr-brightside.mp3",                                                              title: "Mr. Brightside",        artist: "The Killers",       startAt: 167.0, endAt: 217.5, volume: 0.9 },  // 2:47 · último coro (suena igual de fuerte hasta el final)
    ophelia:  { file: "assets/audio/fate-of-ophelia.mp3",       cover: "assets/img/cover-fate-of-ophelia.jpg",       title: "The Fate of Ophelia",   artist: "Taylor Swift",      startAt: 184.4,                volume: 0.9 },  // 3:04 · coro final tras el puente
    thunder:  { file: "assets/audio/thunder.mp3",               cover: "assets/img/cover-thunder.jpg",               title: "Thunder",               artist: "Imagine Dragons",   startAt: 144.7,                volume: 0.9 },  // 2:25 · coro final tras el puente
    arctic:   { file: "assets/audio/i-wanna-be-yours.mp3",                                                           title: "I Wanna Be Yours",      artist: "Arctic Monkeys",    startAt: 103.3, endAt: 173.0, volume: 0.9 },  // 1:43 · la banda vuelve tras la pausa y no baja hasta el final · LIBRE: ninguna sección la usa hoy
    juno:     { file: "assets/audio/juno.mp3",                  cover: "assets/img/cover-juno.jpg",                  title: "Juno",                  artist: "Sabrina Carpenter", startAt: 159.0,                volume: 0.9 },  // 2:39 · golpe final tras la pausa
    years:    { file: "assets/audio/a-thousand-years.mp3",      cover: "assets/img/cover-a-thousand-years.jpg",      title: "A Thousand Years",      artist: "Christina Perri",   startAt: 227.7,                volume: 0.9 },  // 3:48 · coro final con toda la orquesta
    billie:   { file: "assets/audio/birds-of-a-feather.mp3",                                                         title: "BIRDS OF A FEATHER",    artist: "Billie Eilish",     startAt: 145.7, endAt: 205.0, volume: 0.9 },  // 2:26 · coro final tras el puente (el archivo trae ~25 s de silencio al final)
    sombr:    { file: "assets/audio/back-to-friends.mp3",                                                            title: "back to friends",       artist: "sombr",             startAt: 136.0, endAt: 180.0, volume: 0.9 },  // 2:16 · coro final (repite el primero)
    rodrigo:  { file: "assets/audio/the-cure.mp3",                                                                   title: "The Cure",              artist: "Olivia Rodrigo",    startAt: 177.4, endAt: 266.5, volume: 0.9 },  // 2:57 · el golpe tras la pausa; ~90 s de coro final sostenido
    yellow:   { file: "assets/audio/yellow.mp3",                cover: "assets/img/cover-yellow.jpg",                title: "Yellow",                artist: "Coldplay",          startAt: 192.3,                volume: 0.9 },  // 3:12 · último coro
    getaway:  { file: "assets/audio/the-one-that-got-away.mp3", cover: "assets/img/cover-the-one-that-got-away.jpg", title: "The One That Got Away", artist: "Katy Perry",        startAt: 179.0, endAt: 243.5, volume: 0.9 },  // 2:59 · coro final (el archivo tiene ~45 s de cola muy baja al final)
  },

  /* ---------- 3. VIDEO DE FONDO (opcional) ----------
     videoBackground: false  → el fondo de siempre: arcos, listones y formas de color en movimiento sobre fondo oscuro (lo de la demo).
     videoBackground: true   → cada sección muestra su video (sections[].video, abajo) detrás de todas sus pantallas, con un velo oscuro
                               para que los textos se lean; si un video falta, esa sección usa el fondo de siempre. */
  videoBackground: false,

  /* ---------- 3b. CANCIÓN (y video) DE CADA SECCIÓN: una canción distinta por sección, ninguna se repite ----------
     track: clave de `tracks`. Si una sección no pone `track`, sigue sonando la canción de la anterior: NUNCA hay silencio.
            Si dos secciones seguidas usan la misma canción, la música continúa sin reiniciarse.
     startAt (opcional): sobrescribe el segundo de inicio de la canción en esa sección (solo hace falta si una canción se reutiliza).
     bed (solo el quiz, opcional): nivel de la canción anterior mientras se adivina (0 a 1); al revelar entra la canción elegida.
     video / poster: video de fondo de la sección (mp4 H.264 vertical, mudo, de 6 a 12 s; hace bucle solo) y su imagen de portada
                     mientras carga. SOLO se usa con videoBackground: true. Los de ejemplo los genera tools/make_videos.js con las fotos;
                     reemplázalos por los del cliente. "" = esa sección queda con el fondo de siempre.
     Mantén el orden y los `id` de las secciones (las pantallas de js/app.js los usan). Hay 12 secciones + la pista oculta = 13 canciones en uso;
     la de Arctic Monkeys (`arctic`) queda libre: ponla en `track` de la sección que quieras. */
  sections: [
    { id: "portada",   name: "Portada",     track: "runaway", video: "assets/video/portada.mp4",   poster: "assets/video/portada.jpg" },
    { id: "tiempo",    name: "Tiempo",      track: "djo",     video: "assets/video/tiempo.mp4",    poster: "assets/video/tiempo.jpg" },
    { id: "cifras",    name: "Cifras",      track: "bieber",  video: "assets/video/tiempo.mp4",    poster: "assets/video/tiempo.jpg" },
    { id: "genero",    name: "Género",      track: "killers", video: "assets/video/genero.mp4",    poster: "assets/video/genero.jpg" },
    { id: "quiz",      name: "Adivina",     track: "ophelia", video: "assets/video/quiz.mp4",      poster: "assets/video/quiz.jpg",
      trackOn: "reveal" /* la canción elegida entra al revelar la respuesta; antes sigue la anterior, más bajita */, bed: 0.4 },
    { id: "momentos",  name: "Momentos",    track: "thunder", video: "assets/video/momentos.mp4",  poster: "assets/video/momentos.jpg" },   // incluye la pila de fotos que se deslizan (`albums`)
    { id: "fotomaton", name: "Fotomatón",   track: "juno",    video: "assets/video/fotomaton.mp4", poster: "assets/video/fotomaton.jpg" },
    { id: "persona",   name: "Tu persona",  track: "years",   video: "assets/video/persona.mp4",   poster: "assets/video/persona.jpg", duckOnVoice: 0.12 },
    { id: "alma",      name: "Alma gemela", track: "billie",  video: "",                           poster: "" },
    { id: "futuro",    name: "Futuro",      track: "sombr",   video: "assets/video/futuro.mp4",    poster: "assets/video/futuro.jpg" },
    { id: "final",     name: "Final",       track: "rodrigo", video: "assets/video/final.mp4",     poster: "assets/video/final.jpg" },
    { id: "resumen",   name: "Resumen",     track: "yellow",  video: "assets/video/final.mp4",     poster: "assets/video/final.jpg" },
  ],

  /* ---------- 4. PORTADA ---------- */
  cover: {
    gateTitle: "Un regalo\nhecho a tu medida",
    gateButton: "Comenzar experiencia",
    gateHint: "Con sonido 🔊 · desliza hacia abajo para avanzar",
    prepText: "Prepárate",
    kicker: "Pensaste que ya habías visto tu Wrapped…",
    title: "pero faltaba el más importante",
    button: "Descubrir nuestra historia",
  },

  /* ---------- 5. NUESTRO TIEMPO (estadísticas narrativas) ----------
     Los días salen de `since` automáticamente (hasta hoy). Cada item usa `perDay` (cifra diaria × días juntos) o un `value` fijo. */
  time: {
    since: "2025-02-14T19:40:00",       // ← fecha y hora en que empezó todo
    where: "una cafetería con goteras en el techo",
    photo: "assets/img/genero-2.jpg",
    startKicker: "Empecemos desde el principio",
    daysKicker: "Llevamos juntos",
    daysUnit: "días",
    daysNote: "Son {weeks} semanas y {rest} días de la mejor compañía.",
    items: [
      { lead: "Buen trabajo",    label: "mensajes que nos escribimos", perDay: 58,   note: "y aún nos faltan cosas por decir" },
      { lead: "Wow wow wow",     label: "risas a deshoras",            perDay: 4.3,  note: "las de las 2 a. m. valen doble" },
      { lead: "Casi sin parar",  label: "horas hablando por teléfono", perDay: 1.1,  note: "cuando colgar era imposible" },
      { lead: "Ah, y también",   label: "atardeceres compartidos",     perDay: 0.18, note: "el mejor: el del mirador" },
    ],
  },

  /* ---------- 6. EL GÉNERO QUE DEFINIÓ NUESTRO AÑO ---------- */
  genre: {
    introKicker: "Tu año sonó a…",
    introTitle: "El género que definió nuestro año",
    introPhoto: "assets/img/genero-1.jpg",
    heading: "Nuestros top géneros",
    hint: "Toca cada uno para abrir el recuerdo",
    items: [
      { title: "Risas a deshoras",             tag: "Dos de la mañana, cero sueño",
        photo: "assets/img/genero-1.jpg",
        memory: "Esa noche que nos reímos tanto de nada que el vecino golpeó la pared. Todavía no sé qué fue lo gracioso, solo recuerdo que no podía parar." },
      { title: "Planes improvisados",          tag: "“Salimos 5 minutos”… 5 horas",
        photo: "assets/img/genero-2.jpg",
        memory: "Íbamos por un café y terminamos viendo el amanecer en un mirador que ni sabíamos que existía. Mi plan favorito es el que no teníamos." },
      { title: "Romance con un poco de caos",  tag: "Subgénero: llegar tarde y aun así abrazarnos",
        photo: "assets/img/genero-3.jpg",
        memory: "Los paraguas rotos, el camino equivocado, el postre que se cayó. Tú convertiste el caos en la mejor escena de la película." },
    ],
  },

  /* ---------- 7. ADIVINA NUESTRA CANCIÓN #1 ---------- */
  quiz: {
    introKicker: "Hora de la verdad",
    introTitle: "Adivina nuestra canción #1",
    introText: "Entre todas las que escuchamos, una se destacó sobre las demás. Vamos con esa cuenta regresiva.",
    wallText: "¿Cuál será?",
    introPhoto: "assets/img/quiz-intro.jpg",
    question: "¿Cuál crees que cuenta mejor nuestra historia?",
    answer: 2,                       // índice (empezando en 0) de la opción correcta
    answerTrack: "ophelia",          // canción que suena al revelar (clave de `tracks`)
    options: [
      { title: "Juno",                 artist: "Sabrina Carpenter", cover: "assets/img/cover-juno.jpg",
        reaction: "Ay, qué atrevida 😏 Sí… hubo coqueteo desde el principio, pero esta no es." },
      { title: "A Thousand Years",     artist: "Christina Perri",   cover: "assets/img/cover-a-thousand-years.jpg",
        reaction: "Qué romántica… y casi. Pero todavía me falta contarte lo que de verdad la eligió." },
      { title: "The Fate of Ophelia",  artist: "Taylor Swift",      cover: "assets/img/cover-fate-of-ophelia.jpg",
        reaction: "¡La conoces mejor que nadie! 🥹" },
    ],
    revealKicker: "La canción que elegí para nosotros",
    revealText: "Porque llegaste y me rescataste de todo lo que yo creía que era mi destino. Desde entonces, esta suena en mi cabeza cada vez que pienso en ti.",
    wrongPrefix: "",                 // texto opcional antes de la reacción
  },

  /* ---------- 8. NUESTROS MOMENTOS EN REPETICIÓN ---------- */
  moments: {
    introKicker: "Los que no dejamos de reproducir",     // solo se ve si no hay `albums` (portada fija)
    introTitle: "Nuestros momentos en repetición",      // título de la sección: va bajo la portada de la pila de fotos
    introPhoto: "assets/img/momento-1.jpg",
    heading: "Tus top momentos",
    hint: "Toca cada portada para reproducir el recuerdo",
    // video: clip del recuerdo (hace bucle, mudo). Si el video trae sonido propio pon `videoSound: true`: entonces se ve con controles
    // y la música baja mientras suena. media: foto del recuerdo (portada de la fila). poster: imagen mientras carga el video.
    items: [
      { rank: 1, title: "Aquel viaje sin mapa",      sub: "Reproducido 142 veces en mi cabeza",
        media: "assets/img/momento-1.jpg", video: "assets/video/momento-1.mp4", poster: "assets/video/momento-1.jpg", anim: "flip",
        story: "Nos perdimos tres veces y encontramos el mejor tamal del estado. Cantamos tan fuerte en el coche que se nos acabó la voz antes de llegar." },
      { rank: 2, title: "La noche de la lluvia",     sub: "Reproducido 97 veces",
        media: "assets/img/momento-2.jpg", video: "assets/video/momento-2.mp4", poster: "assets/video/momento-2.jpg", anim: "vinyl",
        story: "Sin paraguas, sin prisa, con los zapatos empapados. Me dijiste “ya estamos mojados, qué más da”, y ahí supe que contigo todo da igual, menos tú." },
      { rank: 3, title: "El cumpleaños sorpresa",    sub: "Reproducido 63 veces",
        media: "assets/img/momento-3.jpg", video: "assets/video/momento-3.mp4", poster: "assets/video/momento-3.jpg", anim: "drop",
        story: "Tu cara cuando se apagaron las luces valió todo el secreto. Aún guardo el video de cuando soplaste la vela… y pediste el deseo mirándome." },
    ],
  },

  /* ---------- 8b. NUESTROS ÁLBUMES (fotos de parejas que se deslizan) ----------
     Una pila de «álbumes» cuadrados, igual que en el video de referencia: la portada con el año y, al deslizar hacia los lados, cada foto
     (de la #5 a la #1) con su título, fecha y una frase. Las fotos se recortan solas en cuadrado (mismo tamaño y formato que una portada de
     álbum), así que sirve cualquier foto; `pos` (opcional) mueve el recorte, p. ej. "50% 20%" para ver más arriba.
     La pila avanza sola al entrar (se detiene en cuanto la persona la toca) y se puede arrastrar con el dedo o el ratón.
     Es la PRIMERA pantalla de «Nuestros momentos en repetición» (sección `momentos`, con su canción): bajo la portada de la pila se ve
     `moments.introTitle` y, debajo, `title` + `text`; después viene «Tus top momentos». Si quitas `albums`, esa pantalla vuelve a ser la
     portada fija de antes (título + pila decorativa).
     En las frases, lo que va entre *asteriscos* se resalta. {rank} se rellena solo. */
  albums: {
    title: "Guardamos *42 fotos* de nosotros.",
    text: "Explora nuestra colección para encontrar tu foto número uno.",
    hint: "Desliza para explorar",
    rankLabel: "Tu foto #{rank}",
    topLabel: "Tu foto número uno",
    shareLabel: "Compartir esta historia",
    shareText: "Nuestra foto número uno es «{title}»",   // texto al compartir ({title} = título de la foto #1)
    items: [       // del puesto 5 al 1 (la última es la número uno)
      { rank: 5, title: "Una cita con café",          sub: "Septiembre de 2025 · Durango",        note: "La miramos en *83* días diferentes.",
        photo: "assets/img/fotomaton-3.jpg", pos: "60% 40%" },
      { rank: 4, title: "Lluvia en la ciudad",        sub: "Noviembre de 2025 · Durango",         note: "Solo en noviembre la abrimos *44* veces.",
        photo: "assets/img/genero-3.jpg",    pos: "60% 55%" },
      { rank: 3, title: "De la mano en la playa",     sub: "Agosto de 2025 · Mazatlán",           note: "Nos quedamos mirándola casi toda la tarde del *23 de octubre*.",
        photo: "assets/img/final-2.jpg",     pos: "50% 62%" },
      { rank: 2, title: "Canciones en la camioneta",  sub: "Julio de 2025 · Sierra de Durango",   note: "La abrimos en las primeras horas después de tomarla.",
        photo: "assets/img/video-poster.jpg", pos: "50% 60%" },
      { rank: 1, title: "Nuestro atardecer",          sub: "Febrero de 2026 · Durango",           note: "La miramos durante *1,558* minutos.",
        photo: "assets/img/final-1.jpg",     pos: "50% 25%" },
    ],
  },

  /* ---------- 9. FOTOMATÓN ---------- */
  booth: {
    introKicker: "Aquí viene lo mejor",
    introTitle: "Un recuerdo nuevo",
    introPhoto: "assets/img/fotomaton-1.jpg",
    heading: "Fotomatón",
    // auto: true  → al entrar, el fotomatón «toma» solo las 4 fotos de `photos` y saca la tira SIN que nadie elija nada; la persona puede
    //               pulsar «Tomarme fotos» (cámara en vivo) cuando quiera, y la cámara sin permiso/HTTPS cae a estas fotos.
    // auto: false → como antes: aparecen los dos botones («Tomarme fotos» y «Usar nuestras fotos») y la persona elige.
    auto: true,
    subAuto: "Nuestras fotos ya van saliendo",     // subtítulo en modo automático
    subCamera: "Sonríe, ahora te toca a ti",       // subtítulo cuando la persona usa la cámara
    sub: "Elige cómo hacer tu tira",               // subtítulo con auto:false
    optionCamera: "Tomarme fotos",
    optionPhotos: "Usar nuestras fotos",
    // 4 fotos de la tira por defecto (y si la cámara falla): se ven en la lente del fotomatón mientras «las toma»
    photos: [
      "assets/img/fotomaton-1.jpg",
      "assets/img/fotomaton-2.jpg",
      "assets/img/fotomaton-3.jpg",
      "assets/img/fotomaton-4.jpg",
    ],
    phrase: "Mi foto favorita siempre será contigo",
    names: "",                       // vacío = "Estefanía & Mateo" (to & from)
    stripColors: { top: "#ff4f9a", bottom: "#7b4dff", paper: "#fff7ee", ink: "#1a1030" },
  },

  /* ---------- 10. TU PERSONA MÁS ESCUCHADA (nota de voz) ---------- */
  person: {
    kicker: "Este año hubo una voz que siempre quise volver a escuchar…",
    packTitle: "Tu\npersona\nfavorita",       // texto grande del paquete de tarjetas
    packSub: "Paquete de tarjetas coleccionables",
    packHint: "Toca para abrir *crujidos*",
    card: {                                        // la tarjeta coleccionable (nombre vacío = el de `to`)
      name: "",
      top: "Persona más escuchada",
      statL: { label: "% de mis mañanas", value: "100%" },
      statR: { label: "Veces reproducida #", value: "1,000,000" },
      number: "N.º 1",
    },
    playLabel: "Reproducir nota de voz",
    photo: "assets/img/persona.jpg",
    voice: "",   // ← pon aquí tu nota de voz, p. ej. "assets/voice/nota-de-voz.mp3" (mp3/m4a/ogg/wav). Vacío = animación de ejemplo
    fallbackSeconds: 9,                      // si no hay archivo, la animación dura esto
    dedicationTitle: "Para ti, mi persona más escuchada",
    dedication: "Podría escuchar tu voz todos los días y aun así querría una vez más. Gracias por ser mi sonido favorito, mi calma y mi risa a deshoras.",
    signature: "— Mateo",
  },

  /* ---------- 10b. ALMA GEMELA (globo que gira hasta una ciudad) ----------
     Tres momentos como en el video de referencia: «No entres en pánico, pero tienes un alma gemela» → un globo en «mapa de calor»
     que gira por el mundo → «Tu alma gemela está cerca de…» con la ciudad y cuatro datos. Es un recurso narrativo: se puede poner
     cualquier ciudad (place + lat/lon en grados: el globo aterriza ahí).
     En `value` se puede usar {since} (mes y año en que empezó la relación, de time.since). */
  soul: {
    introTitle: "No entres en pánico, pero tienes un alma gemela",
    introSub: "En términos musicales.",
    lead: "Tu alma gemela está cerca de",
    place: "Durango, México",
    lat: 24.0277, lon: -104.6532,
    facts: [
      { label: "Edad",              value: "29" },
      { label: "Compatibilidad",    value: "98 %" },
      { label: "Suele escuchar",    value: "A las 2 a. m." },
      { label: "Llegó a tu vida",   value: "{since}" },
    ],
    shareLabel: "Compartir esta historia",
    shareText: "Mi alma gemela musical está cerca de {place}",
  },

  /* ---------- 11. LO QUE TODAVÍA NO HEMOS ESCUCHADO ---------- */
  future: {
    introKicker: "Próximos lanzamientos",
    introTitle: "Lo que todavía no hemos escuchado",
    introPhoto: "assets/img/plan-2.jpg",
    heading: "Estrenos inéditos",
    hint: "Elige el que quieres escuchar primero",
    plans: [
      { id: "cita", title: "Una cita contigo", tag: "Sencillo inédito · sin fecha",
        cover: "assets/img/plan-1.jpg",
        invite: "Próximamente: una cita contigo",
        detail: "Cena con mantel de verdad, tu playlist de fondo y celulares lejos. Tú eliges el lugar; yo, el postre.",
        short: "Una cita contigo" },
      { id: "escapada", title: "Escapada sin plan", tag: "Álbum de verano · próximamente",
        cover: "assets/img/plan-2.jpg",
        invite: "Próximamente: una escapada sin plan",
        detail: "Una mochila, un fin de semana y cero itinerario. Solo carretera, canciones y quedarnos donde nos guste.",
        short: "Una escapada sin plan" },
    ],
  },

  /* ---------- 12. FINAL + PISTA OCULTA ---------- */
  final: {
    warpText: "Ah, y una última cosa",
    yearText: "Nuestro Wrapped",
    ufTitle: "Uf, qué año",
    ufText: "Ahora disfruta de tu momento de gloria.",
    kicker: "Nuestro año en música",
    title: "Nuestro Wrapped",
    summary: [                        // {days} {genre} {song} {plan} se rellenan solos
      "Días juntos: {days}",
      "Tu género del año: {genre}",
      "Nuestra canción #1: {song}",
      "Próximo estreno: {plan}",
    ],
    closing: "Gracias por ser mi mejor canción.",
    cardsHint: "Desliza para descubrir más…",
    endTitle: "Todavía falta una pista",
    endText: "Hay una canción oculta que solo escucha quien llegó hasta el final.",
    photos: ["assets/img/final-1.jpg", "assets/img/final-2.jpg"],
    downloadLabel: "Descargar portada",
    shareLabel: "Compartir",
    restartLabel: "Volver a empezar",
    hiddenButton: "¿Una canción más?",
    hidden: {
      track: "getaway",
      title: "Pista oculta",
      video: "assets/video/mensaje-final.mp4",  // video que se ve al desbloquearla (mudo y en bucle; con sonido propio: videoSound: true)
      videoSound: false,
      poster: "assets/video/mensaje-final.jpg",
      letter: "Esta canción habla de la que se escapó.\n\nYo no pienso dejarte ir.\n\nGracias por cada risa a deshoras, por cada plan improvisado y por quedarte en el caos conmigo. Ya perdí la cuenta de las veces que te escogería, pero te prometo que la próxima temporada de nuestro Wrapped será todavía mejor.\n\nTe quiero. Dale play a lo que viene.\n\n— Mateo",
    },
  },
};
