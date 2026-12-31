/* =====================================================================
   NUESTRO WRAPPED · CONFIGURACIÓN ÚNICA  (Rotf Studio)
   ---------------------------------------------------------------------
   Todo el contenido del regalo vive en este archivo. Para un cliente
   nuevo solo hay que editar aquí (y reemplazar archivos en /assets).
   - Nombres y las fechas de `time` (aquí: empezaron el 15 de diciembre de 2007)
   - `tracks`: catálogo de canciones (archivo, portada, título, artista, desde qué segundo suena)
   - `sections[].track`: QUÉ canción suena en cada sección (cámbiala aquí). Nunca hay silencio: si una canción falla, sigue la anterior.
   - `moments.items[n].video` y `final.hidden.video`: videos de los recuerdos y del mensaje final. `videoBackground` + `sections[].video`: video de fondo por sección (opcional)
   - `albums`: fotos que se deslizan como álbumes (de la #5 a la #1; son la primera pantalla de «Nuestros momentos en repetición») · `soul`: «alma gemela», un globo que gira hasta una ciudad (lat/lon)
   - Textos de cada pantalla, fotos, nota de voz, quiz, planes y carta final
   Si un archivo no existe, la experiencia sigue sin errores.
   Las cifras y rankings son recursos narrativos personalizados, no estadísticas reales de Spotify.
   ===================================================================== */
window.WRAPPED = {

  /* ---------- 1. DATOS GENERALES ---------- */
  brand: "Rotf Studio",
  to: "Paulina",              // quién recibe el regalo
  from: "Danthe",                // quién lo envía
  year: "2026",
  dateText: "auto",           // fecha en la tira del fotomatón ("auto" = hoy, o escribe p. ej. "14 · 02 · 2026")
  shareUrl: "",               // opcional: enlace a compartir (vacío = la URL actual)

  /* ---------- DEMO PARA CLIENTES ----------
     enabled:true muestra la etiqueta "Demo" y un enlace "Crea el tuyo" al final. Ponlo en false en el regalo real. */
  demo: { enabled: false, label: "Demo · Rotf Studio", ctaText: "Crea el tuyo con Rotf Studio", ctaUrl: "" },

  /* ---------- 2. CANCIONES (las 11 del cliente; «Rasga Mi Piel» de Pastilla es la especial: canción #1 del quiz y pista oculta) ----------
     file: ruta en assets/audio · cover: portada (opcional; si falta, la canción funciona igual y el quiz y la tarjeta usan las fotos). Carátulas oficiales de iTunes, 600×600 · volume: 0 a 1
     startAt: segundo en que entra la canción (y al que vuelve al repetirse). Aquí es el CLÍMAX de cada una: el coro final tras el
              último quiebre. Está ~1 s antes del golpe para que el fundido de entrada no se coma el primer acorde.
              Se detectó analizando la energía y la repetición de cada audio. Para cambiarlo, pon otro segundo (mm:ss → mm*60+ss).
     endAt (opcional): segundo en que la canción vuelve a startAt (con fundido cruzado, sin hueco); se puso justo después del último golpe fuerte.
     Todas las canciones están igualadas a –12 LUFS en su clímax (misma sonoridad entre una y otra; en iPhone el volumen no se puede
     ajustar desde la página, así que se igualó en los archivos). Por eso `volume` es 0.9 en todas. */
  tracks: {
    flotando: { file: "assets/audio/flotando-abajo.mp3", cover: "assets/img/cover-flotando.jpg", title: "Flotando Abajo", artist: "Pastilla", startAt: 156.8, endAt: 186, volume: 0.9 },  // 2:36 · tramo final, el más fuerte
    cosas: { file: "assets/audio/como-eran-las-cosas.mp3", cover: "assets/img/cover-cosas.jpg", title: "Cómo Eran las Cosas", artist: "Babasónicos", startAt: 172.7, endAt: 213.6, volume: 0.9 },  // 2:52 · coro final tras el quiebre
    fuentes: { file: "assets/audio/fuentes-de-ortiz.mp3", cover: "assets/img/cover-fuentes.jpg", title: "Fuentes de Ortiz", artist: "Ed Maverick", startAt: 142.8, endAt: 195, volume: 0.9 },  // 2:22 · el punto más intenso
    luces: { file: "assets/audio/las-luces-de-esta-ciudad.mp3", cover: "assets/img/cover-luces.jpg", title: "Las Luces de Esta Ciudad", artist: "División Minúscula", startAt: 214.2, endAt: 257, volume: 0.9 },  // 3:34 · vuelve todo tras la pausa
    rasga: { file: "assets/audio/rasga-mi-piel.mp3", cover: "assets/img/cover-rasga.jpg", title: "Rasga Mi Piel", artist: "Pastilla", startAt: 148.5, endAt: 247, volume: 0.9 },  // 2:28 · CANCIÓN ESPECIAL: último coro y cierre
    colapso: { file: "assets/audio/colapso.mp3", cover: "assets/img/cover-colapso.jpg", title: "Colapso", artist: "Kevin Kaarl", startAt: 158, endAt: 202.5, volume: 0.9 },  // 2:38 · entra tras el silencio
    tunel: { file: "assets/audio/tunel-de-escape.mp3", cover: "assets/img/cover-tunel.jpg", title: "Túnel de Escape", artist: "Caloncho", startAt: 98.9, endAt: 139.8, volume: 0.9 },  // 1:38 · coro
    soledad: { file: "assets/audio/mi-soledad-y-yo.mp3", cover: "assets/img/cover-soledad.jpg", title: "Mi Soledad y Yo", artist: "Alejandro Sanz", startAt: 208.6, endAt: 279, volume: 0.9 },  // 3:28 · coro final
    busque: { file: "assets/audio/siempre-te-busque.mp3", cover: "assets/img/cover-busque.jpg", title: "Siempre Te Busqué", artist: "Monocordio", startAt: 174.2, endAt: 251, volume: 0.9 },  // 2:54 · tramo final con todo
    viernes: { file: "assets/audio/viernes.mp3", cover: "assets/img/cover-viernes.jpg", title: "Viernes", artist: "DLD", startAt: 181.2, endAt: 219.6, volume: 0.9 },  // 3:01 · coro final
    suenos: { file: "assets/audio/nuestros-suenos.mp3", cover: "assets/img/cover-suenos.jpg", title: "Nuestros Sueños", artist: "Gondwana", startAt: 154.8, endAt: 217, volume: 0.9 },  // 2:34 · coro tras el quiebre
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
     Mantén el orden y los `id` de las secciones (las pantallas de js/app.js los usan). Hay 12 secciones + la pista oculta y 11 canciones:
     Final y Resumen comparten «Nuestros Sueños»; «Rasga Mi Piel» suena al revelar el quiz y en la pista oculta. */
  sections: [
    { id: "portada",   name: "Portada",     track: "flotando", video: "assets/video/portada.mp4",   poster: "assets/video/portada.jpg" },
    { id: "tiempo",    name: "Tiempo",      track: "cosas", video: "assets/video/tiempo.mp4",    poster: "assets/video/tiempo.jpg" },
    { id: "cifras",    name: "Cifras",      track: "fuentes", video: "assets/video/tiempo.mp4",    poster: "assets/video/tiempo.jpg" },
    { id: "genero",    name: "Género",      track: "luces", video: "assets/video/genero.mp4",    poster: "assets/video/genero.jpg" },
    { id: "quiz",      name: "Adivina",     track: "rasga", video: "assets/video/quiz.mp4",      poster: "assets/video/quiz.jpg",
      trackOn: "reveal" /* la canción elegida entra al revelar la respuesta; antes sigue la anterior, más bajita */, bed: 0.4 },
    { id: "momentos",  name: "Momentos",    track: "colapso", video: "assets/video/momentos.mp4",  poster: "assets/video/momentos.jpg" },   // incluye la pila de fotos que se deslizan (`albums`)
    { id: "fotomaton", name: "Fotomatón",   track: "tunel", video: "assets/video/fotomaton.mp4", poster: "assets/video/fotomaton.jpg" },
    { id: "persona",   name: "Tu persona",  track: "soledad", video: "assets/video/persona.mp4",   poster: "assets/video/persona.jpg", duckOnVoice: 0.12 },
    { id: "alma",      name: "Alma gemela", track: "busque", video: "",                           poster: "" },
    { id: "futuro",    name: "Futuro",      track: "viernes", video: "assets/video/futuro.mp4",    poster: "assets/video/futuro.jpg" },
    { id: "final",     name: "Final",       track: "suenos", video: "assets/video/final.mp4",     poster: "assets/video/final.jpg" },
    { id: "resumen",   name: "Resumen",     track: "suenos", video: "assets/video/final.mp4",     poster: "assets/video/final.jpg" },
  ],

  /* ---------- 4. PORTADA ---------- */
  cover: {
    gateTitle: "Un regalo para ti,\nPaulina",
    gateFrom: "De Danthe, con todo mi amor",
    gateButton: "Comenzar experiencia",
    gateHint: "Con sonido 🔊 · desliza hacia abajo para avanzar",
    prepText: "Prepárate",
    kicker: "Pensaste que ya habías visto tu Wrapped…",
    title: "pero faltaba el de nosotros",
    button: "Descubrir nuestro Wrapped",
  },

  /* ---------- 5. NUESTRO TIEMPO (estadísticas narrativas) ----------
     since: el 15 de diciembre de 2026 cumplieron 19 años (dato del cliente), así que empezaron el 15 de diciembre de 2007. El contador crece solo.
     Cada item usa `perDay` (cifra diaria × días) o un `value` fijo. */
  time: {
    since: "2007-12-15T00:00:00",
    showTime: false,
    where: "y 19 años después sigue sonando",
    photo: "assets/img/final-1.jpg",
    startKicker: "Nuestra historia empezó el",
    daysKicker: "Desde entonces llevamos",
    daysUnit: "días juntos",
    daysNote: "Son 19 años, o {weeks} semanas, de abrazos y buenas canciones. Y el disco sigue girando.",
    items: [
      { lead: "Buen trabajo",    label: "mensajes que nos escribimos",   perDay: 42,  note: "y ninguno me ha parecido de más" },
      { lead: "Wow wow wow",     label: "sonrisas que me regalaste",     perDay: 11,   note: "me las guardé todas" },
      { lead: "Casi sin parar",  label: "abrazos en repetición",         perDay: 3.4,  note: "y siempre pido una más" },
      { lead: "Ah, y también",   label: "canciones cantadas a todo pulmón", perDay: 2,  note: "afinadas, lo que se dice afinadas, unas tres" },
    ],
  },

  /* ---------- 6. EL GÉNERO QUE DEFINIÓ NUESTRO AÑO ---------- */
  genre: {
    introKicker: "Tu año sonó a…",
    introTitle: "El género que definió nuestra historia",
    introPhoto: "assets/img/persona.jpg",
    heading: "Nuestros top géneros",
    hint: "Toca cada uno para abrir el recuerdo",
    items: [
      { title: "Rock en playera negra",       tag: "Subgénero: abrazo en la escalera",
        photo: "assets/img/genero-1.jpg",
        memory: "Una playera de rock, una escalera bonita y tú abrazándome. No necesito más para un buen día." },
      { title: "Café para dos",               tag: "Acústico de media tarde",
        photo: "assets/img/genero-2.jpg",
        memory: "Dos cafés, tu cabeza junto a la mía y ninguna prisa. Contigo hasta la pausa tiene buen ritmo." },
      { title: "Noche con actitud",           tag: "Indie de ciudad",
        photo: "assets/img/genero-3.jpg",
        memory: "De negro, de piel y con cara de portada de disco. Si tuviéramos una banda, esta sería la foto." },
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
    answerTrack: "rasga",            // canción que suena al revelar (clave de `tracks`)
    options: [                       // cover (opcional): portada de la canción; sin portada el quiz usa las fotos
      { title: "Siempre Te Busqué", artist: "Monocordio", cover: "assets/img/cover-busque.jpg",
        reaction: "Casi… y qué bueno que te encontré. Pero hay otra que es todavía más nuestra." },
      { title: "Rasga Mi Piel", artist: "Pastilla", cover: "assets/img/cover-rasga.jpg",
        reaction: "¡Esa mera! Sabía que la ibas a reconocer ❤️" },
      { title: "Viernes", artist: "DLD", cover: "assets/img/cover-viernes.jpg",
        reaction: "Contigo todos los días saben a viernes. Pero no, no es esta 😉" },
    ],
    revealKicker: "La canción que elegí para nosotros",
    revealText: "Porque cada vez que suena pienso en ti, y me dan ganas de subirle todo el volumen.",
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
      { rank: 1, title: "La fuente y los vitrales",  sub: "Reproducido 142 veces en mi cabeza",
        media: "assets/img/momento-1.jpg", video: "assets/video/momento-1.mp4", poster: "assets/video/momento-1.jpg", anim: "flip",
        story: "Un techo lleno de colores, una fuente y tú a mi lado, con más colores que todos los vitrales juntos." },
      { rank: 2, title: "Nuestra noche elegante",    sub: "Reproducido 97 veces",
        media: "assets/img/momento-2.jpg", video: "assets/video/momento-2.mp4", poster: "assets/video/momento-2.jpg", anim: "vinyl",
        story: "Lucecitas, traje y ese vestido morado. Esa noche había mucho que ver y yo solo te veía a ti." },
      { rank: 3, title: "¡Esa noche!",               sub: "Reproducido 63 veces",
        media: "assets/img/momento-3.jpg", video: "assets/video/momento-3.mp4", poster: "assets/video/momento-3.jpg", anim: "drop",
        story: "Tú con pose de estrella de rock y yo señalando a la cámara. Así suena una buena noche contigo." },
    ],
  },

  /* ---------- 8b. NUESTROS ÁLBUMES (fotos que se deslizan) ----------
     Una pila de «álbumes» cuadrados: la portada con el año y, al deslizar hacia los lados, cada foto (de la #5 a la #1) con su título,
     lugar y una frase. Las fotos se recortan solas en cuadrado; `pos` (opcional) mueve el recorte, p. ej. "50% 20%" para ver más arriba.
     La pila avanza sola al entrar (se detiene en cuanto la persona la toca) y se puede arrastrar con el dedo o el ratón.
     Es la PRIMERA pantalla de «Nuestros momentos en repetición» (sección `momentos`, con su canción).
     En las frases, lo que va entre *asteriscos* se resalta. {rank} se rellena solo. */
  albums: {
    title: "Guardé *muchas fotos* tuyas y nuestras.",
    text: "Explora la colección para encontrar tu foto número uno.",
    hint: "Desliza para explorar",
    rankLabel: "Tu foto #{rank}",
    topLabel: "Tu foto número uno",
    shareLabel: "Compartir esta historia",
    shareText: "Nuestra foto número uno es «{title}»",   // texto al compartir ({title} = título de la foto #1)
    items: [       // del puesto 5 al 1 (la última es la número uno)
      { rank: 5, title: "Fiesta en morado",          sub: "Globos y suéter calientito", note: "La miré en *38* días diferentes.",
        photo: "assets/img/quiz-intro.jpg",   pos: "50% 15%" },
      { rank: 4, title: "Entre flores",              sub: "Con camisa de cuadros",  note: "Había cientos de flores y yo *solo* te vi a ti.",
        photo: "assets/img/final-2.jpg",      pos: "50% 55%" },
      { rank: 3, title: "Cabeza con cabeza",         sub: "Un día cualquiera",      note: "De esos que se vuelven *favoritos*.",
        photo: "assets/img/fotomaton-2.jpg",  pos: "45% 50%" },
      { rank: 2, title: "La noche de las lucecitas", sub: "De gala",                note: "La abrí en las primeras horas después de tomarla.",
        photo: "assets/img/momento-2.jpg",    pos: "50% 40%" },
      { rank: 1, title: "Los de entonces",           sub: "Y los de siempre",       note: "La miré durante *225* minutos.",
        photo: "assets/img/final-1.jpg",      pos: "50% 15%" },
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
    phrase: "Contigo, siempre en repetición",
    names: "",                       // vacío = "Paulina & Danthe" (to & from)
    stripColors: { top: "#ff4f9a", bottom: "#7b4dff", paper: "#fff7ee", ink: "#1a1030" },
  },

  /* ---------- 10. TU PERSONA MÁS ESCUCHADA (nota de voz) ---------- */
  person: {
    kicker: "Este año hubo alguien a quien no dejé de escuchar…",
    voiceNote: false,        // false = sin nota de voz: la tarjeta no tiene botón de reproducir y al tocarla muestra la dedicatoria
    packTitle: "Tu\npersona\nprincipal",       // texto grande del paquete de tarjetas
    packSub: "Paquete de tarjetas coleccionables",
    packHint: "Toca para abrir *crujidos*",
    card: {                                        // la tarjeta coleccionable (nombre vacío = el de `to`)
      name: "",
      top: "Persona más escuchada",
      statL: { label: "% de mi atención", value: "100%" },
      statR: { label: "Sonrisas reproducidas", value: "1,000,000" },
      number: "N.º 1",
    },
    playLabel: "Reproducir nota de voz",
    photo: "assets/img/persona.jpg",
    voice: "",   // ← nota de voz opcional, p. ej. "assets/voice/nota-de-voz.mp3" (y voiceNote: true)
    fallbackSeconds: 9,                      // si no hay archivo, la animación dura esto
    dedicationTitle: "Para ti, Paulina",
    dedication: "Paulina, de todas las voces que escucho en el día, la tuya es la que siempre quiero volver a oír. Gracias por ponerle música a mi vida.",
    signature: "— Danthe",
  },

  /* ---------- 10b. ALMA GEMELA (globo que gira hasta un lugar) ----------
     Un globo en «mapa de calor» gira por el mundo → «Tu alma gemela está muy cerca, en el…» con el lugar y cuatro datos. Es un recurso narrativo: place + lat/lon en grados (el globo aterriza ahí). */
  soul: {
    introTitle: "No entres en pánico, pero tienes un alma gemela",
    introSub: "En términos musicales.",
    lead: "Tu alma gemela está en la",
    place: "Ciudad de México",
    lat: 19.4326, lon: -99.1332,      // Ciudad de México
    facts: [
      { label: "Compatibilidad",       value: "100 %" },
      { label: "Canción favorita",     value: "Rasga Mi Piel" },
      { label: "Suele escuchar",       value: "Pastilla" },
      { label: "Llegó a tu vida",      value: "{since}" },
    ],
    shareLabel: "Compartir esta historia",
    shareText: "Mi alma gemela está en el {place}",
  },

  /* ---------- 11. LO QUE TODAVÍA NO HEMOS ESCUCHADO ---------- */
  future: {
    introKicker: "Próximos lanzamientos",
    introTitle: "Lo que todavía no hemos escuchado",
    introPhoto: "assets/img/plan-1.jpg",
    heading: "Estrenos inéditos",
    hint: "Elige el que quieres escuchar primero",
    plans: [
      { id: "concierto", title: "Un concierto juntos", tag: "Gira 2027 · dos boletos",
        cover: "assets/img/plan-2.jpg",
        invite: "Próximamente: un concierto juntos",
        detail: "Tú eliges la banda y yo aparto los lugares. Playera negra obligatoria; cantar a gritos, también.",
        short: "Un concierto juntos" },
      { id: "flores", title: "Una escapada entre flores", tag: "Sencillo inédito · cuando quieras",
        cover: "assets/img/plan-1.jpg",
        invite: "Próximamente: una escapada entre flores",
        detail: "Un fin de semana sin prisa, camisas de cuadros y otra foto para la colección. Tú pones la sonrisa.",
        short: "Una escapada entre flores" },
    ],
  },

  /* ---------- 12. FINAL + PISTA OCULTA ---------- */
  final: {
    warpText: "Ah, y una última cosa",
    yearText: "Nuestro Wrapped",
    ufTitle: "Uf, qué año",
    ufText: "Ahora disfruta de tu momento de gloria.",
    kicker: "Nuestra historia en música",
    title: "Nuestro Wrapped",
    summary: [                        // {days} {genre} {song} {plan} se rellenan solos
      "Días juntos: {days}",
      "Tu género del año: {genre}",
      "Nuestra canción #1: {song}",
      "Próximo estreno: {plan}",
    ],
    closing: "Contigo, siempre en repetición.",
    cardsHint: "Desliza para descubrir más…",
    endTitle: "Todavía falta una pista",
    endText: "Hay una canción oculta que solo escucha quien llegó hasta el final.",
    photos: ["assets/img/final-1.jpg", "assets/img/final-2.jpg"],
    downloadLabel: "Descargar portada",
    shareLabel: "Compartir",
    restartLabel: "Volver a empezar",
    hiddenButton: "¿Una canción más?",
    hidden: {
      track: "rasga",
      title: "Pista oculta",
      video: "assets/video/mensaje-final.mp4",  // video que se ve al desbloquearla (mudo y en bucle; con sonido propio: videoSound: true)
      videoSound: false,
      poster: "assets/video/mensaje-final.jpg",
      // mensaje escrito por Rotf Studio a petición del cliente
      letter: "Paulina:\n\nDiecinueve años. Se dice rápido, pero caben muchas canciones ahí dentro.\n\nVeo la foto de cuando éramos unos chavos y luego las de ahora, y en todas encuentro lo mismo: tú a mi lado y yo sin querer estar en otra parte. Hemos cambiado de peinado, de playera y de canción favorita, pero nunca de equipo.\n\nGracias por los cafés sin prisa, por las noches de fiesta, por las flores y por los días en que no pasó nada y aun así fueron buenos, porque estabas tú.\n\nSi nuestra historia fuera un disco, lo pondría otra vez desde el principio y no me saltaría ninguna canción.\n\nFeliz aniversario, mi amor. Vamos por las que faltan.\n\nTe amo.\n\nDanthe",
    },
  },
};
