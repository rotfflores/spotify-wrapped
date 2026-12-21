/* =====================================================================
   NUESTRO WRAPPED · CONFIGURACIÓN ÚNICA  (Rotf Studio)
   ---------------------------------------------------------------------
   Todo el contenido del regalo vive en este archivo. Para un cliente
   nuevo solo hay que editar aquí (y reemplazar archivos en /assets).
   - Nombres y las fechas de `time` (aquí: desde que se conocieron, en mayo de 2024)
   - `tracks`: catálogo de canciones (archivo, portada, título, artista, desde qué segundo suena)
   - `sections[].track`: QUÉ canción suena en cada sección (cámbiala aquí). Nunca hay silencio: si una canción falla, sigue la anterior.
   - `moments.items[n].video` y `final.hidden.video`: videos de los recuerdos y del mensaje final. `videoBackground` + `sections[].video`: video de fondo por sección (opcional)
   - `albums`: fotos que se deslizan como álbumes (de la #5 a la #1; son la primera pantalla de «Nuestros momentos en repetición») · `soul`: «persona especial», un globo que gira hasta una ciudad (lat/lon)
   - Textos de cada pantalla, fotos, nota de voz, quiz, planes y carta final
   Si un archivo no existe, la experiencia sigue sin errores.
   Las cifras y rankings son recursos narrativos personalizados, no estadísticas reales de Spotify.
   ===================================================================== */
window.WRAPPED = {

  /* ---------- 1. DATOS GENERALES ---------- */
  brand: "Rotf Studio",
  to: "Edgar",               // quién recibe el regalo
  from: "Laura",                 // quién lo envía
  year: "2026",
  dateText: "auto",           // fecha en la tira del fotomatón ("auto" = hoy, o escribe p. ej. "14 · 02 · 2026")
  shareUrl: "",               // opcional: enlace a compartir (vacío = la URL actual)

  /* ---------- DEMO PARA CLIENTES ----------
     enabled:true muestra la etiqueta "Demo" y un enlace "Crea el tuyo" al final. Ponlo en false en el regalo real. */
  demo: { enabled: false, label: "Demo · Rotf Studio", ctaText: "Crea el tuyo con Rotf Studio", ctaUrl: "" },

  /* ---------- 2. CANCIONES (8 de las 9 del cliente; falta «Arrullo de Estrellas» de Zoé, que irá en `momentos` cuando llegue su mp3; «My Heart Will Go On» de Céline Dion es la especial: es la canción #1 del quiz y la pista oculta) ----------
     file: ruta en assets/audio · cover: portada (opcional; si falta, la canción funciona igual y el quiz y la tarjeta usan las fotos). Las 8 tienen su carátula oficial (iTunes, 600×600) · volume: 0 a 1
     startAt: segundo en que entra la canción (y al que vuelve al repetirse). Aquí es el CLÍMAX de cada una: el coro final tras el
              último quiebre. Está ~1 s antes del golpe para que el fundido de entrada no se coma el primer acorde.
              Se detectó analizando la energía y la repetición de cada audio. Para cambiarlo, pon otro segundo (mm:ss → mm*60+ss).
     endAt (opcional): segundo en que la canción vuelve a startAt (con fundido cruzado, sin hueco); se puso justo después del último golpe fuerte.
     Todas las canciones están igualadas a –12 LUFS en su clímax (misma sonoridad entre una y otra; en iPhone el volumen no se puede
     ajustar desde la página, así que se igualó en los archivos). Por eso `volume` es 0.9 en todas. */
  tracks: {
    km:      { file: "assets/audio/kilometros-sin-bandera.mp3", cover: "assets/img/cover-km.jpg?v=3", title: "Kilómetros", artist: "Sin Bandera", startAt: 142.2, endAt: 203.0, volume: 0.9 },  // 2:22 · vuelve todo tras el quiebre y sigue el último coro (en el final del regalo entra por otro coro: ver `sections`)
    mana:    { file: "assets/audio/oye-mi-amor.mp3", cover: "assets/img/cover-mana.jpg", title: "Oye Mi Amor", artist: "Maná", startAt: 170.9, endAt: 247.5, volume: 0.9 },  // 2:52 · golpe tras la pausa y todo el final
    noche:   { file: "assets/audio/de-la-noche-a-la-manana.mp3", cover: "assets/img/cover-noche.jpg", title: "De la Noche a la Mañana", artist: "Elefante", startAt: 190.4, endAt: 252.0, volume: 0.9 },  // 3:11 · tramo final (el archivo acaba con 10 s de silencio)
    heart:   { file: "assets/audio/my-heart-will-go-on.mp3", cover: "assets/img/cover-heart.jpg", title: "My Heart Will Go On", artist: "Céline Dion", startAt: 202.6, endAt: 246.8, volume: 0.9 },  // 3:24 · CANCIÓN ESPECIAL: último coro tras el cambio de tono
    quiero:  { file: "assets/audio/quiero-estar-estramboticos.mp3", cover: "assets/img/cover-quiero.jpg?v=3", title: "Quiero Estar", artist: "Los Estrambóticos", startAt: 120.9, endAt: 227.0, volume: 0.9 },  // 2:02 · coro fuerte y todo el tramo final
    arrullo: { file: "assets/audio/arrullo-de-estrellas.mp3?v=5", cover: "assets/img/cover-arrullo.jpg?v=5", title: "Arrullo de Estrellas", artist: "Zoé", startAt: 152.8, endAt: 217.0, volume: 0.9 },  // 2:34 · coro final, el tramo más fuerte (después se apaga)
    ubago:   { file: "assets/audio/aunque-no-te-pueda-ver.mp3", cover: "assets/img/cover-ubago.jpg", title: "Aunque No Te Pueda Ver", artist: "Alex Ubago", startAt: 170.0, endAt: 230.0, volume: 0.9 },  // 2:51 · coro final
    love:    { file: "assets/audio/love.mp3", cover: "assets/img/cover-love.jpg", title: "Love", artist: "Zoé", startAt: 160.4, endAt: 207.5, volume: 0.9 },  // 2:41 · tramo final con toda la banda
    todo:    { file: "assets/audio/todo-lo-fue.mp3", cover: "assets/img/cover-todo.jpg", title: "Todo Lo Fue", artist: "Lenin Ramírez", startAt: 140.2, endAt: 178.0, volume: 0.9 },  // 2:21 · último coro tras el quiebre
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
     Mantén el orden y los `id` de las secciones (las pantallas de js/app.js los usan). Hay 12 secciones + la pista oculta y 9 canciones:
     Tiempo y Cifras comparten «Oye Mi Amor»; «My Heart Will Go On» suena al revelar el quiz y en la pista oculta; y «Kilómetros»
     se repite: abre en la portada y vuelve en Final y Resumen, entrando por otro coro (`startAt`). Las demás suenan una sola vez. */
  sections: [
    { id: "portada",   name: "Portada",     track: "km", video: "assets/video/portada.mp4",   poster: "assets/video/portada.jpg" },
    { id: "tiempo",    name: "Tiempo",      track: "mana", video: "assets/video/tiempo.mp4",    poster: "assets/video/tiempo.jpg" },
    { id: "cifras",    name: "Cifras",      track: "mana", video: "assets/video/tiempo.mp4",    poster: "assets/video/tiempo.jpg" },
    { id: "genero",    name: "Género",      track: "noche", video: "assets/video/genero.mp4",    poster: "assets/video/genero.jpg" },
    { id: "quiz",      name: "Adivina",     track: "heart", video: "assets/video/quiz.mp4",      poster: "assets/video/quiz.jpg",
      trackOn: "reveal" /* la canción elegida entra al revelar la respuesta; antes sigue la anterior, más bajita */, bed: 0.4 },
    { id: "momentos",  name: "Momentos",    track: "arrullo", video: "assets/video/momentos.mp4",  poster: "assets/video/momentos.jpg" },   // incluye la pila de fotos que se deslizan (`albums`)
    { id: "fotomaton", name: "Fotomatón",   track: "quiero", video: "assets/video/fotomaton.mp4", poster: "assets/video/fotomaton.jpg" },
    { id: "persona",   name: "Tu persona",  track: "ubago", video: "assets/video/persona.mp4",   poster: "assets/video/persona.jpg", duckOnVoice: 0.12 },
    { id: "alma",      name: "Persona especial", track: "love", video: "",                           poster: "" },
    { id: "futuro",    name: "Futuro",      track: "todo", video: "assets/video/futuro.mp4",    poster: "assets/video/futuro.jpg" },
    { id: "final",     name: "Final",       track: "km", startAt: 111.8, video: "assets/video/final.mp4",     poster: "assets/video/final.jpg" },
    { id: "resumen",   name: "Resumen",     track: "km", startAt: 111.8, video: "assets/video/final.mp4",     poster: "assets/video/final.jpg" },
  ],

  /* ---------- 4. PORTADA ---------- */
  cover: {
    gateTitle: "Un regalo para ti,\nmuy especial",
    gateFrom: "De tu siempre bonita: Laura",
    gateButton: "Comenzar experiencia",
    gateHint: "Con sonido 🔊 · desliza hacia abajo para avanzar",
    prepText: "Prepárate",
    kicker: "Pensaste que ya habías visto tu Wrapped…",
    title: "pero faltaba lo de nuestra gran historia",
    button: "Descubrir nuestro Wrapped",
  },

  /* ---------- 5. NUESTRO TIEMPO (estadísticas narrativas) ----------
     Este regalo es para una PERSONA ESPECIAL (Laura pidió quitar «amistad» de los textos). Se conocieron en mayo de 2024 y no se sabe el día, por eso:
     · showDay:false → la pantalla de fecha dice «Mayo de 2024», sin día
     · since: 31 de mayo de 2024 (el último día del mes) → «más de N días» es cierto sea cual sea el día exacto. Crece solo.
       Si Laura da el día, ponlo en `since`, quita showDay y cambia «más de».
     Cada item usa `perDay` (cifra diaria × días) o un `value` fijo. */
  time: {
    since: "2024-05-31T00:00:00",
    showDay: false,
    showTime: false,
    where: "y desde entonces la vida suena mejor",
    photo: "assets/img/genero-1.jpg",
    startKicker: "Nos conocimos en",
    daysKicker: "Desde entonces van más de",
    daysUnit: "días de conocernos",
    daysNote: "Son más de {weeks} semanas de pláticas, paseos y buenas canciones.",
    items: [
      { lead: "Buen trabajo",    label: "mensajes que nos escribimos",   perDay: 18,   note: "y todavía nos queda mucho por platicar" },
      { lead: "Wow wow wow",     label: "risas compartidas",             perDay: 4.6,  note: "las que nos dan sin razón valen doble" },
      { lead: "Casi sin parar",  label: "canciones en nuestra lista",    perDay: 1.3,  note: "de Maná a Céline Dion, sin pedir disculpas" },
      { lead: "Ah, y también",   label: "fotos para el recuerdo",        perDay: 0.4,  note: "unas muy serias, otras con mucha actitud" },
    ],
  },

  /* ---------- 6. EL GÉNERO QUE DEFINIÓ NUESTRO AÑO ---------- */
  genre: {
    introKicker: "Tu año sonó a…",
    introTitle: "El género que definió nuestra historia",
    introPhoto: "assets/img/genero-1.jpg",
    heading: "Nuestros top géneros",
    hint: "Toca cada uno para abrir el recuerdo",
    items: [
      { title: "Paseos con historia",         tag: "Subgénero: gran escalera",
        photo: "assets/img/genero-1.jpg",
        memory: "Entramos a ver una exposición y salimos sintiendo que habíamos viajado en el tiempo. Contigo cualquier paseo se vuelve una buena historia." },
      { title: "Capitanes a bordo",           tag: "Pop de alta mar",
        photo: "assets/img/genero-2.jpg",
        memory: "La proa, el salvavidas y nosotros muy en nuestro papel. No zarpamos a ningún lado, pero qué buen viaje." },
      { title: "Poses con actitud",           tag: "Edición alfombra roja",
        photo: "assets/img/genero-3.jpg",
        memory: "Porque alguien tenía que ponerle estilo al comedor de primera clase. Gracias por la paciencia y por tomar siempre una foto más." },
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
    answerTrack: "heart",            // canción que suena al revelar (clave de `tracks`)
    options: [                       // cover (opcional): portada de la canción; sin portada el quiz usa las fotos
      { title: "Kilómetros", artist: "Sin Bandera", cover: "assets/img/cover-km.jpg?v=3",
        reaction: "Casi… los que hagan falta por ti. Pero hay otra que nos queda todavía mejor." },
      { title: "My Heart Will Go On", artist: "Céline Dion", cover: "assets/img/cover-heart.jpg",
        reaction: "¡Claro que sí! Después de ese paseo, no podía ser otra 🚢" },
      { title: "Oye Mi Amor", artist: "Maná", cover: "assets/img/cover-mana.jpg",
        reaction: "Esa la cantamos a todo volumen 🎤 Pero no, no es esta." },
    ],
    revealKicker: "Una canción que elegí para el recuerdo",
    revealText: "Porque hay paseos que se quedan con su propia banda sonora. Cada vez que suena me acuerdo del barco, de la gran escalera y de lo bien que la pasamos.",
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
      { rank: 1, title: "En la proa del Titanic",     sub: "Reproducido 142 veces en mi cabeza",
        media: "assets/img/momento-1.jpg", video: "assets/video/momento-1.mp4", poster: "assets/video/momento-1.jpg", anim: "flip",
        story: "Teníamos el barco, el atardecer y el salvavidas. Solo faltaba la orquesta… y para eso está esta canción." },
      { rank: 2, title: "La gran escalera",           sub: "Reproducido 97 veces",
        media: "assets/img/momento-2.jpg", video: "assets/video/momento-2.mp4", poster: "assets/video/momento-2.jpg", anim: "vinyl",
        story: "Una foto muy elegante para dos personas que no paraban de platicar. De esas que uno guarda con mucho cariño y admiración." },
      { rank: 3, title: "Cuidado con la cabeza",      sub: "Reproducido 63 veces",
        media: "assets/img/momento-3.jpg", video: "assets/video/momento-3.mp4", poster: "assets/video/momento-3.jpg", anim: "drop",
        story: "El letrero lo decía muy claro y aun así nos detuvimos ahí a posar. Bienvenidos a bordo." },
    ],
  },

  /* ---------- 8b. NUESTROS ÁLBUMES (fotos que se deslizan) ----------
     Una pila de «álbumes» cuadrados: la portada con el año y, al deslizar hacia los lados, cada foto (de la #5 a la #1) con su título,
     lugar y una frase. Las fotos se recortan solas en cuadrado; `pos` (opcional) mueve el recorte, p. ej. "50% 20%" para ver más arriba.
     La pila avanza sola al entrar (se detiene en cuanto la persona la toca) y se puede arrastrar con el dedo o el ratón.
     Es la PRIMERA pantalla de «Nuestros momentos en repetición» (sección `momentos`, con su canción).
     En las frases, lo que va entre *asteriscos* se resalta. {rank} se rellena solo. */
  albums: {
    title: "Guardamos *muchas fotos* de nuestros paseos.",
    text: "Explora la colección para encontrar tu foto número uno.",
    hint: "Desliza para explorar",
    rankLabel: "Tu foto #{rank}",
    topLabel: "Tu foto número uno",
    shareLabel: "Compartir esta historia",
    shareText: "Nuestra foto número uno es «{title}»",   // texto al compartir ({title} = título de la foto #1)
    items: [       // del puesto 5 al 1 (la última es la número uno)
      { rank: 5, title: "La gran escalera",          sub: "Ciudad de México",       note: "La miramos en *38* días diferentes.",
        photo: "assets/img/genero-1.jpg",     pos: "50% 75%" },
      { rank: 4, title: "En primera clase", sub: "Mesa reservada",         note: "La pose se ensayó *cero* veces.",
        photo: "assets/img/genero-3.jpg",     pos: "50% 5%" },
      { rank: 3, title: "Entre nochebuenas",         sub: "Temporada navideña",     note: "La foto más colorida de la colección.",
        photo: "assets/img/plan-2.jpg",       pos: "50% 50%" },
      { rank: 2, title: "Capitanes a bordo",         sub: "En la proa",             note: "La abrimos en las primeras horas después de tomarla.",
        photo: "assets/img/momento-1.jpg",    pos: "50% 15%" },
      { rank: 1, title: "En cubierta",        sub: "Nuestra foto favorita",  note: "La miramos durante *225* minutos.",
        photo: "assets/img/final-1.jpg",      pos: "50% 60%" },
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
    phrase: "Recuerdos memorables",
    onlyPhrase: true,                // el pie de la tira lleva solo la frase (sin nombres ni fecha)
    names: "",                       // vacío = "Edgar & Laura" (to & from)
    stripColors: { top: "#ff4f9a", bottom: "#7b4dff", paper: "#fff7ee", ink: "#1a1030" },
  },

  /* ---------- 10. TU PERSONA MÁS ESCUCHADA (nota de voz) ---------- */
  person: {
    kicker: "Este año hubo alguien con quien me gustó estar y platicar…",
    voiceNote: false,        // false = sin nota de voz: la tarjeta no tiene botón de reproducir y al tocarla muestra la dedicatoria
    packTitle: "Persona\nmuy\nespecial",       // texto grande del paquete de tarjetas
    packSub: "Paquete de tarjetas coleccionables",
    packHint: "Toca para abrir *crujidos*",
    card: {                                        // la tarjeta coleccionable (nombre vacío = el de `to`)
      name: "",
      top: "Persona más escuchada",
      statL: { label: "% de buena compañía", value: "100%" },
      statR: { label: "Pláticas reproducidas", value: "1,000,000" },
      number: "N.º 1",
    },
    playLabel: "Reproducir nota de voz",
    photo: "assets/img/persona.jpg",
    voice: "",   // ← nota de voz opcional, p. ej. "assets/voice/nota-de-voz.mp3" (y voiceNote: true)
    fallbackSeconds: 9,                      // si no hay archivo, la animación dura esto
    dedicationTitle: "Para ti, con mucho cariño",
    dedication: "Edgar, qué gusto haberte conocido. Gracias por escuchar, por los paseos y por estar siempre con buena cara. Personas como tú se encuentran pocas veces, y yo te valoro mucho.",
    signature: "— Laura",
  },

  /* ---------- 10b. PERSONA ESPECIAL (globo que gira hasta un lugar) ----------
     En la plantilla es «alma gemela»; aquí es «tu persona especial». Un globo en «mapa de calor» gira por el mundo → «Tu persona especial está
     cerca de…» con el lugar y cuatro datos. Es un recurso narrativo: place + lat/lon en grados (el globo aterriza ahí). */
  soul: {
    introTitle: "No entres en pánico, pero tienes a una persona que te quiere y es muy compatible contigo",
    introSub: "En términos musicales.",
    lead: "Tu persona especial está cerca de",
    place: "Coyoacán, Ciudad de México",
    lat: 19.3500, lon: -99.1621,      // Coyoacán, CDMX (centro)
    facts: [
      { label: "Compatibilidad",       value: "100 %" },
      { label: "Canción favorita",     value: "My Heart Will Go On" },
      { label: "Suele escuchar",       value: "Céline Dion" },
      { label: "Llegó a tu vida",      value: "{since}" },
    ],
    shareLabel: "Compartir esta historia",
    shareText: "Mi persona especial está cerca de {place}",
  },

  /* ---------- 11. LO QUE TODAVÍA NO HEMOS ESCUCHADO ---------- */
  future: {
    introKicker: "Próximos lanzamientos",
    introTitle: "Lo que todavía no hemos escuchado",
    introPhoto: "assets/img/plan-2.jpg",
    heading: "Estrenos inéditos",
    hint: "Elige el que quieres escuchar primero",
    plans: [
      { id: "exposicion", title: "Otra exposición", tag: "Nueva temporada · sin fecha",
        cover: "assets/img/plan-1.jpg",
        invite: "Próximamente: otra exposición",
        detail: "Otro museo, otra historia y otra ronda de fotos con mucha actitud. Tú eliges cuál; yo llevo la cámara.",
        short: "Otra exposición" },
      { id: "cafe", title: "Un café y buena plática", tag: "Sencillo inédito · cuando quieras",
        cover: "assets/img/plan-2.jpg",
        invite: "Próximamente: un café y buena plática",
        detail: "Sin prisa y con mucho que contarnos. De esas pláticas que empiezan con un café y terminan arreglando el mundo.",
        short: "Un café y buena plática" },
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
      "Días de conocernos: más de {days}",
      "Tu género del año: {genre}",
      "Nuestra canción #1: {song}",
      "Próximo estreno: {plan}",
    ],
    closing: "Gracias por tantos recuerdos especiales.",
    cardsHint: "Desliza para descubrir más…",
    endTitle: "Todavía falta una pista",
    endText: "Hay una canción oculta que solo escucha quien llegó hasta el final.",
    photos: ["assets/img/final-1.jpg", "assets/img/final-2.jpg"],
    stripTitle: "Recuerdos especiales",   // texto de la tarjeta de la tira en el resumen
    downloadLabel: "Descargar portada",
    shareLabel: "Compartir",
    restartLabel: "Volver a empezar",
    hiddenButton: "¿Una canción más?",
    hidden: {
      track: "heart",
      title: "Pista oculta",
      video: "assets/video/mensaje-final.mp4",  // video que se ve al desbloquearla (mudo y en bucle; con sonido propio: videoSound: true)
      videoSound: false,
      poster: "assets/video/mensaje-final.jpg",
      letter: "Edgar:\n\nEn mayo de 2024 la vida me presentó a alguien muy especial, y desde entonces siempre tendrás a alguien con quien contar.\n\nGracias por los paseos, por las pláticas, por las fotos en el barco y por todas las risas que no salieron en ninguna foto.\n\nQuise hacerte este regalo para decirte algo sencillo: tú vales mucho para mí, y me da mucho gusto que estés en mi vida.\n\nCon amor y cariño,\ntu siempre bonita:\n\nLaura",
    },
  },
};
