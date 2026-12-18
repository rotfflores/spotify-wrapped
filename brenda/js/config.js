/* =====================================================================
   NUESTRO WRAPPED · CONFIGURACIÓN ÚNICA  (Rotf Studio)
   ---------------------------------------------------------------------
   Todo el contenido del regalo vive en este archivo. Para un cliente
   nuevo solo hay que editar aquí (y reemplazar archivos en /assets).
   - Nombres y las fechas de `time` (aquí: los días de este año juntos, hasta Navidad)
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
  to: "Brenda",              // quién recibe el regalo
  from: "Edgar",              // quién lo envía
  year: "2026",
  dateText: "auto",           // fecha en la tira del fotomatón ("auto" = hoy, o escribe p. ej. "14 · 02 · 2026")
  shareUrl: "",               // opcional: enlace a compartir (vacío = la URL actual)

  /* ---------- DEMO PARA CLIENTES ----------
     enabled:true muestra la etiqueta "Demo" y un enlace "Crea el tuyo" al final. Ponlo en false en el regalo real. */
  demo: { enabled: false, label: "Demo · Rotf Studio", ctaText: "Crea el tuyo con Rotf Studio", ctaUrl: "" },

  /* ---------- 2. CANCIONES (las 10 del cliente; «Y si te quedas, ¿qué?» de Santiago Cruz es la especial: es la canción #1 del quiz y la pista oculta) ----------
     file: ruta en assets/audio · cover: portada (opcional; si falta, la canción funciona igual y el quiz y la tarjeta usan fotos de la pareja). 7 tienen su carátula oficial (iTunes, 600×600); «Entre vos y yo», «Voy a hacerme el loco» y «Dame un cachito» no se encontraron y van sin portada · volume: 0 a 1
     startAt: segundo en que entra la canción (y al que vuelve al repetirse). Aquí es el CLÍMAX de cada una: el coro final tras el
              último quiebre. Está ~1 s antes del golpe para que el fundido de entrada no se coma el primer acorde.
              Se detectó analizando la energía y la repetición de cada audio. Para cambiarlo, pon otro segundo (mm:ss → mm*60+ss).
     endAt (opcional): segundo en que la canción vuelve a startAt (con fundido cruzado, sin hueco); se puso justo después del último golpe fuerte.
     Todas las canciones están igualadas a –12 LUFS en su clímax (misma sonoridad entre una y otra; en iPhone el volumen no se puede
     ajustar desde la página, así que se igualó en los archivos). Por eso `volume` es 0.9 en todas. */
  tracks: {
    hecha:    { file: "assets/audio/hecha-pa-mi.mp3", cover: "assets/img/cover-hecha.jpg",            title: "Hecha Pa' Mí",            artist: "Grupo Frontera",                startAt: 125.9, endAt: 188.0, volume: 0.9 },  // 2:07 · último coro
    abrazame: { file: "assets/audio/abrazame-y-besame.mp3", cover: "assets/img/cover-abrazame.jpg",      title: "Abrázame y Bésame",       artist: "Jennifer Peña ft. DJ Kane",     startAt: 181.5, endAt: 238.0, volume: 0.9 },  // 3:02 · coro final
    cachito:  { file: "assets/audio/dame-un-cachito.mp3",        title: "Dame un cachito",         artist: "Payabrothers",                  startAt: 173.8, endAt: 214.0, volume: 0.9 },  // 2:55 · coro final
    quedas:   { file: "assets/audio/y-si-te-quedas.mp3", cover: "assets/img/cover-quedas.jpg",         title: "Y si te quedas, ¿qué?",   artist: "Santiago Cruz",                 startAt: 179.0, endAt: 232.0, volume: 0.9 },  // 3:00 · CANCIÓN ESPECIAL: sube toda la banda en el coro final
    vals:     { file: "assets/audio/el-vals.mp3", cover: "assets/img/cover-vals.jpg",                title: "El Vals",                 artist: "Elías Medina",                  startAt: 150.9, endAt: 220.0, volume: 0.9 },  // 2:32 · golpe tras el quiebre
    loco:     { file: "assets/audio/voy-a-hacerme-el-loco.mp3",  title: "Voy a hacerme el loco",   artist: "Erick Escobar y Nayo Quintero", startAt: 232.8, endAt: 276.0, volume: 0.9 },  // 3:54 · último coro
    quiero:   { file: "assets/audio/quiero-estar.mp3", cover: "assets/img/cover-quiero.jpg",           title: "Quiero estar",            artist: "Edgar Oceransky",               startAt: 152.9, endAt: 196.0, volume: 0.9 },  // 2:34 · coro final
    duelo:    { file: "assets/audio/bienvenido-al-amor.mp3", cover: "assets/img/cover-duelo.jpg",     title: "Bienvenido al amor",      artist: "Duelo",                         startAt: 127.2, endAt: 188.5, volume: 0.9 },  // 2:08 · coro tras el puente
    entre:    { file: "assets/audio/entre-vos-y-yo.mp3",         title: "Entre vos y yo",          artist: "Los Caligaris",                 startAt: 101.5, endAt: 158.5, volume: 0.9 },  // 1:43 · coro (el archivo tiene cortes después de 2:39)
    alcance:  { file: "assets/audio/que-me-alcance-la-vida.mp3", cover: "assets/img/cover-alcance.jpg", title: "Que me alcance la vida",  artist: "Sin Bandera",                   startAt: 173.9, endAt: 207.0, volume: 0.9 },  // 2:55 · el último coro, con todo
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
     Tiempo y Cifras comparten «Abrázame y Bésame», Final y Resumen comparten «Que me alcance la vida» (la música sigue sin reiniciarse)
     y «Y si te quedas, ¿qué?» suena al revelar el quiz y en la pista oculta. Las demás suenan una sola vez. */
  sections: [
    { id: "portada",   name: "Portada",     track: "hecha", video: "assets/video/portada.mp4",   poster: "assets/video/portada.jpg" },
    { id: "tiempo",    name: "Tiempo",      track: "abrazame",       video: "assets/video/tiempo.mp4",    poster: "assets/video/tiempo.jpg" },
    { id: "cifras",    name: "Cifras",      track: "abrazame", video: "assets/video/tiempo.mp4",    poster: "assets/video/tiempo.jpg" },
    { id: "genero",    name: "Género",      track: "cachito",    video: "assets/video/genero.mp4",    poster: "assets/video/genero.jpg" },
    { id: "quiz",      name: "Adivina",     track: "quedas",  video: "assets/video/quiz.mp4",      poster: "assets/video/quiz.jpg",
      trackOn: "reveal" /* la canción elegida entra al revelar la respuesta; antes sigue la anterior, más bajita */, bed: 0.4 },
    { id: "momentos",  name: "Momentos",    track: "vals",   video: "assets/video/momentos.mp4",  poster: "assets/video/momentos.jpg" },   // incluye la pila de fotos que se deslizan (`albums`)
    { id: "fotomaton", name: "Fotomatón",   track: "loco", video: "assets/video/fotomaton.mp4", poster: "assets/video/fotomaton.jpg" },
    { id: "persona",   name: "Tu persona",  track: "quiero",   video: "assets/video/persona.mp4",   poster: "assets/video/persona.jpg", duckOnVoice: 0.12 },
    { id: "alma",      name: "Alma gemela", track: "duelo",  video: "",                           poster: "" },
    { id: "futuro",    name: "Futuro",      track: "entre", video: "assets/video/futuro.mp4",    poster: "assets/video/futuro.jpg" },
    { id: "final",     name: "Final",       track: "alcance", video: "assets/video/final.mp4",     poster: "assets/video/final.jpg" },
    { id: "resumen",   name: "Resumen",     track: "alcance", video: "assets/video/final.mp4",     poster: "assets/video/final.jpg" },
  ],

  /* ---------- 4. PORTADA ---------- */
  cover: {
    gateTitle: "Un regalo de Navidad\nhecho a tu medida",
    gateButton: "Comenzar experiencia",
    gateHint: "Con sonido 🔊 · desliza hacia abajo para avanzar",
    prepText: "Prepárate",
    kicker: "Pensaste que ya habías visto tu Wrapped…",
    title: "pero faltaba el más importante",
    button: "Descubrir nuestro año",
  },

  /* ---------- 5. NUESTRO TIEMPO (estadísticas narrativas) ----------
     Este regalo no cuenta desde el día en que empezó la relación: celebra OTRA NAVIDAD JUNTOS. Por eso:
     · since: 1 de enero de este año → «Este 2026 sumamos N días juntos» (cuenta hasta hoy)
     · until: los días dejan de contar el 25 de diciembre (así no siguen creciendo en 2027)
     · date: la fecha que se ve en la primera pantalla (25 de diciembre); showTime:false → bajo la fecha va el año
     Cada item usa `perDay` (cifra diaria × días) o un `value` fijo. */
  time: {
    since: "2026-01-01T00:00:00",
    until: "2026-12-25T00:00:00",
    date:  "2026-12-25T00:00:00",
    showTime: false,
    where: "y la vamos a pasar juntos otra vez",
    photo: "assets/img/genero-1.jpg",
    startKicker: "Nuestro año tiene una fecha favorita",
    daysKicker: "Este 2026 sumamos",
    daysUnit: "días juntos",
    daysNote: "Son {weeks} semanas y {rest} días… y todos nos traen a otra Navidad juntos.",
    items: [
      { lead: "Buen trabajo",    label: "mensajes que nos escribimos",   perDay: 45,   note: "y aún nos faltan cosas por decir" },
      { lead: "Wow wow wow",     label: "risas compartidas",             perDay: 6.2,  note: "las que nos dan sin razón valen doble" },
      { lead: "Casi sin parar",  label: "canciones de Duelo",            perDay: 3.1,  note: "cantadas a todo pulmón, aunque desafinemos" },
      { lead: "Ah, y también",   label: "fotos con Franky",    perDay: 0.7,  note: "y en todas sale más guapo que nosotros" },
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
      { title: "Navidad todo el año",          tag: "Luces, esferas y nosotros dos",
        photo: "assets/img/genero-1.jpg",
        memory: "Árboles, escarcha y fotos frente a cualquier decoración que encontramos. Contigo cualquier fecha se siente como Navidad." },
      { title: "Paseos con Franky",           tag: "Subgénero: familia de tres",
        photo: "assets/img/genero-2.jpg",
        memory: "Franky en brazos, nosotros sonriendo y la ciudad de fondo. Los mejores planes son los más sencillos, si son contigo (y con Franky)." },
      { title: "Selfies de cachetes juntos",   tag: "Siempre caben dos en la foto",
        photo: "assets/img/genero-3.jpg",
        memory: "No importa la luz ni el lugar: basta con juntar los cachetes y sonreír. En todas se nota lo feliz que soy a tu lado." },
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
    answerTrack: "quedas",           // canción que suena al revelar (clave de `tracks`)
    options: [                       // cover (opcional): portada de la canción; sin portada el quiz usa fotos de la pareja
      { title: "Que me alcance la vida", artist: "Sin Bandera", cover: "assets/img/cover-alcance.jpg",
        reaction: "Casi… y ojalá me alcance la vida contigo. Pero hay una que nos queda todavía mejor." },
      { title: "Y si te quedas, ¿qué?",  artist: "Santiago Cruz", cover: "assets/img/cover-quedas.jpg",
        reaction: "¡La conoces mejor que nadie! 🥹" },
      { title: "Hecha Pa' Mí",           artist: "Grupo Frontera", cover: "assets/img/cover-hecha.jpg",
        reaction: "Eso sí eres, hecha pa' mí 😏 Pero no, no es esta." },
    ],
    revealKicker: "La canción que elegí para nosotros",
    revealText: "Porque un día me pregunté «¿y si te quedas, qué?»… y la respuesta fue esta vida tan bonita contigo. Cada vez que suena, me acuerdo de que elegiste quedarte.",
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
      { rank: 1, title: "Bajo el árbol gigante",     sub: "Reproducido 142 veces en mi cabeza",
        media: "assets/img/momento-1.jpg", video: "assets/video/momento-1.mp4", poster: "assets/video/momento-1.jpg", anim: "flip",
        story: "Mil luces detrás y los tres juntos para la foto. Ningún perrito fue obligado a participar… pero hasta Franky sabía que era una noche especial." },
      { rank: 2, title: "Una noche de fiesta",       sub: "Reproducido 97 veces",
        media: "assets/img/momento-2.jpg", video: "assets/video/momento-2.mp4", poster: "assets/video/momento-2.jpg", anim: "vinyl",
        story: "Globos, brillos y tú tomada de mi brazo. Cualquier celebración es mejor cuando la paso contigo." },
      { rank: 3, title: "Paseo entre luces",         sub: "Reproducido 63 veces",
        media: "assets/img/momento-3.jpg", video: "assets/video/momento-3.mp4", poster: "assets/video/momento-3.jpg", anim: "drop",
        story: "La noche llena de luces y yo solo quería verte a ti. Hay paseos que se olvidan y otros que se quedan para siempre." },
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
      { rank: 5, title: "Noche de luces",            sub: "Nuevo León",             note: "La miramos en *83* días diferentes.",
        photo: "assets/img/momento-3.jpg",    pos: "50% 30%" },
      { rank: 4, title: "Paseo en familia",          sub: "Los tres de paseo",      note: "Cada vez que la vemos, volvemos a sonreír igual.",
        photo: "assets/img/genero-2.jpg",     pos: "50% 45%" },
      { rank: 3, title: "Season's Greetings",        sub: "Una Navidad más",        note: "Nos quedamos mirándola *toda una tarde*.",
        photo: "assets/img/genero-1.jpg",     pos: "50% 35%" },
      { rank: 2, title: "El árbol más grande",       sub: "Bajo mil luces",         note: "La abrimos en las primeras horas después de tomarla.",
        photo: "assets/img/video-poster.jpg", pos: "50% 30%" },
      { rank: 1, title: "Nuestra foto navideña",     sub: "Nuestra foto favorita",  note: "La miramos durante *1,225* minutos.",
        photo: "assets/img/final-1.jpg",      pos: "50% 40%" },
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
    phrase: "Otra Navidad contigo, mi mejor regalo",
    names: "",                       // vacío = "Brenda & Edgar" (to & from)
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
    dedication: "Brenda, podría escuchar tu voz todos los días y aun así querría una vez más. Gracias por ser mi sonido favorito, mi calma y mi mejor compañía, en Navidad y todo el año.",
    signature: "— Edgar",
  },

  /* ---------- 10b. ALMA GEMELA (globo que gira hasta un lugar) ----------
     «No entres en pánico, pero tienes un alma gemela» → un globo en «mapa de calor» que gira por el mundo → «Tu alma gemela está
     cerca de…» con el lugar y cuatro datos. Es un recurso narrativo: place + lat/lon en grados (el globo aterriza ahí). */
  soul: {
    introTitle: "No entres en pánico, pero tienes un alma gemela",
    introSub: "En términos musicales.",
    lead: "Tu alma gemela está cerca de",
    place: "García, Nuevo León",
    lat: 25.8079, lon: -100.5856,      // García, Nuevo León (cabecera municipal)
    facts: [
      { label: "Compatibilidad",       value: "100 %" },
      { label: "Canción favorita",     value: "Y si te quedas, ¿qué?" },
      { label: "Suele escuchar",       value: "Duelo" },
      { label: "Temporada favorita",   value: "Navidad, contigo" },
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
      { id: "navidad", title: "Nuestra próxima Navidad", tag: "Especial navideño · cada diciembre",
        cover: "assets/img/plan-1.jpg",
        invite: "Próximamente: nuestra próxima Navidad",
        detail: "El árbol, la cena, los regalos y Franky con su suéter navideño. Y la siguiente, y la siguiente: todas contigo.",
        short: "Nuestra próxima Navidad" },
      { id: "peli", title: "Cobija, chocolate y película", tag: "Sencillo inédito · sin fecha",
        cover: "assets/img/plan-2.jpg",
        invite: "Próximamente: una tarde de cobija y película",
        detail: "Chocolate caliente, una película navideña y Franky en medio de los dos. Tú eliges la peli; yo pongo las palomitas.",
        short: "Una tarde de cobija y película" },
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
      "Días juntos este año: {days}",
      "Tu género del año: {genre}",
      "Nuestra canción #1: {song}",
      "Próximo estreno: {plan}",
    ],
    closing: "Gracias por regalarme otra Navidad juntos.",
    cardsHint: "Desliza para descubrir más…",
    endTitle: "Todavía falta una pista",
    endText: "Hay una canción oculta que solo escucha quien llegó hasta el final.",
    photos: ["assets/img/final-1.jpg", "assets/img/final-2.jpg"],
    downloadLabel: "Descargar portada",
    shareLabel: "Compartir",
    restartLabel: "Volver a empezar",
    hiddenButton: "¿Una canción más?",
    hidden: {
      track: "quedas",
      title: "Pista oculta",
      video: "assets/video/mensaje-final.mp4",  // video que se ve al desbloquearla (mudo y en bucle; con sonido propio: videoSound: true)
      videoSound: false,
      poster: "assets/video/mensaje-final.jpg",
      letter: "Brenda:\n\nY si te quedas, ¿qué? Ya lo sé: si te quedas, todo es mejor.\n\nGracias por otro año de risas, de paseos con Franky, de fotos frente a cualquier arbolito y de abrazos que lo arreglan todo. Contigo aprendí que la Navidad no es una fecha: es estar a tu lado.\n\nEsta es otra Navidad juntos, y te prometo que la próxima temporada de nuestro Wrapped será todavía mejor.\n\nTe amo. Feliz Navidad.\n\n— Edgar",
    },
  },
};
