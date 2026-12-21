/* =====================================================================
   NUESTRO WRAPPED · CONFIGURACIÓN ÚNICA  (Rotf Studio)
   ---------------------------------------------------------------------
   Todo el contenido del regalo vive en este archivo. Para un cliente
   nuevo solo hay que editar aquí (y reemplazar archivos en /assets).
   - Nombres y las fechas de `time` (aquí: los días juntos desde el 22 de enero de 2026, hasta el primer aniversario)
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
  to: "Frani",               // quién recibe el regalo
  from: "Lu",                 // quién lo envía
  year: "2026",
  dateText: "auto",           // fecha en la tira del fotomatón ("auto" = hoy, o escribe p. ej. "14 · 02 · 2026")
  shareUrl: "",               // opcional: enlace a compartir (vacío = la URL actual)

  /* ---------- DEMO PARA CLIENTES ----------
     enabled:true muestra la etiqueta "Demo" y un enlace "Crea el tuyo" al final. Ponlo en false en el regalo real. */
  demo: { enabled: false, label: "Demo · Rotf Studio", ctaText: "Crea el tuyo con Rotf Studio", ctaUrl: "" },

  /* ---------- 2. CANCIONES (las 10 del cliente; «INAROW62.» de Álvaro Díaz es la especial: es la canción #1 del quiz y la pista oculta) ----------
     file: ruta en assets/audio · cover: portada (opcional; si falta, la canción funciona igual y el quiz y la tarjeta usan fotos de la pareja). Las 10 tienen su carátula oficial (iTunes, 600×600) · volume: 0 a 1
     startAt: segundo en que entra la canción (y al que vuelve al repetirse). Aquí es el CLÍMAX de cada una: el coro final tras el
              último quiebre. Está ~1 s antes del golpe para que el fundido de entrada no se coma el primer acorde.
              Se detectó analizando la energía y la repetición de cada audio. Para cambiarlo, pon otro segundo (mm:ss → mm*60+ss).
     endAt (opcional): segundo en que la canción vuelve a startAt (con fundido cruzado, sin hueco); se puso justo después del último golpe fuerte.
     Todas las canciones están igualadas a –12 LUFS en su clímax (misma sonoridad entre una y otra; en iPhone el volumen no se puede
     ajustar desde la página, así que se igualó en los archivos). Por eso `volume` es 0.9 en todas. */
  tracks: {
    super:     { file: "assets/audio/super-ultra-mega.mp3",  cover: "assets/img/cover-super.jpg",     title: "SÚPER ULTRA MEGA",  artist: "Picus",                 startAt: 61.6,  endAt: 119.5, volume: 0.9 },  // 1:02 · coro (el coro final dura solo 16 s; este suena casi un minuto sin bajar)
    gone:      { file: "assets/audio/gone-gone-gone.mp3",    cover: "assets/img/cover-gone.jpg",      title: "Gone, Gone, Gone",  artist: "Phillip Phillips",      startAt: 148.0, endAt: 196.0, volume: 0.9 },  // 2:28 · último coro, con todo
    mantecado: { file: "assets/audio/mantecado-de-coco.mp3", cover: "assets/img/cover-mantecado.jpg", title: "Mantecado De Coco", artist: "Álvaro Díaz",           startAt: 172.6, endAt: 203.0, volume: 0.9 },  // 2:54 · golpe tras el quiebre (versión del video oficial)
    inarow:    { file: "assets/audio/inarow62.mp3",          cover: "assets/img/cover-inarow.jpg",    title: "INAROW62.",         artist: "Álvaro Díaz",           startAt: 146.5, endAt: 183.0, volume: 0.9 },  // 2:27 · CANCIÓN ESPECIAL: entra de nuevo toda la base tras el quiebre
    esporti:   { file: "assets/audio/es-por-ti.mp3",         cover: "assets/img/cover-esporti.jpg",   title: "Es Por Ti",         artist: "Juanes",                startAt: 162.4, endAt: 220.5, volume: 0.9 },  // 2:43 · coro final (versión del video oficial)
    ogblack:   { file: "assets/audio/og-black.mp3",          cover: "assets/img/cover-ogblack.jpg",   title: "OG Black",          artist: "Álvaro Díaz & Randy",   startAt: 161.0, endAt: 182.5, volume: 0.9 },  // 2:42 · último coro
    uno:       { file: "assets/audio/uno.mp3",               cover: "assets/img/cover-uno.jpg",       title: "Uno",               artist: "Benny",                 startAt: 141.3, endAt: 184.0, volume: 0.9 },  // 2:22 · coro final
    ese:       { file: "assets/audio/ese-no-se-que.mp3",     cover: "assets/img/cover-ese.jpg",       title: "Ese No Sé Qué",     artist: "Caztro",                startAt: 174.0, endAt: 206.5, volume: 0.9 },  // 2:55 · vuelve todo tras el silencio
    juno:      { file: "assets/audio/juno.mp3",              cover: "assets/img/cover-juno.jpg",      title: "Juno",              artist: "Sabrina Carpenter",     startAt: 159.0, endAt: 214.0, volume: 0.9 },  // 2:40 · coro final
    paper:     { file: "assets/audio/paper-rings.mp3",       cover: "assets/img/cover-paper.jpg",     title: "Paper Rings",       artist: "Taylor Swift",          startAt: 158.6, endAt: 197.0, volume: 0.9 },  // 2:40 · último coro tras el puente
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
     Tiempo y Cifras comparten «Gone, Gone, Gone», Final y Resumen comparten «Paper Rings» (la música sigue sin reiniciarse)
     y «INAROW62.» suena al revelar el quiz y en la pista oculta. Las demás suenan una sola vez. */
  sections: [
    { id: "portada",   name: "Portada",     track: "super", video: "assets/video/portada.mp4",   poster: "assets/video/portada.jpg" },
    { id: "tiempo",    name: "Tiempo",      track: "gone",       video: "assets/video/tiempo.mp4",    poster: "assets/video/tiempo.jpg" },
    { id: "cifras",    name: "Cifras",      track: "gone", video: "assets/video/tiempo.mp4",    poster: "assets/video/tiempo.jpg" },
    { id: "genero",    name: "Género",      track: "mantecado",    video: "assets/video/genero.mp4",    poster: "assets/video/genero.jpg" },
    { id: "quiz",      name: "Adivina",     track: "inarow",  video: "assets/video/quiz.mp4",      poster: "assets/video/quiz.jpg",
      trackOn: "reveal" /* la canción elegida entra al revelar la respuesta; antes sigue la anterior, más bajita */, bed: 0.4 },
    { id: "momentos",  name: "Momentos",    track: "esporti",   video: "assets/video/momentos.mp4",  poster: "assets/video/momentos.jpg" },   // incluye la pila de fotos que se deslizan (`albums`)
    { id: "fotomaton", name: "Fotomatón",   track: "ogblack", video: "assets/video/fotomaton.mp4", poster: "assets/video/fotomaton.jpg" },
    { id: "persona",   name: "Tu persona",  track: "uno",   video: "assets/video/persona.mp4",   poster: "assets/video/persona.jpg", duckOnVoice: 0.12 },
    { id: "alma",      name: "Alma gemela", track: "ese",  video: "",                           poster: "" },
    { id: "futuro",    name: "Futuro",      track: "juno", video: "assets/video/futuro.mp4",    poster: "assets/video/futuro.jpg" },
    { id: "final",     name: "Final",       track: "paper", video: "assets/video/final.mp4",     poster: "assets/video/final.jpg" },
    { id: "resumen",   name: "Resumen",     track: "paper", video: "assets/video/final.mp4",     poster: "assets/video/final.jpg" },
  ],

  /* ---------- 4. PORTADA ---------- */
  cover: {
    gateTitle: "Un regalo de aniversario\nhecho a tu medida",
    gateButton: "Comenzar experiencia",
    gateHint: "Con sonido 🔊 · desliza hacia abajo para avanzar",
    prepText: "Prepárate",
    kicker: "Pensaste que ya habías visto tu Wrapped…",
    title: "pero faltaba el más importante",
    button: "Descubrir nuestro año",
  },

  /* ---------- 5. NUESTRO TIEMPO (estadísticas narrativas) ----------
     Este regalo celebra el PRIMER ANIVERSARIO (22 de enero). Por eso:
     · since: el día en que empezó todo (22 de enero de 2026) → «Desde ese día llevamos N días juntos» (cuenta hasta hoy)
     · until: los días dejan de contar el 22 de enero de 2027 (el aniversario: 365 días; así no siguen creciendo después)
     · date: la fecha que se ve en la primera pantalla (22 de enero de 2026); showTime:false → bajo la fecha va el año
     Cada item usa `perDay` (cifra diaria × días) o un `value` fijo. */
  time: {
    since: "2026-01-22T00:00:00",
    until: "2027-01-22T00:00:00",
    date:  "2026-01-22T00:00:00",
    showTime: false,
    where: "y desde ese día todo suena mejor",
    photo: "assets/img/genero-1.jpg",
    startKicker: "Nuestra historia empezó un",
    daysKicker: "Desde ese día llevamos",
    daysUnit: "días juntos",
    daysNote: "Son {weeks} semanas y {rest} días… y el 22 de enero cumplimos nuestro primer año.",
    items: [
      { lead: "Buen trabajo",    label: "mensajes que nos escribimos",   perDay: 52,   note: "y aún nos faltan cosas por decir" },
      { lead: "Wow wow wow",     label: "risas compartidas",             perDay: 6.4,  note: "las que nos dan sin razón valen doble" },
      { lead: "Casi sin parar",  label: "canciones de Álvaro Díaz",      perDay: 3.2,  note: "cantadas a todo pulmón, aunque nos sepamos la mitad" },
      { lead: "Ah, y también",   label: "selfies demasiado cerca",       perDay: 0.8,  note: "y en todas salimos con cara de felicidad" },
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
      { title: "Salidas de noche",            tag: "Planes que no terminan temprano",
        photo: "assets/img/genero-1.jpg",
        memory: "Luces, música y tú a mi lado. Da igual a dónde vayamos: si es contigo, la noche siempre se queda corta." },
      { title: "Kiss Cam",                    tag: "Subgénero: besos en público",
        photo: "assets/img/genero-2.jpg",
        memory: "Nos encontró la cámara y no hizo falta pensarlo. Ese beso enmarcado en un corazón dice más que cualquier canción." },
      { title: "Selfies demasiado cerca",     tag: "No cabemos, pero no importa",
        photo: "assets/img/genero-3.jpg",
        memory: "Caras chistosas, la cámara pegadísima y nosotros sin poder dejar de reír. Mis fotos favoritas son las más tontas contigo." },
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
    answer: 1,                       // índice (empezando en 0) de la opción correcta
    answerTrack: "inarow",           // canción que suena al revelar (clave de `tracks`)
    options: [                       // cover (opcional): portada de la canción; sin portada el quiz usa fotos de la pareja
      { title: "Paper Rings", artist: "Taylor Swift", cover: "assets/img/cover-paper.jpg",
        reaction: "Casi… contigo hasta con anillos de papel. Pero hay una que nos queda todavía mejor." },
      { title: "INAROW62.",   artist: "Álvaro Díaz", cover: "assets/img/cover-inarow.jpg",
        reaction: "¡La conoces mejor que nadie! 🥹" },
      { title: "Es Por Ti",   artist: "Juanes", cover: "assets/img/cover-esporti.jpg",
        reaction: "Todo es por ti, eso sí 😏 Pero no, no es esta." },
    ],
    revealKicker: "La canción que elegí para nosotros",
    revealText: "Porque hay canciones que se vuelven nuestras sin pedir permiso. Cada vez que suena, vuelvo a todo lo que vivimos este año… y me dan ganas de repetirlo contigo.",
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
      { rank: 1, title: "Un cumpleaños inolvidable",  sub: "Reproducido 142 veces en mi cabeza",
        media: "assets/img/momento-1.jpg", video: "assets/video/momento-1.mp4", poster: "assets/video/momento-1.jpg", anim: "flip",
        story: "Papel picado, pastel, flores y un abrazo que no queríamos soltar. De todas las fiestas, esa es la que más repito." },
      { rank: 2, title: "Una noche de fiesta",        sub: "Reproducido 97 veces",
        media: "assets/img/momento-2.jpg", video: "assets/video/momento-2.mp4", poster: "assets/video/momento-2.jpg", anim: "vinyl",
        story: "Luces moradas, música de fondo y un beso en medio de todos. Cualquier fiesta es mejor cuando la paso contigo." },
      { rank: 3, title: "El día de la graduación",    sub: "Reproducido 63 veces",
        media: "assets/img/momento-3.jpg", video: "assets/video/momento-3.mp4", poster: "assets/video/momento-3.jpg", anim: "drop",
        story: "Toga, birrete y el abrazo más orgulloso. Me encanta celebrar tus logros… y los que nos faltan por celebrar juntos." },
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
      { rank: 5, title: "Noche de salida",           sub: "Toluca",                 note: "La miramos en *83* días diferentes.",
        photo: "assets/img/genero-1.jpg",     pos: "50% 45%" },
      { rank: 4, title: "Un abrazo de graduación",   sub: "Un día para presumir",   note: "Cada vez que la vemos, volvemos a sonreír igual.",
        photo: "assets/img/momento-3.jpg",    pos: "50% 40%" },
      { rank: 3, title: "Kiss Cam",                  sub: "Nos encontró la cámara", note: "Nos quedamos mirándola *toda una tarde*.",
        photo: "assets/img/genero-2.jpg",     pos: "50% 45%" },
      { rank: 2, title: "Luces moradas",             sub: "Una noche de fiesta",    note: "La abrimos en las primeras horas después de tomarla.",
        photo: "assets/img/momento-2.jpg",    pos: "50% 30%" },
      { rank: 1, title: "El abrazo del cumpleaños",  sub: "Nuestra foto favorita",  note: "La miramos durante *1,225* minutos.",
        photo: "assets/img/final-1.jpg",      pos: "50% 35%" },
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
    phrase: "Un año contigo y todo lo que falta",
    names: "",                       // vacío = "Frani & Lu" (to & from)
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
    voice: "",   // ← nota de voz opcional, p. ej. "assets/voice/nota-de-voz.mp3" (y voiceNote: true)
    fallbackSeconds: 9,                      // si no hay archivo, la animación dura esto
    dedicationTitle: "Para ti, mi persona más escuchada",
    dedication: "Frani, podría escuchar tu voz todos los días y aun así querría una vez más. Gracias por este primer año: por ser mi sonido favorito, mi calma y mi mejor compañía.",
    signature: "— Lu",
  },

  /* ---------- 10b. ALMA GEMELA (globo que gira hasta un lugar) ----------
     «No entres en pánico, pero tienes un alma gemela» → un globo en «mapa de calor» que gira por el mundo → «Tu alma gemela está
     cerca de…» con el lugar y cuatro datos. Es un recurso narrativo: place + lat/lon en grados (el globo aterriza ahí). */
  soul: {
    introTitle: "No entres en pánico, pero tienes un alma gemela",
    introSub: "En términos musicales.",
    lead: "Tu alma gemela está cerca de",
    place: "Metepec, Estado de México",
    lat: 19.2511, lon: -99.6047,      // Metepec, Edomex (cabecera municipal, junto a Toluca)
    facts: [
      { label: "Compatibilidad",       value: "100 %" },
      { label: "Canción favorita",     value: "INAROW62." },
      { label: "Suele escuchar",       value: "Álvaro Díaz" },
      { label: "Fecha favorita",       value: "22 de enero" },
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
      { id: "aniversario", title: "Nuestro primer aniversario", tag: "Estreno especial · 22 de enero",
        cover: "assets/img/plan-1.jpg",
        invite: "Próximamente: nuestro primer aniversario",
        detail: "Un día solo para los dos, para celebrar el primer año y empezar el segundo. Tú eliges el plan; yo pongo los abrazos.",
        short: "Nuestro primer aniversario" },
      { id: "concierto", title: "Un concierto juntos", tag: "Sencillo inédito · sin fecha",
        cover: "assets/img/plan-2.jpg",
        invite: "Próximamente: un concierto juntos",
        detail: "Gritar nuestras canciones en vivo, perder la voz y regresar a casa todavía cantando. Ya sabes cuál vamos a pedir.",
        short: "Un concierto juntos" },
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
    closing: "Gracias por nuestro primer año juntos.",
    cardsHint: "Desliza para descubrir más…",
    endTitle: "Todavía falta una pista",
    endText: "Hay una canción oculta que solo escucha quien llegó hasta el final.",
    photos: ["assets/img/final-1.jpg", "assets/img/final-2.jpg"],
    downloadLabel: "Descargar portada",
    shareLabel: "Compartir",
    restartLabel: "Volver a empezar",
    hiddenButton: "¿Una canción más?",
    hidden: {
      track: "inarow",
      title: "Pista oculta",
      video: "assets/video/mensaje-final.mp4",  // video que se ve al desbloquearla (mudo y en bucle; con sonido propio: videoSound: true)
      videoSound: false,
      poster: "assets/video/mensaje-final.jpg",
      letter: "Frani:\n\nHace un año empezó la mejor canción que me ha tocado escuchar, y todavía no me la sé completa.\n\nGracias por las salidas de noche, por los besos en la kiss cam, por las selfies demasiado cerca, por los abrazos de cumpleaños y por todos los días normales que contigo se vuelven especiales.\n\nEste es nuestro primer aniversario, y te prometo que la próxima temporada de nuestro Wrapped será todavía mejor.\n\nTe amo. Feliz primer aniversario.\n\n— Lu",
    },
  },
};
