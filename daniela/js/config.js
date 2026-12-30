/* =====================================================================
   NUESTRO WRAPPED · CONFIGURACIÓN ÚNICA  (Rotf Studio)
   ---------------------------------------------------------------------
   Todo el contenido del regalo vive en este archivo. Para un cliente
   nuevo solo hay que editar aquí (y reemplazar archivos en /assets).
   - Nombres y las fechas de `time` (aquí: su aniversario, 19 de octubre de 2026)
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
  to: "Daniela",              // quién recibe el regalo
  from: "Gustavo",                // quién lo envía
  year: "2026",
  dateText: "auto",           // fecha en la tira del fotomatón ("auto" = hoy, o escribe p. ej. "14 · 02 · 2026")
  shareUrl: "",               // opcional: enlace a compartir (vacío = la URL actual)

  /* ---------- DEMO PARA CLIENTES ----------
     enabled:true muestra la etiqueta "Demo" y un enlace "Crea el tuyo" al final. Ponlo en false en el regalo real. */
  demo: { enabled: false, label: "Demo · Rotf Studio", ctaText: "Crea el tuyo con Rotf Studio", ctaUrl: "" },

  /* ---------- 2. CANCIONES (las 10 del cliente; «Amor» de Los Gemelos de Sinaloa es la especial: canción #1 del quiz y pista oculta) ----------
     file: ruta en assets/audio · cover: portada (opcional; si falta, la canción funciona igual y el quiz y la tarjeta usan las fotos). Las 10 tienen su carátula oficial (iTunes, 600×600) · volume: 0 a 1
     startAt: segundo en que entra la canción (y al que vuelve al repetirse). Aquí es el CLÍMAX de cada una: el coro final tras el
              último quiebre. Está ~1 s antes del golpe para que el fundido de entrada no se coma el primer acorde.
              Se detectó analizando la energía y la repetición de cada audio. Para cambiarlo, pon otro segundo (mm:ss → mm*60+ss).
     endAt (opcional): segundo en que la canción vuelve a startAt (con fundido cruzado, sin hueco); se puso justo después del último golpe fuerte.
     Todas las canciones están igualadas a –12 LUFS en su clímax (misma sonoridad entre una y otra; en iPhone el volumen no se puede
     ajustar desde la página, así que se igualó en los archivos). Por eso `volume` es 0.9 en todas. */
  tracks: {
    contacto:  { file: "assets/audio/contacto.mp3", cover: "assets/img/cover-contacto.jpg", title: "Contacto", artist: "Camilo Séptimo", startAt: 187.0, endAt: 274.8, volume: 0.9 },  // 3:08 · vuelve todo tras el puente
    suerte:    { file: "assets/audio/mi-suerte.mp3", cover: "assets/img/cover-suerte.jpg", title: "Mi Suerte", artist: "Morat", startAt: 121.0, endAt: 191.4, volume: 0.9 },  // 2:02 · del segundo coro al final
    desnuda:   { file: "assets/audio/desnuda.mp3", cover: "assets/img/cover-desnuda.jpg", title: "Desnuda", artist: "Ricardo Arjona", startAt: 174.0, endAt: 214.6, volume: 0.9 },  // 2:55 · coro final
    amor:      { file: "assets/audio/amor.mp3", cover: "assets/img/cover-amor.jpg", title: "Amor", artist: "Los Gemelos de Sinaloa", startAt: 127.5, endAt: 172.0, volume: 0.9 },  // 2:08 · CANCIÓN ESPECIAL: último coro
    nadie:     { file: "assets/audio/cuando-nadie-ve.mp3", cover: "assets/img/cover-nadie.jpg", title: "Cuando Nadie Ve", artist: "Morat", startAt: 181.0, endAt: 213.0, volume: 0.9 },  // 3:02 · último coro tras el quiebre
    elemento:  { file: "assets/audio/elemento.mp3", cover: "assets/img/cover-elemento.jpg", title: "Elemento", artist: "Enjambre", startAt: 158.5, endAt: 198.0, volume: 0.9 },  // 2:39 · coro final
    tu:        { file: "assets/audio/solamente-tu.mp3", cover: "assets/img/cover-tu.jpg", title: "Solamente Tú", artist: "Pablo Alborán", startAt: 186.0, endAt: 226.5, volume: 0.9 },  // 3:07 · coro final
    luna:      { file: "assets/audio/la-luna.mp3", cover: "assets/img/cover-luna.jpg", title: "La Luna", artist: "Jósean Log", startAt: 166.2, endAt: 206.5, volume: 0.9 },  // 2:47 · tramo final con todo
    distancia: { file: "assets/audio/a-la-distancia.mp3", cover: "assets/img/cover-distancia.jpg", title: "A la Distancia", artist: "Siddhartha", startAt: 180.5, endAt: 235.8, volume: 0.9 },  // 3:01 · último coro tras la pausa
    elvis:     { file: "assets/audio/cant-help-falling-in-love.mp3", cover: "assets/img/cover-elvis.jpg", title: "Can't Help Falling in Love", artist: "Elvis Presley", startAt: 129.5, endAt: 170.6, volume: 0.9 },  // 2:10 · último estribillo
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
     Tiempo y Cifras comparten «Mi Suerte»; Final y Resumen, «Can't Help Falling in Love»; y «Amor» suena al revelar el quiz y en la pista oculta. */
  sections: [
    { id: "portada",   name: "Portada",     track: "contacto", video: "assets/video/portada.mp4",   poster: "assets/video/portada.jpg" },
    { id: "tiempo",    name: "Tiempo",      track: "suerte", video: "assets/video/tiempo.mp4",    poster: "assets/video/tiempo.jpg" },
    { id: "cifras",    name: "Cifras",      track: "suerte", video: "assets/video/tiempo.mp4",    poster: "assets/video/tiempo.jpg" },
    { id: "genero",    name: "Género",      track: "desnuda", video: "assets/video/genero.mp4",    poster: "assets/video/genero.jpg" },
    { id: "quiz",      name: "Adivina",     track: "amor", video: "assets/video/quiz.mp4",      poster: "assets/video/quiz.jpg",
      trackOn: "reveal" /* la canción elegida entra al revelar la respuesta; antes sigue la anterior, más bajita */, bed: 0.4 },
    { id: "momentos",  name: "Momentos",    track: "nadie", video: "assets/video/momentos.mp4",  poster: "assets/video/momentos.jpg" },   // incluye la pila de fotos que se deslizan (`albums`)
    { id: "fotomaton", name: "Fotomatón",   track: "elemento", video: "assets/video/fotomaton.mp4", poster: "assets/video/fotomaton.jpg" },
    { id: "persona",   name: "Tu persona",  track: "tu", video: "assets/video/persona.mp4",   poster: "assets/video/persona.jpg", duckOnVoice: 0.12 },
    { id: "alma",      name: "Alma gemela", track: "luna", video: "",                           poster: "" },
    { id: "futuro",    name: "Futuro",      track: "distancia", video: "assets/video/futuro.mp4",    poster: "assets/video/futuro.jpg" },
    { id: "final",     name: "Final",       track: "elvis", video: "assets/video/final.mp4",     poster: "assets/video/final.jpg" },
    { id: "resumen",   name: "Resumen",     track: "elvis", video: "assets/video/final.mp4",     poster: "assets/video/final.jpg" },
  ],

  /* ---------- 4. PORTADA ---------- */
  cover: {
    gateTitle: "Un regalo para ti,\nDany",
    gateFrom: "De Gustavo, con todo mi cariño",
    gateButton: "Comenzar experiencia",
    gateHint: "Con sonido 🔊 · desliza hacia abajo para avanzar",
    prepText: "Prepárate",
    kicker: "Pensaste que ya habías visto tu Wrapped…",
    title: "pero faltaba el de nosotros",
    button: "Descubrir nuestro Wrapped",
  },

  /* ---------- 5. NUESTRO TIEMPO (estadísticas narrativas) ----------
     since: fecha de aniversario que dio Gustavo (19 de octubre de 2026). El contador crece solo.
     showTime:false → la pantalla muestra el año en lugar de una hora (no se sabe la hora).
     Cada item usa `perDay` (cifra diaria × días) o un `value` fijo. */
  time: {
    since: "2026-10-19T00:00:00",
    showTime: false,
    where: "y desde entonces la vida suena mejor",
    photo: "assets/img/momento-1.jpg",
    startKicker: "Nuestra historia empezó el",
    daysKicker: "Desde entonces llevamos",
    daysUnit: "días juntos",
    daysNote: "Son {weeks} semanas de abrazos, sonrisas y buenas canciones. Y apenas vamos empezando.",
    items: [
      { lead: "Buen trabajo",    label: "mensajes que nos escribimos",   perDay: 42,   note: "y ninguno me ha parecido de más" },
      { lead: "Wow wow wow",     label: "sonrisas que me regalaste",     perDay: 11,   note: "me las guardé todas" },
      { lead: "Casi sin parar",  label: "abrazos en repetición",         perDay: 3.4,  note: "cada uno nos fue uniendo un poquito más" },
      { lead: "Ah, y también",   label: "veces que tus chinos me distrajeron", perDay: 7,  note: "desde el primer día, y no pienso disculparme" },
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
      { title: "Mirada que detiene todo",     tag: "Subgénero: amor a primera vista",
        photo: "assets/img/genero-1.jpg",
        memory: "Tu pelo suelto, tus chinos y esa mirada seria. La primera vez que te tuve enfrente todo mi ser se detuvo, y todavía me pasa." },
      { title: "Uniforme con estilo",         tag: "Pop de todos los días",
        photo: "assets/img/genero-2.jpg",
        memory: "Hasta en un día largo de trabajo te ves increíble. Admiro lo que haces y la fuerza con la que lo haces." },
      { title: "Navidad en equipo",           tag: "Edición suéter navideño",
        photo: "assets/img/genero-3.jpg",
        memory: "Tú con tu suéter y tus calcetas, yo feliz a tu lado. Contigo los días se vuelven inolvidables." },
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
    answerTrack: "amor",             // canción que suena al revelar (clave de `tracks`)
    options: [                       // cover (opcional): portada de la canción; sin portada el quiz usa las fotos
      { title: "Mi Suerte", artist: "Morat", cover: "assets/img/cover-suerte.jpg",
        reaction: "Casi… mi suerte fue encontrarte. Pero hay otra que nos queda todavía mejor." },
      { title: "Amor", artist: "Los Gemelos de Sinaloa", cover: "assets/img/cover-amor.jpg",
        reaction: "¡Esa mera! Lo dice todo desde el título ❤️" },
      { title: "Solamente Tú", artist: "Pablo Alborán", cover: "assets/img/cover-tu.jpg",
        reaction: "Solamente tú, eso sí es cierto. Pero no, no es esta 😉" },
    ],
    revealKicker: "La canción que elegí para nosotros",
    revealText: "Porque cada vez que suena pienso en ti: en tus abrazos, en tu sonrisa y en cómo el destino quiso juntarnos.",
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
      { rank: 1, title: "Abrazados frente al árbol",  sub: "Reproducido 142 veces en mi cabeza",
        media: "assets/img/momento-1.jpg", video: "assets/video/momento-1.mp4", poster: "assets/video/momento-1.jpg", anim: "flip",
        story: "Un árbol enorme, mil luces y yo solo podía pensar en lo bien que se siente abrazarte." },
      { rank: 2, title: "Tú y yo, bien navideños",    sub: "Reproducido 97 veces",
        media: "assets/img/momento-2.jpg", video: "assets/video/momento-2.mp4", poster: "assets/video/momento-2.jpg", anim: "vinyl",
        story: "Tu suéter, mi sonrisa y nosotros dos juntitos. De esas fotos que uno vuelve a ver sin darse cuenta." },
      { rank: 3, title: "Sonrisas en el camino",      sub: "Reproducido 63 veces",
        media: "assets/img/momento-3.jpg", video: "assets/video/momento-3.mp4", poster: "assets/video/momento-3.jpg", anim: "drop",
        story: "Lentes rosas, un rayito de sol y una sonrisa coladita desde atrás. Así se ve un buen día." },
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
      { rank: 5, title: "Lista para salir",          sub: "Foto frente al espejo",  note: "La miré en *38* días diferentes.",
        photo: "assets/img/plan-2.jpg",       pos: "50% 30%" },
      { rank: 4, title: "Gorrito con estilo",        sub: "Un día de trabajo",      note: "Nadie lo lleva *mejor* que tú.",
        photo: "assets/img/quiz-intro.jpg",   pos: "50% 30%" },
      { rank: 3, title: "Esos chinos",               sub: "Mi parte favorita",      note: "Culpables de que *todo* se detuviera.",
        photo: "assets/img/persona.jpg",      pos: "50% 15%" },
      { rank: 2, title: "Nuestra Navidad",           sub: "Frente al árbol",        note: "La abrí en las primeras horas después de tomarla.",
        photo: "assets/img/momento-1.jpg",    pos: "50% 40%" },
      { rank: 1, title: "Siempre a tu lado",         sub: "Nuestra foto favorita",  note: "La miré durante *225* minutos.",
        photo: "assets/img/momento-2.jpg",    pos: "50% 30%" },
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
    phrase: "Contigo, siempre inolvidable",
    names: "",                       // vacío = "Daniela & Gustavo" (to & from)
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
    dedicationTitle: "Para ti, Dany",
    dedication: "Dany, gracias por dejarme conocer a la hermosa persona que llevas dentro. Con paciencia, cariño y tiempo, aquí sigo: escuchándote siempre.",
    signature: "— Gustavo",
  },

  /* ---------- 10b. ALMA GEMELA (globo que gira hasta un lugar) ----------
     Un globo en «mapa de calor» gira por el mundo → «Tu alma gemela está muy cerca, en el…» con el lugar y cuatro datos. Es un recurso narrativo: place + lat/lon en grados (el globo aterriza ahí). */
  soul: {
    introTitle: "No entres en pánico, pero tienes un alma gemela",
    introSub: "En términos musicales.",
    lead: "Tu alma gemela está muy cerca, en el",
    place: "Estado de México",
    lat: 19.2826, lon: -99.6557,      // Toluca (capital del Estado de México); el cliente no dio ciudad
    facts: [
      { label: "Compatibilidad",       value: "100 %" },
      { label: "Canción favorita",     value: "Amor" },
      { label: "Suele escuchar",       value: "Los Gemelos de Sinaloa" },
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
      { id: "navidad", title: "Otra Navidad juntos", tag: "Nueva temporada · diciembre de 2027",
        cover: "assets/img/plan-1.jpg",
        invite: "Próximamente: otra Navidad juntos",
        detail: "Otro árbol, otro abrazo y otra foto para la colección. Tú eliges el suéter; yo pongo la sonrisa.",
        short: "Otra Navidad juntos" },
      { id: "cita", title: "Una cita sin prisa", tag: "Sencillo inédito · cuando quieras",
        cover: "assets/img/plan-2.jpg",
        invite: "Próximamente: una cita sin prisa",
        detail: "Tú y yo, a tu manera, a mi manera o a nuestra manera. Con tiempo para platicar y para seguir conociéndonos.",
        short: "Una cita sin prisa" },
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
    closing: "Contigo los días se vuelven inolvidables.",
    cardsHint: "Desliza para descubrir más…",
    endTitle: "Todavía falta una pista",
    endText: "Hay una canción oculta que solo escucha quien llegó hasta el final.",
    photos: ["assets/img/final-1.jpg", "assets/img/final-2.jpg"],
    downloadLabel: "Descargar portada",
    shareLabel: "Compartir",
    restartLabel: "Volver a empezar",
    hiddenButton: "¿Una canción más?",
    hidden: {
      track: "amor",
      title: "Pista oculta",
      video: "assets/video/mensaje-final.mp4",  // video que se ve al desbloquearla (mudo y en bucle; con sonido propio: videoSound: true)
      videoSound: false,
      poster: "assets/video/mensaje-final.jpg",
      // mensaje escrito por Gustavo; solo se corrigió ortografía y puntuación
      letter: "Dany:\n\nSabes, creo que hay momentos que marcan un momento, un instante o tu vida. Desde el primer momento en que te vi frente a mí, con tu pelo suelto, tus chinos y tu mirada seria, sentí que todo mi ser se detuvo. Ese momento fue tan mágico, porque sin conocernos sentí lo especial que ibas a ser para mí.\n\n¿Cómo nos unimos? Pues el destino así lo quiso, con cada detalle, cada problema que me contabas, con cada abrazo que sentía, con cada sonrisa que me regalabas.\n\nTú me enseñaste cómo te debo de querer. Siempre me lo has dicho: soy una persona muy especial, y yo contrarresto todo eso con paciencia, amor, cariño y tiempo.\n\nSigo agradeciendo el momento en que tú me diste la oportunidad de conocer esa hermosa persona que llevas dentro. Sé los límites que te has puesto y no se ha podido explorar la verdadera Dany, pero soy consciente que con tiempo, paciencia y mucho amor lo voy a lograr.\n\nNo estoy contigo para destruir, es lo que menos quiero. Estoy aquí para construir a tu lado, a tu manera y también, ¿por qué no?, a nuestra manera, porque contigo las cosas se vuelven más fáciles, los momentos se vuelven increíbles y los días se vuelven inolvidables.\n\nTe quiero mucho.\n\nGustavo",
    },
  },
};
