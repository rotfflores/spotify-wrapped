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
  to: "Odalys",              // quién recibe el regalo
  from: "Dieter",              // quién lo envía
  year: "2026",
  dateText: "auto",           // fecha en la tira del fotomatón ("auto" = hoy, o escribe p. ej. "14 · 02 · 2026")
  shareUrl: "",               // opcional: enlace a compartir (vacío = la URL actual)

  /* ---------- DEMO PARA CLIENTES ----------
     enabled:true muestra la etiqueta "Demo" y un enlace "Crea el tuyo" al final. Ponlo en false en el regalo real. */
  demo: { enabled: false, label: "Demo · Rotf Studio", ctaText: "Crea el tuyo con Rotf Studio", ctaUrl: "" },

  /* ---------- 2. CANCIONES (las 10 del cliente; Bailar es la especial: es la canción #1 del quiz y la pista oculta) ----------
     file: ruta en assets/audio · cover: portada (opcional; si falta, la canción funciona igual). Aquí son las carátulas oficiales servidas desde el CDN de Apple (iTunes); si quieres tenerlas en local, guárdalas en assets/img y cambia la ruta · volume: 0 a 1
     startAt: segundo en que entra la canción (y al que vuelve al repetirse). Aquí es el CLÍMAX de cada una: el coro final tras el
              último quiebre. Está ~1 s antes del golpe para que el fundido de entrada no se coma el primer acorde.
              Se detectó analizando la energía y la repetición de cada audio. Para cambiarlo, pon otro segundo (mm:ss → mm*60+ss).
     endAt (opcional): segundo en que la canción vuelve a startAt (con fundido cruzado, sin hueco); útil si el archivo termina con una cola
              larga, con silencio o con un fade. Se puso justo después del último golpe fuerte de cada canción.
     Todas las canciones están igualadas a –12 LUFS en su clímax (misma sonoridad entre una y otra; en iPhone el volumen no se puede
     ajustar desde la página, así que se igualó en los archivos). Por eso `volume` es 0.9 en todas. */
  tracks: {
    september:  { file: "assets/audio/september.mp3", cover: "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/5c/8e/19/5c8e191d-b458-fc29-54ef-bd9367835044/886447618547.jpg/600x600bb.jpg",      title: "September",       artist: "Earth, Wind & Fire",             startAt: 172.6, endAt: 205.0, volume: 0.9 },  // 2:54 · el «ba-dee-ya» final; antes del fade
    wannabe:    { file: "assets/audio/wannabe.mp3", cover: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/88/85/6e/88856e99-7323-7737-3634-435da9fcefa0/13UABIM59225.rgb.jpg/600x600bb.jpg",        title: "Wannabe",         artist: "Spice Girls",                    startAt: 177.3, endAt: 212.8, volume: 0.9 },  // 2:58 · último coro (el archivo es del video: la canción empieza en 0:49)
    joga:       { file: "assets/audio/joga-bonito.mp3", cover: "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/cc/69/9c/cc699c88-3346-2bbd-0a7b-6e706c747c37/196925136105.jpg/600x600bb.jpg",    title: "Joga Bonito",     artist: "Sabino",                         startAt: 146.3, endAt: 193.0, volume: 0.9 },  // 2:27 · coro final tras el quiebre
    bailar:     { file: "assets/audio/bailar.mp3", cover: "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/d1/c8/8b/d1c88bd8-2c41-4645-3719-a6fe8f5e9d85/886447333440.jpg/600x600bb.jpg",         title: "Bailar",          artist: "Leonel García",                  startAt: 196.0, endAt: 246.5, volume: 0.9 },  // 3:17 · CANCIÓN ESPECIAL: coro final con toda la banda tras el puente
    torpe:      { file: "assets/audio/torpe.mp3", cover: "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/3b/81/67/3b81674d-4170-8137-a71c-c3fd819dda21/0.jpg/600x600bb.jpg",          title: "Torpe",           artist: "Los Rumberos ft. Sabino",        startAt: 146.0, endAt: 232.0, volume: 0.9 },  // 2:27 · entra la banda tras el quiebre y sigue con el coro
    suavemente: { file: "assets/audio/suavemente.mp3", cover: "https://is1-ssl.mzstatic.com/image/thumb/Music116/v4/27/29/2c/27292cef-ab2e-0d78-c5ce-623ca970bdd4/22UMGIM18504.rgb.jpg/600x600bb.jpg",     title: "Suavemente",      artist: "Soolking",                       startAt: 112.8, endAt: 140.0, volume: 0.9 },  // 1:54 · último coro tras el puente
    cursi:      { file: "assets/audio/cursi.mp3", cover: "https://is1-ssl.mzstatic.com/image/thumb/Music113/v4/51/fe/c1/51fec1e4-b52a-b7fc-2e78-24da62070dd5/195081602189.jpg/600x600bb.jpg",          title: "Cursi",           artist: "Chucho Rivas",                   startAt: 134.8, endAt: 195.0, volume: 0.9 },  // 2:16 · coro final
    xt4s1s:     { file: "assets/audio/xt4s1s.mp3", cover: "https://is1-ssl.mzstatic.com/image/thumb/Music112/v4/c4/54/28/c45428dd-4bef-c2e7-5f0b-4ed92e819257/22UMGIM69069.rgb.jpg/600x600bb.jpg",         title: "XT4S1S",          artist: "Danna",                          startAt: 213.4, endAt: 254.5, volume: 0.9 },  // 3:34 · el golpe tras los cortes; coro final (el archivo es del video)
    perderme:   { file: "assets/audio/perderme-en-ti.mp3", cover: "https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/12/b2/80/12b280d1-ae22-b6a1-555f-e79b3a3f55c3/196925524803.jpg/600x600bb.jpg", title: "Perderme en ti",  artist: "Lola Club",                      startAt: 132.8, endAt: 184.0, volume: 0.9 },  // 2:14 · tras el corte, coro hasta el final
    ilmondo:    { file: "assets/audio/il-mondo.mp3", cover: "https://is1-ssl.mzstatic.com/image/thumb/Music/8d/c0/81/mzi.exygqfdb.jpg/600x600bb.jpg",       title: "Il Mondo",        artist: "Ennio Morricone & Jimmy Fontana", startAt: 86.0, endAt: 142.5, volume: 0.9 },  // 1:27 · la última vuelta del tema, con toda la orquesta
  },

  /* ---------- 3. VIDEO DE FONDO (opcional) ----------
     videoBackground: false  → el fondo de siempre: arcos, listones y formas de color en movimiento sobre fondo oscuro (lo de la demo).
     videoBackground: true   → cada sección muestra su video (sections[].video, abajo) detrás de todas sus pantallas, con un velo oscuro
                               para que los textos se lean; si un video falta, esa sección usa el fondo de siempre. */
  videoBackground: false,

  /* ---------- 3b. CANCIÓN (y video) DE CADA SECCIÓN ----------
     track: clave de `tracks`. Si una sección no pone `track`, sigue sonando la canción de la anterior: NUNCA hay silencio.
            Si dos secciones seguidas usan la misma canción, la música continúa sin reiniciarse.
     startAt (opcional): sobrescribe el segundo de inicio de la canción en esa sección (solo hace falta si una canción se reutiliza).
     bed (solo el quiz, opcional): nivel de la canción anterior mientras se adivina (0 a 1); al revelar entra la canción elegida.
     video / poster: video de fondo de la sección (mp4 H.264 vertical, mudo, de 6 a 12 s; hace bucle solo) y su imagen de portada
                     mientras carga. SOLO se usa con videoBackground: true. Los de ejemplo los genera tools/make_videos.js con las fotos;
                     reemplázalos por los del cliente. "" = esa sección queda con el fondo de siempre.
     Mantén el orden y los `id` de las secciones (las pantallas de js/app.js los usan). Hay 12 secciones + la pista oculta y 10 canciones:
     Tiempo y Cifras comparten Wannabe, Final y Resumen comparten Il Mondo (la música sigue sin reiniciarse) y Bailar suena al revelar el quiz
     y en la pista oculta. */
  sections: [
    { id: "portada",   name: "Portada",     track: "september", video: "assets/video/portada.mp4",   poster: "assets/video/portada.jpg" },
    { id: "tiempo",    name: "Tiempo",      track: "wannabe",    video: "assets/video/tiempo.mp4",    poster: "assets/video/tiempo.jpg" },
    { id: "cifras",    name: "Cifras",      track: "wannabe", video: "assets/video/tiempo.mp4",    poster: "assets/video/tiempo.jpg" },
    { id: "genero",    name: "Género",      track: "joga",    video: "assets/video/genero.mp4",    poster: "assets/video/genero.jpg" },
    { id: "quiz",      name: "Adivina",     track: "bailar",  video: "assets/video/quiz.mp4",      poster: "assets/video/quiz.jpg",
      trackOn: "reveal" /* la canción elegida entra al revelar la respuesta; antes sigue la anterior, más bajita */, bed: 0.4 },
    { id: "momentos",  name: "Momentos",    track: "torpe",   video: "assets/video/momentos.mp4",  poster: "assets/video/momentos.jpg" },   // incluye la pila de fotos que se deslizan (`albums`)
    { id: "fotomaton", name: "Fotomatón",   track: "suavemente", video: "assets/video/fotomaton.mp4", poster: "assets/video/fotomaton.jpg" },
    { id: "persona",   name: "Tu persona",  track: "cursi",   video: "assets/video/persona.mp4",   poster: "assets/video/persona.jpg", duckOnVoice: 0.12 },
    { id: "alma",      name: "Alma gemela", track: "xt4s1s",  video: "",                           poster: "" },
    { id: "futuro",    name: "Futuro",      track: "perderme", video: "assets/video/futuro.mp4",    poster: "assets/video/futuro.jpg" },
    { id: "final",     name: "Final",       track: "ilmondo", video: "assets/video/final.mp4",     poster: "assets/video/final.jpg" },
    { id: "resumen",   name: "Resumen",     track: "ilmondo", video: "assets/video/final.mp4",     poster: "assets/video/final.jpg" },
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
     Los días salen de `since` automáticamente (hasta hoy). Cada item usa `perDay` (cifra diaria × días juntos) o un `value` fijo.
     showTime: false → bajo la fecha se ve el año en vez de la hora (cuando no se sabe la hora exacta). */
  time: {
    since: "2022-11-16T12:00:00",       // ← 16 de noviembre de 2022 (el día en que empezó todo)
    showTime: false,
    where: "el día en que empezó nuestra historia",
    photo: "assets/img/momento-2.jpg",
    startKicker: "Empecemos desde el principio",
    daysKicker: "Llevamos juntos",
    daysUnit: "días",
    daysNote: "Son {weeks} semanas y {rest} días de la mejor compañía.",
    items: [
      { lead: "Buen trabajo",    label: "mensajes que nos escribimos", perDay: 58,   note: "y aún nos faltan cosas por decir" },
      { lead: "Wow wow wow",     label: "risas compartidas",           perDay: 6.2,  note: "las que nos dan sin razón valen doble" },
      { lead: "Casi sin parar",  label: "canciones que cantamos juntos", perDay: 3.4, note: "a todo volumen y sin saber la letra" },
      { lead: "Ah, y también",   label: "selfies con cara de felicidad", perDay: 0.6, note: "y en todas salimos sonriendo" },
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
      { title: "Risas sin motivo",             tag: "Contigo todo es más divertido",
        photo: "assets/img/genero-1.jpg",
        memory: "Basta una mirada para que empecemos a reírnos. No importa dónde estemos: contigo, hasta el momento más simple se vuelve mi favorito." },
      { title: "Maletas listas",               tag: "Siempre hay un destino nuevo",
        photo: "assets/img/genero-2.jpg",
        memory: "Aeropuertos, mapas y caminatas eternas. Me encanta descubrir el mundo, pero lo que más me gusta es descubrirlo de tu mano." },
      { title: "Romance con un poco de magia", tag: "Subgénero: cuentos de hadas en la vida real",
        photo: "assets/img/genero-3.jpg",
        memory: "Frente a un castillo de cuento entendí que no hacía falta pedir deseos: el mío ya estaba a mi lado, sonriendo para la foto." },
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
    answerTrack: "bailar",           // canción que suena al revelar (clave de `tracks`)
    options: [                       // cover (opcional): portada de la canción; sin portada la opción se ve solo con el texto
      { title: "Cursi",            artist: "Chucho Rivas", cover: "https://is1-ssl.mzstatic.com/image/thumb/Music113/v4/51/fe/c1/51fec1e4-b52a-b7fc-2e78-24da62070dd5/195081602189.jpg/600x600bb.jpg",
        reaction: "Ay, qué cursi… y me encanta 😏 Pero no, no es esta." },
      { title: "Perderme en ti",   artist: "Lola Club", cover: "https://is1-ssl.mzstatic.com/image/thumb/Music122/v4/12/b2/80/12b280d1-ae22-b6a1-555f-e79b3a3f55c3/196925524803.jpg/600x600bb.jpg",
        reaction: "Casi… porque contigo sí me pierdo. Pero hay una que nos queda todavía mejor." },
      { title: "Bailar",           artist: "Leonel García", cover: "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/d1/c8/8b/d1c88bd8-2c41-4645-3719-a6fe8f5e9d85/886447333440.jpg/600x600bb.jpg",
        reaction: "¡La conoces mejor que nadie! 🥹" },
    ],
    revealKicker: "La canción que elegí para nosotros",
    revealText: "Porque contigo hasta la vida se baila. Cada vez que suena, me acuerdo de lo bonito que es ir por el mundo a tu lado.",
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
      { rank: 1, title: "Bajo la Torre Eiffel",      sub: "Reproducido 142 veces en mi cabeza",
        media: "assets/img/momento-1.jpg", video: "assets/video/momento-1.mp4", poster: "assets/video/momento-1.jpg", anim: "flip",
        story: "Cielo azul, la torre detrás y tú a mi lado. Hay fotos que se toman con el celular y otras que se quedan guardadas en el corazón: esta es de las dos." },
      { rank: 2, title: "Madrid desde arriba",       sub: "Reproducido 97 veces",
        media: "assets/img/momento-2.jpg", video: "assets/video/momento-2.mp4", poster: "assets/video/momento-2.jpg", anim: "vinyl",
        story: "Toda la ciudad a nuestros pies y yo solo quería mirarte a ti. Cualquier vista es más bonita cuando la comparto contigo." },
      { rank: 3, title: "Día de partido",            sub: "Reproducido 63 veces",
        media: "assets/img/momento-3.jpg", video: "assets/video/momento-3.mp4", poster: "assets/video/momento-3.jpg", anim: "drop",
        story: "Con la playera puesta y la emoción a tope. Gane quien gane, mi mejor jugada siempre será estar contigo." },
    ],
  },

  /* ---------- 8b. NUESTROS ÁLBUMES (fotos de la pareja que se deslizan) ----------
     Una pila de «álbumes» cuadrados: la portada con el año y, al deslizar hacia los lados, cada foto (de la #5 a la #1) con su título,
     lugar y una frase. Las fotos se recortan solas en cuadrado; `pos` (opcional) mueve el recorte, p. ej. "50% 20%" para ver más arriba.
     La pila avanza sola al entrar (se detiene en cuanto la persona la toca) y se puede arrastrar con el dedo o el ratón.
     Es la PRIMERA pantalla de «Nuestros momentos en repetición» (sección `momentos`, con su canción).
     En las frases, lo que va entre *asteriscos* se resalta. {rank} se rellena solo. */
  albums: {
    title: "Guardamos *cientos de fotos* de nosotros.",
    text: "Explora nuestra colección para encontrar tu foto número uno.",
    hint: "Desliza para explorar",
    rankLabel: "Tu foto #{rank}",
    topLabel: "Tu foto número uno",
    shareLabel: "Compartir esta historia",
    shareText: "Nuestra foto número uno es «{title}»",   // texto al compartir ({title} = título de la foto #1)
    items: [       // del puesto 5 al 1 (la última es la número uno)
      { rank: 5, title: "En el Bernabéu",             sub: "Madrid",                note: "La miramos en *83* días diferentes.",
        photo: "assets/img/fotomaton-3.jpg", pos: "80% 50%" },
      { rank: 4, title: "Frente al castillo",         sub: "Un día de cuento",      note: "Cada vez que la vemos, volvemos a sonreír igual.",
        photo: "assets/img/genero-3.jpg",    pos: "50% 78%" },
      { rank: 3, title: "Mar turquesa",               sub: "Sol, playa y nosotros", note: "Nos quedamos mirándola *toda una tarde*.",
        photo: "assets/img/final-2.jpg",     pos: "50% 55%" },
      { rank: 2, title: "La Sagrada Familia",         sub: "Barcelona",             note: "La abrimos en las primeras horas después de tomarla.",
        photo: "assets/img/video-poster.jpg", pos: "50% 100%" },
      { rank: 1, title: "El día de nuestra boda",      sub: "Nuestra foto favorita", note: "La miramos durante *1,558* minutos.",
        photo: "assets/img/final-1.jpg",     pos: "50% 20%" },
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
    // auto: false → aparecen los dos botones («Tomarme fotos» y «Usar nuestras fotos») y la persona elige.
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
    names: "",                       // vacío = "Odalys & Dieter" (to & from)
    stripColors: { top: "#ff4f9a", bottom: "#7b4dff", paper: "#fff7ee", ink: "#1a1030" },
  },

  /* ---------- 10. TU PERSONA MÁS ESCUCHADA (nota de voz) ---------- */
  person: {
    kicker: "Este año hubo alguien a quien siempre quise volver a escuchar…",
    voiceNote: false,        // false = sin nota de voz: la tarjeta no tiene botón de reproducir y al tocarla muestra la dedicatoria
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
    voice: "",   // ← pon aquí la nota de voz de Dieter, p. ej. "assets/voice/nota-de-voz.mp3" (mp3/m4a/ogg/wav). Vacío = animación de ejemplo
    fallbackSeconds: 9,                      // si no hay archivo, la animación dura esto
    dedicationTitle: "Para ti, mi persona más escuchada",
    dedication: "Odalys, podría escuchar tu voz todos los días y aun así querría una vez más. Gracias por ser mi sonido favorito, mi calma y mi mejor compañía.",
    signature: "— Dieter",
  },

  /* ---------- 10b. ALMA GEMELA (globo que gira hasta un lugar) ----------
     «No entres en pánico, pero tienes un alma gemela» → un globo en «mapa de calor» que gira por el mundo → «Tu alma gemela está
     cerca de…» con el lugar y cuatro datos. Es un recurso narrativo: place + lat/lon en grados (el globo aterriza ahí).
     En `value` se puede usar {since} (mes y año en que empezó la relación, de time.since). */
  soul: {
    introTitle: "No entres en pánico, pero tienes un alma gemela",
    introSub: "En términos musicales.",
    lead: "Tu alma gemela está cerca de",
    place: "Morelos, Estado de México",
    lat: 19.7856, lon: -99.6679,      // municipio de Morelos (cabecera San Bartolo Morelos), Estado de México
    facts: [
      { label: "Compatibilidad",    value: "100 %" },
      { label: "Canción favorita",  value: "Bailar" },
      { label: "Suele escuchar",    value: "A todo volumen" },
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
      { id: "cita", title: "Un brindis contigo", tag: "Sencillo inédito · sin fecha",
        cover: "assets/img/plan-1.jpg",
        invite: "Próximamente: un brindis contigo",
        detail: "Una tarde sin prisa, una buena copa de vino y celulares lejos. Tú eliges el lugar; yo, el brindis.",
        short: "Un brindis contigo" },
      { id: "escapada", title: "Escapada a la playa", tag: "Álbum de verano · próximamente",
        cover: "assets/img/plan-2.jpg",
        invite: "Próximamente: una escapada a la playa",
        detail: "Una maleta, un fin de semana y cero itinerario. Solo sol, mar, canciones y quedarnos donde nos guste.",
        short: "Una escapada a la playa" },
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
      track: "bailar",
      title: "Pista oculta",
      video: "assets/video/mensaje-final.mp4",  // video que se ve al desbloquearla (mudo y en bucle; con sonido propio: videoSound: true)
      videoSound: false,
      poster: "assets/video/mensaje-final.jpg",
      letter: "Odalys:\n\nSi la vida es una canción, quiero bailarla toda contigo.\n\nGracias por cada risa, por cada viaje, por cada foto en la que sales sonriendo y por hacer de cualquier lugar mi lugar favorito. Desde el 16 de noviembre de 2022 mi playlist suena mejor, y te prometo que la próxima temporada de nuestro Wrapped será todavía mejor.\n\nTe amo. Dale play a lo que viene.\n\n— Dieter",
    },
  },
};
