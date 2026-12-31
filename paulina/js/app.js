/* Nuestro Wrapped · motor de la experiencia (lee todo de js/config.js)
   Navegación: scroll vertical a pantalla completa con snap (como las historias del video de referencia).
   Pantallas «auto» avanzan solas con la línea de progreso; las interactivas esperan con el botón «Siguiente». */
(function () {
  const WR = window.WRAPPED;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const app = $("#app"), screensEl = $("#screens");
  const h = s => String(s == null ? "" : s).replace(/\n/g, "<br>");
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const mq = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  const setReduce = () => app.classList.toggle("reduce", !!mq.matches);
  setReduce(); mq.addEventListener && mq.addEventListener("change", setReduce);
  const reduced = () => !!mq.matches;
  const fmt = n => Math.round(n).toLocaleString("es-MX");
  const em = s => h(s).replace(/\*([^*]+)\*/g, "<em>$1</em>");

  Music.init(WR);

  /* ---------- estado ---------- */
  const fresh = () => ({ genreSeen: new Set(), lastGenre: 0, momentsSeen: new Set(), albumSeen: new Set(), quizPick: -1, quizRevealed: false, booth: false, boothStrip: "", voice: false, soul: false, plan: -1, hidden: false });
  let S = fresh();
  let cur = -1, furthest = 0, started = false;
  const built = {};          // pantallas construidas
  let boothCtl = null, coverCanvas = null;

  /* ---------- datos del tiempo juntos ---------- */
  const MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  function timeInfo() {
    const T = WR.time, d0 = new Date(T.since), now = new Date();
    // until (opcional): los días dejan de contar en esa fecha · date (opcional): la fecha que se ve en la pantalla «fecha» (si no, since)
    const end = T.until && new Date(T.until) < now ? new Date(T.until) : now;
    const days = Math.max(0, Math.floor((end - d0) / 864e5));
    const ds = T.date ? new Date(T.date) : d0;
    const hh = ds.getHours(), mm = String(ds.getMinutes()).padStart(2, "0");
    const time = `${hh % 12 || 12}:${mm} ${hh >= 12 ? "p. m." : "a. m."}`;
    return { d0, days, weeks: Math.floor(days / 7), rest: days % 7, day: ds.getDate(), month: MONTHS[ds.getMonth()], year: ds.getFullYear(), time };
  }

  /* ---------- utilidades de UI ---------- */
  const toastEl = $("#toast"); let toastT;
  function toast(msg) { toastEl.textContent = msg; toastEl.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("show"), 2400); }

  const IC = {
    play: `<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>`,
    tri: `<svg class="tri" viewBox="0 0 24 24"><path d="M7 4.500v15l13-7.500z" fill="currentColor"/></svg><svg class="chk" viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    heart: `<svg viewBox="0 0 24 24"><path d="M12 21s-8-5.200-8-11a4.500 4.500 0 018-2.800A4.500 4.500 0 0120 10c0 5.800-8 11-8 11z" fill="currentColor"/></svg>`,
    share: `<svg viewBox="0 0 24 24"><path d="M12 15.500V4.500M7.500 8.500L12 4l4.500 4.500M5.500 12.500v6.500h13v-6.500" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  };
  const chromeSrc = k => `assets/fx/chrome-${k}.webp`;
  function rng(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
  const KINDS = ["heart", "spark", "flower", "ring", "bolt", "note", "disc"];
  /** objetos cromados flotantes; `zones`: franjas verticales (% de la altura) y lado donde pueden aparecer */
  function deco(seed, kinds, n, zones, size) {
    const r = rng(seed * 3 + 7); let out = "";
    const list = kinds && kinds.length ? kinds : KINDS;
    const Z = zones && zones.length ? zones : [[11, 22], [72, 86, "right"]];
    const sz = size || [15, 14];
    for (let i = 0; i < (n || 4); i++) {
      const k = list[i % list.length], z = Z[i % Z.length], s = sz[0] + r() * sz[1], side = z[2] || (r() < .5 ? "left" : "right");
      out += `<span class="deco${r() < .4 ? " still" : ""}" style="--s:${s.toFixed(1)};--t:${(5 + r() * 6).toFixed(1)}s;--dl:${(-r() * 5).toFixed(1)}s;--r:${(r() * 60 - 30).toFixed(0)}deg;--sp:${(26 + r() * 26).toFixed(0)}s;${side}:calc(var(--u)*${(-6 + r() * 10).toFixed(1)});top:${(z[0] + r() * (z[1] - z[0])).toFixed(0)}%"><img src="${chromeSrc(k)}" alt="" onerror="this.parentNode.remove()"></span>`;
    }
    return `<div class="deco-layer" aria-hidden="true">${out}</div>`;
  }
  /** monta un efecto térmico como primer hijo de la pantalla */
  function addFx(el, preset, over) {
    const wrap = document.createElement("div"); wrap.className = "fxw"; wrap.setAttribute("aria-hidden", "true");
    const cv = document.createElement("canvas"); cv.className = "fx" + (/^arcs/.test(preset) ? " arcs" : "");
    wrap.appendChild(cv); el.insertBefore(wrap, el.firstChild);
    window.FX && FX.mount(cv, preset, over);
    return cv;
  }

  /* ajusta el tamaño del texto enorme para que nunca se corte en pantallas estrechas */
  function fit(root) {
    $$(".fit", root || document).forEach(el => {
      if (!el.clientWidth) return;
      el.style.transition = "none"; el.style.fontSize = "";   // sin transición: con «reducir movimiento» el tamaño cambiaría tarde y la medida saldría mal
      const counts = $$(".count", el); counts.forEach(c => { c._t = c.textContent; c.textContent = fmt(+c.dataset.to); });
      const base = parseFloat(getComputedStyle(el).fontSize); let fs = base, g = 0;
      while (el.scrollWidth > el.clientWidth + 1 && fs > base * 0.3 && g++ < 50) { fs *= 0.95; el.style.fontSize = fs.toFixed(1) + "px"; }
      counts.forEach(c => { c.textContent = c._t; });
    });
  }
  const fitAll = () => Object.values(built).forEach(el => fit(el));
  window.addEventListener("resize", () => { clearTimeout(fitAll._t); fitAll._t = setTimeout(fitAll, 120); });
  window.addEventListener("load", () => fitAll());   // si la primera medida salió antes de tener estilos o tipografías, se corrige

  /* contadores animados */
  function runCounters(el) {
    $$(".count", el).forEach(c => {
      const to = +c.dataset.to, delay = +(c.dataset.delay || 0), dur = +(c.dataset.dur || 1800);
      cancelAnimationFrame(c._raf);
      const put = v => { c.textContent = fmt(v); };
      if (reduced()) return put(to);
      put(0); const t0 = performance.now() + delay;
      const step = t => { const k = Math.max(0, Math.min(1, (t - t0) / dur)); put(to * (1 - Math.pow(1 - k, 4))); if (k < 1) c._raf = requestAnimationFrame(step); };
      c._raf = requestAnimationFrame(step);
    });
  }
  function resetCounters(el) { $$(".count", el).forEach(c => { cancelAnimationFrame(c._raf); c.textContent = "0"; }); }

  /* hoja modal */
  const sheetWrap = $("#sheet"), sheetBody = $("#sheetBody"); let sheetClose = null;
  function openSheet(html, anim, onClose) {
    closeSheet(true);
    sheetBody.className = "sheet anim-" + (anim || "up");
    sheetBody.innerHTML = `<button class="close" data-close aria-label="Cerrar"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button>` + html;
    sheetWrap.hidden = false; sheetWrap.setAttribute("aria-hidden", "false"); sheetWrap.classList.remove("closing");
    sheetBody.scrollTop = 0; sheetClose = onClose || null; pauseTimer();
    const f = sheetBody.querySelector("button:not(.close),.close"); f && f.focus({ preventScroll: true });
    return sheetBody;
  }
  function closeSheet(instant) {
    if (sheetWrap.hidden) return;
    const fin = () => { sheetWrap.hidden = true; sheetWrap.setAttribute("aria-hidden", "true"); sheetBody.innerHTML = ""; sheetWrap.classList.remove("closing"); const c = sheetClose; sheetClose = null; c && c(); resumeTimer(); };
    if (instant || reduced()) return fin();
    sheetWrap.classList.add("closing"); sheetBody.classList.remove("anim-up", "anim-flip", "anim-vinyl", "anim-drop"); sheetBody.classList.add("closing");
    setTimeout(fin, 340);
  }
  sheetWrap.addEventListener("click", e => { if (e.target.closest("[data-close]")) { Sfx.tap(); closeSheet(); } });

  function confetti() {
    if (reduced()) return;
    const box = document.createElement("div"); box.className = "confetti"; app.appendChild(box);
    const cols = ["#cfe86e", "#9b96f5", "#f0888f", "#48bfc9", "#fcbf5f", "#ffffff"];
    for (let i = 0; i < 46; i++) {
      const p = document.createElement("i");
      p.style.left = Math.random() * 100 + "%"; p.style.background = cols[i % cols.length];
      p.style.animationDelay = Math.random() * 0.9 + "s"; p.style.animationDuration = 2.4 + Math.random() * 1.8 + "s";
      p.style.transform = `rotate(${Math.random() * 360}deg)`; box.appendChild(p);
    }
    setTimeout(() => box.remove(), 5200);
  }

  /* ---------- música: píldora y controles ---------- */
  const pill = $("#pill"), pillText = $("#pillText"), pillCover = $("#pillCover"), btnPlay = $("#btnPlay"), btnMute = $("#btnMute");
  /* como en el video: arriba va el logotipo y la píldora «canción · artista» aparece en las pantallas con música destacada,
     unos segundos cuando cambia la canción, y siempre que la música esté en pausa (para poder reanudarla) */
  let mState = { track: null, paused: false, muted: false }, lastKey = null, pillUntil = 0, pillT = 0;
  function renderPill() {
    const d = sc[cur], st = mState, t = st.track;
    const show = st.blocked || (!!t && ((d && d.pill) || st.paused || performance.now() < pillUntil));
    pill.classList.toggle("show", show);
  }
  Music.onChange(st => {
    mState = st; const t = st.track;
    const key = t ? t.title : null;
    if (key && key !== lastKey) { pillUntil = performance.now() + 4200; clearTimeout(pillT); pillT = setTimeout(renderPill, 4300); }
    lastKey = key;
    pill.classList.toggle("is-paused", st.paused);
    pill.classList.toggle("is-muted", st.muted);
    pillText.innerHTML = st.blocked ? `<b>Toca aquí para activar el sonido</b>` : t ? `<b>${t.title}</b> · ${t.artist}` : `<b>${WR.brand}</b> · Nuestro Wrapped`;
    btnPlay.setAttribute("aria-label", st.paused ? "Reanudar música" : "Pausar música");
    btnMute.classList.toggle("muted", st.muted);
    btnMute.setAttribute("aria-label", st.muted ? "Activar sonido" : "Silenciar");
    renderPill();
  });
  btnPlay.addEventListener("click", () => {
    if (mState.blocked) { Music.kick(); return toast("Activando el sonido…"); }     // el navegador pidió un toque para dejar sonar la música
    Music.toggle(); toast(Music.paused ? "Música en pausa" : "Música reanudada");
  });
  btnMute.addEventListener("click", () => { Music.toggleMute(); toast(Music.muted ? "Sonido silenciado" : "Sonido activado"); });

  const SEC = id => WR.sections.findIndex(s => s.id === id);
  /* música: NUNCA hay silencio. Una sección sin `track` sigue con la canción de la anterior, y el quiz (que revela su canción al
     contestar) mantiene antes la canción anterior, más baja, como fondo de suspenso. */
  function secTrack(i) {
    for (let k = i; k >= 0; k--) { const s = WR.sections[k]; if (s && s.track) return { key: s.track, startAt: s.startAt }; }
    return null;
  }
  function sectionMusic(secIdx) {
    const sec = WR.sections[secIdx];
    if (!sec) return;
    if (S.hidden && secIdx === WR.sections.length - 1 && WR.final.hidden.track) return Music.play(WR.final.hidden.track);
    let t, bed = 1;
    if (sec.trackOn === "reveal") {
      if (S.quizRevealed) t = { key: WR.quiz.answerTrack };
      else { t = secTrack(secIdx - 1); bed = sec.bed != null ? sec.bed : 0.4; }
    } else t = secTrack(secIdx);
    if (!t || !t.key) return;
    Music.play(t.key, { startAt: t.startAt, bed });
  }
  /** deja cargada la canción que viene, para que el cambio sea inmediato */
  function hintNext(secIdx) {
    const cur = WR.sections[secIdx], nx = WR.sections[secIdx + 1];
    let key, startAt;
    if (cur && cur.trackOn === "reveal" && !S.quizRevealed) key = WR.quiz.answerTrack;
    else if (nx) { key = nx.trackOn === "reveal" ? WR.quiz.answerTrack : nx.track; startAt = nx.trackOn === "reveal" ? undefined : nx.startAt; }
    else if (WR.final.hidden && WR.final.hidden.track) key = WR.final.hidden.track;
    if (key) Music.hint(key, startAt != null ? { startAt } : undefined);
  }

  /* ---------- video de fondo: escenario fijo detrás de las pantallas, con fundido al cambiar de sección ----------
     Una sola copia del video por sección (no uno por pantalla): al deslizar dentro de la sección el video sigue sin cortarse.
     Solo funciona con `videoBackground: true` en config.js (por defecto está apagado y el fondo es el de arcos y listones de js/fx.js).
     Si el video falta o no puede reproducirse queda la imagen de portada (poster); sin `video` la sección usa el fondo de siempre. */
  const vstage = $("#vstage"), vEls = $$("video", vstage); let vSlot = 0, vSrc = "";
  const saveData = () => !!(navigator.connection && navigator.connection.saveData);
  vEls.forEach(v => { v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.controls = false; v.disablePictureInPicture = true; v.setAttribute("webkit-playsinline", ""); });
  function playStage(v) { if (!v || !v.getAttribute("src") || reduced() || saveData() || document.hidden) return; const p = v.play(); p && p.catch && p.catch(() => {}); }
  /* Safari/iPhone no reproduce un video si el hosting no entiende peticiones Range (o si la descarga se atasca). Los videos son clips de
     ~1–2 MB: en ese caso se bajan completos y se reproducen desde memoria (misma idea que con la música). */
  const vBlobs = {};
  function getBlob(u) {
    if (!vBlobs[u]) vBlobs[u] = (window.fetch && window.URL ? fetch(u).then(r => r.ok ? r.blob() : Promise.reject(r.status)).then(b => URL.createObjectURL(b)) : Promise.reject("sin fetch"))
      .catch(e => { delete vBlobs[u]; throw e; });
    return vBlobs[u];
  }
  function viaBlob(v) {
    const u = v.dataset.u; if (!u || v.dataset.b === "1") return;
    v.dataset.b = "1";
    getBlob(u).then(b => {
      if (v.dataset.u !== u) return;
      v.src = b; try { v.load(); } catch (e) {}
      if (v.classList.contains("on")) playStage(v);
    }).catch(() => {});
  }
  vEls.forEach(v => v.addEventListener("error", () => viaBlob(v)));
  /** la sección con su video de fondo, solo si `videoBackground` está activo (por defecto el fondo es el de arcos y listones) */
  const sectionVideo = i => { const s = WR.sections[i]; return WR.videoBackground && s && s.video ? s : null; };
  function stageVideo(secIdx) {
    const sec = sectionVideo(secIdx), src = sec ? sec.video : "";
    app.classList.toggle("vid", !!src);
    if (!src) { vSrc = ""; setTimeout(() => { if (!vSrc) vEls.forEach(v => { v.classList.remove("on"); try { v.pause(); } catch (e) {} }); }, 900); return; }
    if (src === vSrc) return;
    vSrc = src;
    const nv = vEls[1 - vSlot], ov = vEls[vSlot]; vSlot = 1 - vSlot;
    nv.poster = sec.poster || ""; nv.style.backgroundImage = sec.poster ? `url("${sec.poster}")` : "none";
    nv.dataset.u = src; nv.dataset.b = "0";
    if (Music.rangeOk === false) { nv.removeAttribute("src"); try { nv.load(); } catch (e) {} viaBlob(nv); }   // ya sabemos que no hay Range: directo a memoria
    else {
      nv.src = src; try { nv.load(); } catch (e) {}
      setTimeout(() => { if (nv.dataset.u === src && nv.readyState < 2 && !reduced() && !saveData()) viaBlob(nv); }, 7000);   // si a los 7 s no ha arrancado, copia local
    }
    nv.classList.add("on"); ov.classList.remove("on");
    playStage(nv);
    setTimeout(() => { if (vEls[vSlot] !== ov) try { ov.pause(); } catch (e) {} }, 1300);
  }
  /** iPhone (sobre todo con bajo consumo) exige un toque para iniciar CADA <video>, igual que el audio: con el primer toque se habilitan
      los dos del escenario y luego se reutilizan cambiándoles el archivo. */
  function unlockStage() {
    if (!WR.videoBackground || reduced() || saveData() || vEls.every(v => v.dataset.k === "1")) return;
    const cur = vEls[vSlot], u = cur.getAttribute("src");
    vEls.forEach(v => {
      if (v.dataset.k === "1") return;
      if (!v.getAttribute("src")) { if (!u) return; v.src = u; try { v.load(); } catch (e) {} }     // el que está libre toma el mismo video, solo para quedar habilitado
      v.dataset.k = "1";
      const p = v.play();
      if (p && p.then) p.then(() => { if (!v.classList.contains("on")) v.pause(); }, () => { v.dataset.k = "0"; });
    });
  }
  ["click", "touchend", "keydown"].forEach(ev => document.addEventListener(ev, unlockStage, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", () => { if (document.hidden) vEls.forEach(v => { try { v.pause(); } catch (e) {} }); else playStage(vEls[vSlot]); });

  /* imágenes disponibles (para el muro de portadas) */
  function allImages() {
    const L = [];
    Object.values(WR.tracks).forEach(t => t.cover && L.push(t.cover));
    WR.genre.items.forEach(g => g.photo && L.push(g.photo));
    WR.moments.items.forEach(m => m.media && L.push(m.media));
    ((WR.albums && WR.albums.items) || []).forEach(a => a.photo && L.push(a.photo));
    WR.future.plans.forEach(p => p.cover && L.push(p.cover));
    (WR.booth.photos || []).forEach(p => p && L.push(p));
    (WR.final.photos || []).forEach(p => p && L.push(p));
    return L;
  }

  /* ---------- definición de pantallas ---------- */
  const sc = [];
  const skipTap = e => e.target.closest("button,a,input,video,.car,.row,.opt,.plan,.pack,.pcard");
  const tapNext = el => el.addEventListener("click", e => { if (!skipTap(e)) next(); });

  /** pantalla de texto: [lead] + titular + subtítulo, con arte térmico */
  function textScreen(id, sec, tone, auto, cfg, fx) {
    return {
      sec, id, auto, tone,
      build(el) {
        const c = typeof cfg === "function" ? cfg() : cfg;
        el.innerHTML = `${c.lead ? `<div class="w-lead a" style="--d:0">${h(c.lead)}</div>` : ""}
          <div class="w-head ${c.big ? "l" : ""} a" style="--d:1;${c.lead ? "margin-top:calc(var(--u)*3)" : ""}">${h(c.head)}</div>
          ${c.sub ? `<div class="w-sub a" style="--d:3;margin-top:calc(var(--u)*4)">${h(c.sub)}</div>` : ""}`;
        fx && addFx(el, fx[0], fx[1]);
        tapNext(el);
      },
    };
  }

  /** video dentro de una hoja: mudo y en bucle (de ejemplo) o, si trae sonido propio, con controles y la música baja mientras suena */
  function wireVideo(v, withSound, fallbackImg) {
    if (!v) return;
    v.muted = !withSound; v.defaultMuted = !withSound; v.playsInline = true;
    if (!withSound) { const p = v.play(); p && p.catch && p.catch(() => {}); }
    else {
      v.addEventListener("play", () => Music.setDuck(.25));        // iPhone no baja el volumen: ahí la música se pausa mientras dura el video
      v.addEventListener("pause", () => Music.setDuck(1)); v.addEventListener("ended", () => Music.setDuck(1));
    }
    const giveUp = () => { const box = v.parentNode; if (box) box.innerHTML = `<img src="${fallbackImg || ""}" alt="" onerror="this.style.display='none'">`; Music.setDuck(1); };
    v.addEventListener("error", () => {
      const u = v.getAttribute("src");
      if (!u || /^blob:/.test(u) || v.dataset.b === "1") return giveUp();
      v.dataset.b = "1";                                              // primero se intenta desde memoria (hosting sin Range / Safari); si tampoco, queda la foto
      getBlob(u).then(b => { v.src = b; try { v.load(); } catch (e) {} if (!withSound) { const p = v.play(); p && p.catch && p.catch(() => {}); } }).catch(giveUp);
    });
  }

  /* 1. Portada: arcos térmicos + logotipo (con botón para activar el sonido) */
  sc.push({
    sec: 0, id: "cover", mode: "none", tone: "purple",
    build(el) {
      const C = WR.cover;
      el.innerHTML = `<div class="gate" id="gate">
          <div class="orb pop" style="--d:0">${IC.heart}</div>
          <div class="w-head l a" style="--d:2">${h(C.gateTitle)}</div>
          ${C.gateFrom ? `<div class="gate-from a" style="--d:3">${h(C.gateFrom)}</div>` : ""}
          <button class="btn big a" id="btnStart" style="--d:4">▶ ${h(C.gateButton)}</button>
          <div class="small a" style="--d:5">${h(C.gateHint)}</div>
          ${WR.demo && WR.demo.enabled ? `<div class="demo-pill a" style="--d:6">${h(WR.demo.label)}</div>` : ""}
        </div>`;
      addFx(el, "arcs");
      $("#btnStart", el).addEventListener("click", () => {
        Music.unlock(); Sfx.pop();
        const first = !started; started = true; screensEl.classList.remove("locked");
        $("#top").hidden = false; $("#bottom").hidden = false;
        if (first) { sectionMusic(0); hintNext(0); }
        updateUI(); scrollToIdx(1);
      });
    },
    ready: () => started,
  });
  sc.push({
    sec: 0, id: "prep", auto: 2600, tone: "purple",
    build(el) {
      el.innerHTML = `<div class="w-head l a" style="--d:0">${h(WR.cover.prepText || "Prepárate")}</div>`;
      addFx(el, "arcs"); tapNext(el);
    },
  });
  sc.push({
    sec: 0, id: "hero", mode: "wait", tone: "lime",
    build(el) {
      const C = WR.cover;
      el.innerHTML = `<div class="w-sub a" style="--d:0">${h(C.kicker)}</div>
        <div class="w-head l a" style="--d:1;margin-top:calc(var(--u)*3)">${h(C.title)}</div>
        <div class="hero-name fit pop" style="--d:3;margin:calc(var(--u)*5) 0 calc(var(--u)*7)">${h(WR.to)}</div>
        <button class="btn lime big a" style="--d:5" id="btnDiscover">${h(C.button)}&nbsp;↓</button>
        ${deco(11, ["heart", "spark", "flower"], 3, [[7, 14, "left"], [78, 90, "right"], [60, 70, "left"]], [16, 10])}`;
      addFx(el, "swirlBoth");
      $("#btnDiscover", el).addEventListener("click", () => { Sfx.tap(); next(); });
    },
  });

  /* 2. Nuestro tiempo: fecha, días juntos y cifras (una cifra por pantalla, como en el video) */
  sc.push({
    sec: SEC("tiempo"), id: "time-date", auto: 5400, tone: "coral", vid: "full",
    build(el) {
      const T = WR.time, t = timeInfo();
      el.classList.add("photo");
      el.innerHTML = `${sectionVideo(SEC("tiempo")) ? "" : `<div class="bgimg"><img src="${T.photo}" alt="" onerror="this.style.display='none'"></div>`}
        <div class="date-small a" style="--d:1">${h(T.startKicker)}</div>
        <div class="date-big a" style="--d:2;margin-top:calc(var(--u)*2)">${T.showDay === false ? cap1(t.month) : `${t.day} de ${t.month}`}</div>
        <div class="date-big a" style="--d:3">${T.showDay === false ? "de " + t.year : T.showTime === false ? t.year : t.time}</div>
        ${T.where ? `<div class="date-small a" style="--d:4;margin-top:calc(var(--u)*3);opacity:.9">${h(T.where)}</div>` : ""}`;
      tapNext(el);
    },
  });
  sc.push({
    sec: SEC("tiempo"), id: "time-days", auto: 6600, tone: "teal",
    build(el) {
      const T = WR.time, t = timeInfo();
      el.innerHTML = `<div class="w-lead a" style="--d:0">${h(T.daysKicker)}</div>
        <div class="w-num fit" style="margin:calc(var(--u)*2) 0 calc(var(--u)*1)"><span class="count" data-to="${t.days}" data-dur="2400" data-delay="300">0</span></div>
        <div class="w-unit a" style="--d:2">${h(T.daysUnit)}</div>
        <div class="w-sub a" style="--d:4;margin-top:calc(var(--u)*5)">${h(T.daysNote.replace("{weeks}", fmt(t.weeks)).replace("{rest}", t.rest).replace("{days}", fmt(t.days)))}</div>`;
      addFx(el, "swirlBR"); tapNext(el);
    },
    enter(el) { runCounters(el); },
    leave(el) { resetCounters(el); },
  });
  const TONES = ["orange", "purple", "lime", "coral"], FXS = ["swirlTL", "swirlBR", "swirlBoth", "swirlTL"];
  WR.time.items.forEach((it, i) => {
    sc.push({
      sec: SEC("cifras"), id: "time-stat" + i, auto: 4800, tone: TONES[i % 4],
      build(el) {
        const t = timeInfo(), v = it.value != null ? it.value : it.perDay * t.days;
        el.innerHTML = `${it.lead ? `<div class="w-lead a" style="--d:0">${h(it.lead)}</div>` : ""}
          <div class="w-num fit" style="margin:calc(var(--u)*3) 0 calc(var(--u)*1)"><span class="count" data-to="${Math.round(v)}" data-dur="${1700 + i * 200}" data-delay="350">0</span></div>
          <div class="w-unit a" style="--d:2">${h(it.label)}</div>
          ${it.note ? `<div class="w-sub a" style="--d:4;margin-top:calc(var(--u)*5)">${h(it.note)}</div>` : ""}`;
        addFx(el, FXS[i % 4]); tapNext(el);
      },
      enter(el) { runCounters(el); },
      leave(el) { resetCounters(el); },
    });
  });

  /* 3. Género */
  sc.push(textScreen("genre-intro", SEC("genero"), "coral", 4800, () => ({ lead: WR.genre.introKicker, head: WR.genre.introTitle, big: true }), ["ribbonsBoth"]));
  sc.push({
    sec: SEC("genero"), id: "genre", pill: true, mode: "wait", tone: "coral", vid: "deep",
    build(el) {
      const G = WR.genre;
      el.innerHTML = `<div class="list-head a" style="--d:0">${h(G.heading)}</div>
        <div class="rows stag" id="rows">${G.items.map((g, i) => `
          <button class="row" data-i="${i}"><span class="n">${i + 1}</span><span class="grow"><span class="tt">${h(g.title)}</span><span class="ss">${h(g.tag)}</span></span><span class="go">${IC.tri}</span></button>`).join("")}
        </div>
        <div class="list-hint a" style="--d:5">${h(G.hint)}</div>`;
      el.classList.add("rib-top"); addFx(el, "ribbonsTop");
      const mark = () => $$(".row", el).forEach(r => r.classList.toggle("seen", S.genreSeen.has(+r.dataset.i)));
      mark();
      el.addEventListener("click", e => {
        const r = e.target.closest(".row"); if (!r) return;
        const i = +r.dataset.i, g = G.items[i]; Sfx.pop();
        S.genreSeen.add(i); S.lastGenre = i; mark();
        openSheet(`<div class="photo-card polaroid"><img src="${g.photo}" alt="" onerror="this.style.display='none'"></div>
          <div class="kicker">#${i + 1} · ${h(g.tag)}</div><div class="title">${h(g.title)}</div><p class="lead">${h(g.memory)}</p>
          <div class="actions"><button class="btn lime" data-close>${S.genreSeen.size >= G.items.length ? "¡Listo! ✓" : "Seguir descubriendo"}</button></div>`, "flip", updateUI);
      });
    },
    ready: () => S.genreSeen.size >= WR.genre.items.length,
    progress: () => S.genreSeen.size / WR.genre.items.length,
  });

  /* 4. Adivina nuestra canción #1 */
  sc.push(textScreen("quiz-intro", SEC("quiz"), "coral", 6200, () => ({ lead: WR.quiz.introKicker, head: WR.quiz.introTitle, sub: WR.quiz.introText, big: true }), ["ribbonsBoth"]));
  sc.push({
    sec: SEC("quiz"), id: "quiz-wall", auto: 3800, tone: "white",
    build(el) {
      el.classList.add("wallscr");
      const imgs = allImages(), tiles = 40, opt = WR.quiz.options.map(o => o.cover).filter(Boolean);
      const litAt = [14, 17, 22];             // casillas cercanas al centro que se iluminan (las 3 opciones)
      let cells = "";
      for (let i = 0; i < tiles; i++) {
        const li = litAt.indexOf(i), src = li >= 0 && opt.length ? opt[li % opt.length] : imgs[(i * 7 + 3) % imgs.length];
        cells += `<i class="${li >= 0 ? "lit" : ""}" style="${li >= 0 ? `--k:${li * 3 + 1};` : ""}background-image:url('${src}')"></i>`;
      }
      el.innerHTML = `<div class="wall" aria-hidden="true">${cells}</div><div class="w-head l wall-text a" style="--d:1">${h(WR.quiz.wallText || "¿Cuál será?")}</div>`;
      tapNext(el);
    },
  });
  sc.push({
    sec: SEC("quiz"), id: "quiz", pill: true, mode: "wait", tone: "coral", vid: "deep",
    build(el) {
      const Q = WR.quiz;
      const reveal = enter => {
        const a = Q.options[Q.answer];
        el.className = "screen in t-coral"; el.classList.toggle("enter", !!enter);
        el.innerHTML = `<div class="reveal ${enter ? "enter" : ""}">
          <div class="nowplaying a" style="--d:0"><span class="eq"><i></i><i></i><i></i></span>Sonando ahora</div>
          <div class="cover-3d">${(a.cover || Q.introPhoto) ? `<img src="${a.cover || Q.introPhoto}" alt="" onerror="this.style.display='none'">` : ""}</div>
          <div class="w-lead a" style="--d:3;margin-top:calc(var(--u)*1)">${h(Q.revealKicker)}</div>
          <div class="w-head l a" style="--d:4">${h(a.title)}</div>
          <div class="kicker a" style="--d:4;color:#fff;font-weight:600">${h(a.artist)}</div>
          <div class="w-sub a" style="--d:6">${h(Q.revealText)}</div></div>`;
        addFx(el, "ribbonsTop");
      };
      const ask = () => {
        el.innerHTML = `<div class="w-head a" style="--d:0;margin-bottom:calc(var(--u)*6)">${h(Q.question)}</div>
          <div class="opts" id="opts">${Q.options.map((o, i) => `<button class="opt a" style="--d:${i + 1}" data-i="${i}">${o.cover ? `<img src="${o.cover}" alt="" onerror="this.style.display='none'">` : ""}<span><b>${h(o.title)}</b><span class="as">${h(o.artist)}</span></span><span class="go">${IC.tri}</span></button>`).join("")}</div>
          <div id="fb" style="width:100%"></div>`;
        addFx(el, "swirlBR");
        $("#opts", el).addEventListener("click", e => {
          const b = e.target.closest(".opt"); if (!b) return;
          const i = +b.dataset.i; S.quizPick = i; Sfx.pop();
          b.classList.add("picked"); $("#opts", el).classList.add("locked");
          const o = Q.options[i];
          $("#fb", el).innerHTML = `<div class="bubble">${h((Q.wrongPrefix || "") + o.reaction)}</div>
            <div style="margin-top:calc(var(--u)*5)"><button class="btn lime" id="btnReveal">▶ Ver la canción elegida</button></div>`;
          $("#btnReveal", el).addEventListener("click", () => {
            S.quizRevealed = true; Sfx.unlock(); sectionMusic(SEC("quiz")); hintNext(SEC("quiz")); reveal(true); updateUI(); confetti();
          });
          updateUI();
        });
      };
      S.quizRevealed ? reveal(false) : ask();
    },
    ready: () => S.quizRevealed,
    progress: () => S.quizRevealed ? 1 : S.quizPick >= 0 ? .6 : 0,
  });

  /* 5. Momentos en repetición: primero las fotos que se deslizan (si hay `albums` en config.js; si no, la portada fija de siempre) y luego «Tus top momentos». */
  const AL = WR.albums && (WR.albums.items || []).length ? WR.albums : null;
  if (!AL) sc.push({
    sec: SEC("momentos"), id: "moments-intro", auto: 5200, tone: "purple",
    build(el) {
      const M = WR.moments, ph = M.items.slice(0, 3);
      el.innerHTML = `<div class="glow"></div>
        <div class="stack" aria-hidden="true">${ph.map(m => `<div class="sc"><img src="${m.media}" alt="" onerror="this.style.display='none'"></div>`).join("")}<div class="sc cap"><b>${h(WR.year)}</b></div></div>
        <div class="w-head a" style="--d:2">${h(M.introTitle)}</div>
        <div class="w-sub a" style="--d:3;margin-top:calc(var(--u)*3)">${h(M.introKicker)}</div>`;
      tapNext(el);
    },
  });
  /* Nuestras fotos: una pila de «álbumes» cuadrados que se deslizan (como en el video de referencia, pero con fotos de la pareja).
     Es la PRIMERA pantalla de «Nuestros momentos en repetición» (misma sección y misma canción). La portada lleva el año y el título de la
     sección; después van las fotos de la #5 a la #1, con su título, fecha y una frase. Se arrastra con el dedo o el ratón, se toca para
     pasar a la siguiente, tiene flechas y avanza sola al entrar (hasta que la persona la toca). */
  if (AL) sc.push({
    sec: SEC("momentos"), id: "moments-intro", pill: true, mode: "wait", tone: "purple", vid: "deep",
    build(el) {
      const A = AL, items = A.items || [], n = items.length + 1, TH = 56;        // portada + fotos; TH = px de arrastre para cambiar de foto
      let k = 0, drag = null, auto = 0;
      el.classList.add("albums");
      const arrow = d => `<button class="alb-arrow" data-dir="${d}" aria-label="${d < 0 ? "Foto anterior" : "Foto siguiente"}"><svg viewBox="0 0 24 24"><path d="${d < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
      el.innerHTML = `<div class="glow"></div>
        <div class="alb-stage pop" id="albStage" data-noswipe role="group" aria-roledescription="carrusel" aria-label="${h(String(A.title).replace(/\*/g, ""))}" style="--d:0">
          <div class="ac cover"><b>${h(WR.year)}</b></div>
          ${items.map(it => `<div class="ac"><img src="${it.photo}" alt=""${it.pos ? ` style="object-position:${it.pos}"` : ""} draggable="false" onerror="this.style.display='none'"></div>`).join("")}
        </div>
        <div class="alb-row a" style="--d:2">${arrow(-1)}<div class="alb-mid" id="albMid"></div>${arrow(1)}</div>
        <div class="alb-info a" style="--d:3" aria-live="polite"><div class="ai" id="albI"></div></div>
        <button class="share-pill" id="albShare">${IC.share}<span>${h(A.shareLabel)}</span></button>`;
      addFx(el, "arcsRainbow");
      const stage = $("#albStage", el), cards = $$(".ac", stage), mid = $("#albMid", el), info = $("#albI", el), share = $("#albShare", el), [bPrev, bNext] = $$(".alb-arrow", el);
      const infoHTML = i => {
        if (i === 0) return `<div class="ai-t big">${h(WR.moments.introTitle)}</div><div class="ai-s">${em(A.title)} ${h(A.text)}</div>`;
        const it = items[i - 1], rank = it.rank != null ? it.rank : n - i;
        return `<div class="ai-k">${h(i === n - 1 ? A.topLabel : String(A.rankLabel || "#{rank}").replace("{rank}", rank))}</div><div class="ai-t">${h(it.title)}</div><div class="ai-m">${h(it.sub)}</div><div class="ai-s">${em(it.note)}</div>`;
      };
      const render = anim => {
        cards.forEach((c, i) => { const d = i - k; c.dataset.d = d < 0 ? -1 : Math.min(d, 3); c.setAttribute("aria-hidden", d === 0 ? "false" : "true"); });
        mid.innerHTML = k === 0 ? `<span class="alb-hint">${h(A.hint)}</span>` : `<span class="dots alb-dots">${cards.map((_, i) => `<i class="${i === k ? "on" : ""}"></i>`).join("")}</span>`;
        info.innerHTML = infoHTML(k);
        if (anim) { info.classList.remove("swap"); void info.offsetWidth; info.classList.add("swap"); }
        bPrev.disabled = k === 0; bNext.disabled = k === n - 1;
        share.classList.toggle("show", k === n - 1);
        if (k > 0) S.albumSeen.add(k - 1);
        updateUI();
      };
      const stopAuto = () => { clearTimeout(auto); auto = 0; };
      const go = (to, byUser) => {
        if (byUser) stopAuto();
        to = Math.max(0, Math.min(n - 1, to)); if (to === k) return;
        k = to; render(true);
      };
      const tick = first => {
        stopAuto(); if (k >= n - 1 || reduced()) return;
        auto = setTimeout(() => { go(k + 1); tick(false); }, first ? 2800 : 3800);
      };
      render(false);
      stage.addEventListener("pointerdown", e => {
        if (e.pointerType === "mouse" && e.button) return;
        stopAuto(); drag = { x: e.clientX, id: e.pointerId, dx: 0 };
        stage.classList.add("drag"); cards[k].style.transition = "none";
        try { stage.setPointerCapture(e.pointerId); } catch (err) {}
      });
      stage.addEventListener("pointermove", e => {
        if (!drag || e.pointerId !== drag.id) return;
        drag.dx = e.clientX - drag.x;
        const dx = (k === 0 && drag.dx > 0) || (k === n - 1 && drag.dx < 0) ? drag.dx * .22 : drag.dx;      // en los extremos se siente elástico
        cards[k].style.transform = `translateX(${dx}px) rotate(${(dx * .055).toFixed(2)}deg)`;
      });
      const release = (e, cancel) => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = drag.dx; drag = null; stage.classList.remove("drag");
        const c = cards[k]; c.style.transition = ""; c.style.transform = "";
        if (cancel) return;
        if (dx <= -TH) { Sfx.tap(); go(k + 1, true); }
        else if (dx >= TH) { Sfx.tap(); go(k - 1, true); }
        else if (Math.abs(dx) < 8 && k < n - 1) { Sfx.tap(); go(k + 1, true); }                          // un toque = siguiente foto
      };
      stage.addEventListener("pointerup", e => release(e, false));
      stage.addEventListener("pointercancel", e => release(e, true));
      el.addEventListener("click", e => { const b = e.target.closest(".alb-arrow"); if (b) { Sfx.tap(); go(k + (+b.dataset.dir), true); } });
      share.addEventListener("click", () => { Sfx.tap(); shareStory(String(A.shareText || "{title}").replace("{title}", items.length ? items[items.length - 1].title : "")); });
      el._albums = { start() { if (!reduced() && k === 0 && !S.albumSeen.size) tick(true); }, stop: stopAuto, move(d) { go(k + d, true); } };
    },
    enter(el) { el._albums && el._albums.start(); },
    leave(el) { el._albums && el._albums.stop(); },
    ready: () => S.albumSeen.size >= AL.items.length,
    progress: () => S.albumSeen.size / Math.max(1, AL.items.length),
  });

  sc.push({
    sec: SEC("momentos"), id: "moments", pill: true, mode: "wait", tone: "purple", vid: "deep",
    build(el) {
      const M = WR.moments;
      el.innerHTML = `<div class="glow"></div>
        <div class="list-head a" style="--d:0">${h(M.heading)}</div>
        <div class="rows stag" id="rows" style="margin-top:calc(var(--u)*3)">${M.items.map((m, i) => `<button class="row m" data-i="${i}"><span class="n">${m.rank || i + 1}</span><img class="thumb" src="${m.media}" alt="" onerror="this.style.display='none'"><span class="grow"><span class="tt">${h(m.title)}</span><span class="ss">${h(m.sub)}</span><span class="play">▶ Reproducir recuerdo</span></span><span class="go">${IC.tri}</span></button>`).join("")}</div>
        <div class="list-hint a" style="--d:5">${h(M.hint)}</div>`;
      const mark = () => $$(".row", el).forEach(r => r.classList.toggle("seen", S.momentsSeen.has(+r.dataset.i)));
      mark();
      el.addEventListener("click", e => {
        const t = e.target.closest(".row"); if (!t) return;
        const i = +t.dataset.i, m = M.items[i]; Sfx.pop();
        S.momentsSeen.add(i); mark();
        const variant = m.anim === "vinyl" ? "vinyl" : m.anim === "drop" ? "polaroid" : "";
        const media = m.video
          ? `<div class="photo-card"><video src="${m.video}" poster="${m.poster || m.media}" playsinline preload="auto" ${m.videoSound ? "controls" : "autoplay muted loop"}></video></div>`
          : `<div class="photo-card ${variant}"><img src="${m.media}" alt="" onerror="this.style.display='none'"></div>`;
        const body = openSheet(`${media}<div class="kicker">N.º ${m.rank || i + 1} · ${h(m.sub)}</div><div class="title">${h(m.title)}</div><p class="lead">${h(m.story)}</p>
          <div class="actions"><button class="btn lime" data-close>${S.momentsSeen.size >= M.items.length ? "¡Listo! ✓" : "Siguiente recuerdo"}</button></div>`,
          m.anim || "flip", () => { Music.setDuck(1); updateUI(); });
        wireVideo(body.querySelector("video"), m.videoSound, m.poster || m.media);
      });
    },
    ready: () => S.momentsSeen.size >= WR.moments.items.length,
    progress: () => S.momentsSeen.size / WR.moments.items.length,
  });

  /* 6. Fotomatón */
  sc.push({
    sec: SEC("fotomaton"), id: "booth-intro", auto: 5000, tone: "lav",
    build(el) {
      const B = WR.booth;
      el.innerHTML = `<div class="glow"></div>
        ${deco(5, ["heart", "bolt", "flower", "spark", "ring", "note"], 6, [[10, 24, "left"], [8, 22, "right"], [66, 82, "left"], [70, 86, "right"]], [20, 12])}
        <div class="w-lead a" style="--d:0">${h(B.introKicker)}</div>
        <div class="w-head l a" style="--d:1;margin-top:calc(var(--u)*3)">${h(B.introTitle)}</div>`;
      tapNext(el);
    },
  });
  sc.push({
    sec: SEC("fotomaton"), id: "booth", pill: true, mode: "wait", tone: "coral", vid: "deep",
    build(el) { el.classList.add("booth-screen"); el.innerHTML = '<div class="glow warm"></div>'; },
    enter(el) {
      if (boothCtl) return;
      el.innerHTML = '<div class="glow warm"></div>';
      boothCtl = Booth.create(el, WR, { toast, done(stripDataUrl) { S.booth = true; S.boothStrip = stripDataUrl || S.boothStrip; confetti(); updateUI(); } });
      addFx(el, "swirlBoth", { t0: 2 });
    },
    leave() { /* la cámara solo se usa si el usuario la pidió; se apaga al salir */
      if (boothCtl && !S.booth) { boothCtl.destroy(); boothCtl = null; if (built.booth) built.booth.innerHTML = '<div class="glow warm"></div>'; }
    },
    ready: () => S.booth,
    progress: () => S.booth ? 1 : 0,
  });

  /* 7. Tu persona más escuchada: paquete holográfico → tarjeta coleccionable (nota de voz + dedicatoria) */
  sc.push({
    sec: SEC("persona"), id: "person", pill: true, mode: "wait", tone: "lav", vid: "deep",
    build(el) {
      const P = WR.person, C = P.card || {}, name = C.name || WR.to, sec = WR.sections[SEC("persona")], noVoice = P.voiceNote === false;
      const bars = Array.from({ length: 27 }, (_, k) => `<i style="--k:${k};--h:${(.25 + Math.abs(Math.sin(k * 1.7)) * .75).toFixed(2)}"></i>`).join("");
      el.classList.add("cards");
      el.innerHTML = `<div class="glow"></div>
        <div class="w-sub a" style="--d:0;margin-bottom:calc(var(--u)*5);max-width:calc(var(--u)*80);color:#c9c9d6">${h(P.kicker)}</div>
        <div class="deckbox a ${S.voice ? "open" : ""}" id="deck" style="--d:1">
          <button class="pack" id="pack" aria-label="${h(P.packSub || "Abrir paquete")}">
            <img class="pl" src="${chromeSrc("heart")}" alt="">
            <div class="pt fit">${h(P.packTitle || "Tu\npersona\nprincipal")}</div>
            <div class="pv">WRAPPED${h(WR.year)}</div>
            <div class="pf"><span>${h(P.packSub || "")}</span><span>#1-1</span></div>
          </button>
          <div class="pcard-wrap"><div class="pcard ${S.voice ? "flipped" : ""}" id="pcard">
            <div class="face front">
              <div class="photo"><img src="${P.photo}" alt="" onerror="this.style.display='none'"></div>
              <img class="chrome" style="left:-5%;top:22%;transform:rotate(-16deg)" src="${chromeSrc("heart")}" alt="">
              <img class="chrome" style="right:2%;bottom:16%;width:13%;transform:rotate(14deg)" src="${chromeSrc("spark")}" alt="">
              <div class="nm fit">${h(name)}</div>
              <div class="stats"><div><small>${h((C.statL || {}).label || "")}</small><b>${h((C.statL || {}).value || "")}</b></div><div><small>${h((C.statR || {}).label || "")}</small><b>${h((C.statR || {}).value || "")}</b></div></div>
              <div class="side">WRAPPED${h(WR.year)}</div><div class="tag">${h(C.top || "")}</div><div class="num">${h(C.number || "")}</div>
              ${noVoice ? "" : `<button class="playbtn" id="btnVoice" aria-label="${h(P.playLabel)}"><i>${IC.play}</i>${h(P.playLabel)}</button>
              <div class="vstate" id="vstate" hidden><div class="wave live">${bars}</div><div class="vprog"><i id="vp"></i></div><div class="vtext" id="vt">Reproduciendo…</div></div>`}
            </div>
            <div class="face back">
              <div class="bk">${h(P.dedicationTitle)}</div>
              <div class="bq">${h(P.dedication)}</div>
              <div class="bs">${h(P.signature)}</div>
            </div>
          </div></div>
        </div>
        <div class="deck-hint a" id="deckHint" style="--d:3">${em(S.voice ? "Toca la tarjeta para voltearla" : (P.packHint || "Toca para abrir *crujidos*"))}</div>
        <div class="card-actions" id="cardActions">${S.voice && !noVoice ? `<button class="link" id="btnAgain">↺ Escuchar otra vez</button>` : ""}</div>`;
      const deck = $("#deck", el), pcard = $("#pcard", el), hint = $("#deckHint", el), actions = $("#cardActions", el);
      const open = () => {
        if (deck.classList.contains("open")) return;
        Sfx.crinkle(); deck.classList.add("open");
        hint.innerHTML = em(P.openHint || (noVoice ? "Toca la tarjeta para leer tu dedicatoria" : "Toca el botón para escuchar su nota de voz"));
        setTimeout(() => fit(el), 60);
      };
      $("#pack", el).addEventListener("click", open);
      const again = () => { Sfx.tap(); S.voice = false; pcard.classList.remove("flipped", "voicing"); actions.innerHTML = ""; $("#btnVoice", el).hidden = false; updateUI(); };
      const wireAgain = () => { const b = $("#btnAgain", el); b && b.addEventListener("click", again); };
      wireAgain();
      pcard.addEventListener("click", e => {
        if (e.target.closest("#btnVoice")) return;
        if (noVoice && !S.voice) { if (!deck.classList.contains("open")) return; pcard.classList.add("flipped"); S.voice = true; Sfx.pop(); hint.innerHTML = em("Toca la tarjeta para voltearla"); confetti(); updateUI(); return; }   // sin nota de voz: tocar la tarjeta muestra la dedicatoria
        if (S.voice) { pcard.classList.toggle("flipped"); Sfx.tap(); }
      });
      const showDedication = () => {
        $("#vstate", el).hidden = true; $("#btnVoice", el).hidden = false; pcard.classList.remove("voicing");
        pcard.classList.add("flipped"); S.voice = true; Music.setDuck(1);
        hint.innerHTML = em("Toca la tarjeta para voltearla");
        actions.innerHTML = `<button class="link" id="btnAgain">↺ Escuchar otra vez</button>`; wireAgain(); confetti(); updateUI();
      };
      const startVoice = () => {
        Sfx.pop();
        const vs = $("#vstate", el), vp = $("#vp", el), vt = $("#vt", el); $("#btnVoice", el).hidden = true; vs.hidden = false; vp.style.transform = "scaleX(0)"; pcard.classList.add("voicing");
        let done = false, fb = null;
        const duck = sec.duckOnVoice != null ? sec.duckOnVoice : .15;
        const finish = () => { if (done) return; done = true; clearInterval(fb); Music.setDuck(1); setTimeout(showDedication, 450); };
        const fallback = () => {
          Music.setDuck(1);                                   // sin nota de voz real la música NO baja (nunca hay silencio)
          if (done || fb) return; const t0 = performance.now(), dur = (P.fallbackSeconds || 8) * 1000;
          vt.textContent = "(Aquí sonará tu nota de voz)";
          fb = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / dur); vp.style.transform = `scaleX(${k})`; if (k >= 1) finish(); }, 60);
        };
        if (!P.voice) return fallback();
        const a = new Audio(P.voice); a.preload = "auto";
        a.addEventListener("playing", () => { if (!done) Music.setDuck(duck); });   // la música baja solo mientras la voz suena de verdad
        a.addEventListener("error", fallback);
        a.addEventListener("timeupdate", () => { if (a.duration) vp.style.transform = `scaleX(${a.currentTime / a.duration})`; });
        a.addEventListener("ended", finish);
        const p = a.play(); p && p.catch && p.catch(fallback);
        built.person._voice = a;
      };
      if (!noVoice) $("#btnVoice", el).addEventListener("click", startVoice);
    },
    leave() { const a = built.person && built.person._voice; if (a) { try { a.pause(); } catch (e) {} } Music.setDuck(1); },
    ready: () => S.voice,
    progress: () => S.voice ? 1 : 0,
  });

  /* 7b. Alma gemela: «No entres en pánico, pero tienes un alma gemela» → un globo en mapa de calor gira por el mundo hasta una ciudad
     (por defecto Durango, México) → «Tu alma gemela está cerca de…» con cuatro datos. El globo lo dibuja js/globe.js (sin imágenes ni internet). */
  const soulHot = () => { const Z = WR.soul || {}; return Z.lat != null ? [[Z.lat, Z.lon, 1, 7]] : []; };
  const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  const sinceText = () => { const t = timeInfo(); return `${cap1(t.month)} de ${t.year}`; };
  if (WR.soul && SEC("alma") >= 0) {
    sc.push({
      sec: SEC("alma"), id: "soul-intro", auto: 5400, tone: "lime",
      build(el) {
        const Z = WR.soul;
        el.classList.add("soul-top");
        el.innerHTML = `<canvas class="globe-cv" aria-hidden="true"></canvas>
          <div class="w-head a" style="--d:0">${h(Z.introTitle)}</div>
          <div class="w-sub a" style="--d:2;margin-top:calc(var(--u)*3)">${h(Z.introSub)}</div>`;
        el._globe = window.Globe ? Globe.scene($(".globe-cv", el), "intro", { lat: Z.lat, lon: Z.lon, hot: soulHot(), reduced }) : null;
        tapNext(el);
      },
      enter(el) { el._globe && el._globe.start(); },
      leave(el) { el._globe && el._globe.stop(); },
    });
    sc.push({
      sec: SEC("alma"), id: "soul-reveal", pill: true, mode: "wait", tone: "lime",
      build(el) {
        const Z = WR.soul, facts = (Z.facts || []).slice(0, 4);
        el.classList.add("soul-res");
        el.innerHTML = `<canvas class="globe-cv" aria-hidden="true"></canvas>
          <div class="soul-ic a" style="--d:29" aria-hidden="true"><svg viewBox="0 0 64 64"><g fill="none" stroke="currentColor" stroke-width="2.600"><circle cx="23.500" cy="32" r="13.500"/><circle cx="40.500" cy="32" r="13.500"/></g><g fill="currentColor"><circle cx="18.500" cy="29" r="1.900"/><circle cx="28.500" cy="29" r="1.900"/><circle cx="35.500" cy="29" r="1.900"/><circle cx="45.500" cy="29" r="1.900"/></g><path d="M18.500 36.500q5 4.800 10 0M35.500 36.500q5 4.800 10 0" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/></svg></div>
          <div class="soul-lead a" style="--d:31">${h(Z.lead)}</div>
          <div class="soul-city a" style="--d:34">${h(Z.place)}</div>
          <dl class="soul-facts">${facts.map((f, i) => `<div class="a" style="--d:${38 + i * 2}"><dt>${h(f.label)}</dt><dd>${h(String(f.value).replace("{since}", sinceText()))}</dd></div>`).join("")}</dl>
          <span class="soul-pin" aria-hidden="true"></span>
          <button class="share-pill" id="soulShare">${IC.share}<span>${h(Z.shareLabel)}</span></button>`;
        el._globe = window.Globe ? Globe.scene($(".globe-cv", el), "reveal", { lat: Z.lat, lon: Z.lon, hot: soulHot(), reduced }) : null;
        $("#soulShare", el).addEventListener("click", () => { Sfx.tap(); shareStory(String(Z.shareText || "{place}").replace("{place}", Z.place)); });
      },
      enter(el) {
        const g = el._globe, share = $("#soulShare", el);
        clearTimeout(el._t); share.classList.toggle("show", S.soul);
        placePin(el);
        if (g) g.start();
        const done = () => { S.soul = true; share.classList.add("show"); updateUI(); };
        if (!g || reduced()) done(); else if (S.soul) { /* ya vista: el botón sigue a la mano */ } else el._t = setTimeout(done, 7200);
      },
      leave(el) { clearTimeout(el._t); el._globe && el._globe.stop(); },
      ready: () => S.soul,
      progress: () => S.soul ? 1 : 0,
    });
  }
  /** coloca el marcador sobre la ciudad (la cámara final del globo la deja en un punto fijo del lienzo) */
  function placePin(el) {
    const pin = $(".soul-pin", el), p = el && el._globe && el._globe.pin();
    if (pin && p) { pin.style.left = p.x.toFixed(1) + "px"; pin.style.top = p.y.toFixed(1) + "px"; pin.hidden = false; } else if (pin) pin.hidden = true;
  }

  /* 8. Lo que todavía no hemos escuchado */
  sc.push({
    sec: SEC("futuro"), id: "future-intro", auto: 5200, tone: "lime",
    build(el) {
      const F = WR.future;
      el.innerHTML = `<div class="ticket"><div><div class="w-lead a" style="--d:0">${h(F.introKicker)}</div><div class="w-head l a" style="--d:1;margin-top:calc(var(--u)*3)">${h(F.introTitle)}</div></div></div>`;
      addFx(el, "halo"); tapNext(el);
    },
  });
  sc.push({
    sec: SEC("futuro"), id: "future", pill: true, mode: "wait", tone: "lime", vid: "deep",
    build(el) {
      const F = WR.future;
      el.innerHTML = `<div class="list-head a" style="--d:0">${h(F.heading)}</div>
        <div class="plan-opts" id="plans" style="margin-top:calc(var(--u)*5)">${F.plans.map((p, i) => `<button class="plan a" style="--d:${i + 1}" data-i="${i}"><img src="${p.cover}" alt="" onerror="this.style.display='none'"><span><span class="tg">${h(p.tag.split("·")[0])}</span><b>${h(p.title)}</b><span class="ps">${h(p.tag.split("·")[1] || "Próximamente")}</span></span></button>`).join("")}</div>
        <div id="inv" style="width:100%"></div>
        <div class="list-hint a" style="--d:4">${h(F.hint)}</div>`;
      el.classList.add("rib-top"); addFx(el, "ribbonsTop");
      const sel = () => {
        const plans = $("#plans", el); plans.classList.toggle("has-choice", S.plan >= 0);
        $$(".plan", plans).forEach(b => b.classList.toggle("chosen", +b.dataset.i === S.plan));
        const p = F.plans[S.plan];
        $("#inv", el).innerHTML = p ? `<div class="invite"><div class="iv-k">Invitación · ${h(WR.to)}</div><div class="iv-t">${h(p.invite)}</div><div class="iv-d">${h(p.detail)}</div></div>` : "";
      };
      sel();
      $("#plans", el).addEventListener("click", e => {
        const b = e.target.closest(".plan"); if (!b) return;
        S.plan = +b.dataset.i; Sfx.ding(); sel(); updateUI();
      });
    },
    ready: () => S.plan >= 0,
    progress: () => S.plan >= 0 ? 1 : 0,
  });

  /* 9. Final: hiperespacio → año → resumen → pista oculta */
  sc.push({
    sec: SEC("final"), id: "warp", auto: 3800, tone: "purple",
    build(el) {
      el.classList.add("warpscr");
      el.innerHTML = `<canvas class="warp" aria-hidden="true"></canvas><div class="w-head l a" style="--d:1">${h(WR.final.warpText)}</div>`;
      el._warp = FX.warp($(".warp", el), { n: 14 }); tapNext(el);
    },
    enter() { Sfx.whoosh(); },
  });
  sc.push({
    sec: SEC("final"), id: "year", auto: 3800, tone: "purple", vid: "deep",
    build(el) {
      el.innerHTML = `<div class="year-label a" style="--d:0">${h(WR.final.yearText)}</div>
        <div class="year-wrap pop" style="--d:1"><div class="year-chrome"><img src="${chromeSrc("heart")}" alt=""></div><div class="year-txt fit">${h(WR.year)}</div></div>`;
      addFx(el, "arcs"); tapNext(el);
    },
  });
  sc.push(Object.assign(textScreen("uf", SEC("final"), "purple", 3800, () => ({ head: WR.final.ufTitle, sub: WR.final.ufText, big: true }), ["arcsHigh"]), { vid: "deep" }));

  /* resumen: tarjetas deslizables + descarga */
  function summaryPairs() { return summaryLines().map(x => { const i = x.indexOf(":"); return i < 0 ? [x, ""] : [x.slice(0, i).trim(), x.slice(i + 1).trim()]; }); }
  sc.push({
    sec: SEC("resumen"), id: "summary", pill: true, mode: "wait", tone: "white", vid: "deep",
    build(el) {
      const F = WR.final, Q = WR.quiz.options[WR.quiz.answer];
      el.classList.add("summary");
      el.innerHTML = `<div class="glow"></div>
        <div class="w-lead a" style="--d:0;color:#fff">${h(F.kicker)}</div>
        <div class="car a" id="car" data-noswipe style="--d:1;margin-top:calc(var(--u)*5)">
          <div class="scard"><div class="sart"><canvas></canvas></div>
            <div class="simg"><img src="${F.photos[0] || ""}" alt="" onerror="this.parentNode.style.display='none'"></div>
            <div class="sbody"><div class="sh">${h(F.title)}</div><dl id="sumdl"></dl>
              <div class="sfoot"><span>${h(WR.brand.toUpperCase())} · ${h(WR.year)}</span><span class="logo">${IC.heart}</span></div></div></div>
          <div class="scard song"><div class="sart"><canvas></canvas></div>
            ${(Q.cover || F.photos[1]) ? `<div class="simg disc" style="width:52%"><img src="${Q.cover || F.photos[1]}" alt="" onerror="this.parentNode.style.display='none'"></div>` : ""}
            <div class="sbody"><div class="big-q">${h(Q.title)}</div><div class="kicker" style="color:#ffd9dc;font-weight:600;margin-bottom:calc(var(--u)*3)">${h(Q.artist)}</div><div class="sh" style="font-size:calc(var(--u)*3.8);color:var(--lime)">${h(F.closing)}</div>
              <div class="sfoot"><span>${h(WR.to)} &amp; ${h(WR.from)}</span><span class="logo">${IC.heart}</span></div></div></div>
          <div class="scard" id="stripCard"><div class="sart"><canvas></canvas></div>
            <div id="stripSlot" style="position:relative;z-index:1;margin-top:calc(var(--u)*6);display:flex;justify-content:center;height:56%"></div>
            <div class="sbody"><div class="sh">${h(WR.final.stripTitle || WR.booth.phrase)}</div>
              <div class="sfoot"><span>${h(WR.booth.heading || "Fotomatón")}</span><span class="logo">${IC.heart}</span></div></div></div>
        </div>
        <div class="dots" id="dots"><i class="on"></i><i></i><i></i></div>
        <div class="sum-actions a" style="--d:3"><button class="btn small" id="fDown">⬇ ${h(F.downloadLabel)}</button><button class="btn small ghost" id="fShare">↗ ${h(F.shareLabel)}</button></div>
        <div class="sum-hint a" style="--d:4">${h(F.cardsHint || "")}</div>`;
      const arts = $$(".sart canvas", el);
      ["swirlCard", "swirlCard2", "swirlCard"].forEach((p, i) => arts[i] && FX.mount(arts[i], p, { res: 64, t0: i * 2 }));
      $("#fDown", el).addEventListener("click", () => { Sfx.tap(); downloadCover(); });
      $("#fShare", el).addEventListener("click", () => { Sfx.tap(); shareCover(); });
      const car = $("#car", el), dots = $$("#dots i", el);
      car.addEventListener("scroll", () => {
        const w = car.scrollWidth - car.clientWidth, k = w > 0 ? car.scrollLeft / w : 0, i = Math.round(k * (dots.length - 1));
        dots.forEach((d, j) => d.classList.toggle("on", j === i));
      }, { passive: true });
    },
    async enter(el) {
      const dl = $("#sumdl", el); dl.innerHTML = summaryPairs().map(([k, v]) => `<div><dt>${h(k)}</dt><dd>${h(v)}</dd></div>`).join("");
      const slot = $("#stripSlot", el), src = S.boothStrip;
      slot.innerHTML = src ? `<div class="strip-img" style="height:100%;margin:0"><img src="${src}" alt="Tira del fotomatón"></div>` : `<div class="simg" style="width:50%;height:100%;aspect-ratio:auto;margin:0"><img src="${(WR.final.photos[1] || WR.booth.photos[0] || "")}" alt="" onerror="this.parentNode.style.display='none'"></div>`;
      coverCanvas = await renderCover();
      confetti();
    },
    ready: () => true,
  });

  /* cierre con la pista oculta */
  sc.push({
    sec: SEC("resumen"), id: "end", mode: "none", tone: "lime",
    build(el) {
      const F = WR.final;
      el.innerHTML = `<div class="w-head l a" style="--d:0">${h(F.endTitle)}</div>
        <div class="w-sub a" style="--d:2;margin-top:calc(var(--u)*4)">${h(F.endText)}</div>
        <div class="end-actions" style="margin-top:calc(var(--u)*9)">
          <button class="btn lime big a" style="--d:4" id="fHidden">${h(F.hiddenButton)}</button>
          <button class="link a" style="--d:5" id="fRestart">↺ ${h(F.restartLabel)}</button>
          ${WR.demo && WR.demo.enabled ? `<button class="cta-demo a" style="--d:6" id="fDemo">${h(WR.demo.ctaText)} ↗</button>` : ""}
        </div>`;
      addFx(el, "arcsRainbow");
      $("#fRestart", el).addEventListener("click", () => restart());
      $("#fHidden", el).addEventListener("click", () => unlockHidden());
      const dm = $("#fDemo", el); dm && dm.addEventListener("click", () => { WR.demo.ctaUrl ? window.open(WR.demo.ctaUrl, "_blank", "noopener") : toast("Escríbenos y creamos el tuyo ✨"); });
    },
    ready: () => false,
  });

  /* ---------- portada descargable (lienzo vertical con la misma identidad) ---------- */
  function summaryLines() {
    const t = timeInfo(), G = WR.genre.items[S.genreSeen.size ? S.lastGenre : 0], Q = WR.quiz.options[WR.quiz.answer], M = WR.moments.items[0], P = WR.future.plans[S.plan];
    const map = { days: fmt(t.days), genre: G.title, song: Q.title, moment: M.title, plan: P ? P.short || P.title : "una sorpresa contigo" };
    return WR.final.summary.map(x => x.replace(/\{(\w+)\}/g, (_, k) => map[k] || ""));
  }
  async function renderCover() {
    try { await Promise.all([document.fonts.load("800 80px Unbounded"), document.fonts.load("900 80px Unbounded"), document.fonts.load("700 40px Figtree"), document.fonts.load("400 40px Figtree")]); } catch (e) {}
    const F = WR.final, Wd = 1080, Hd = 1920, c = document.createElement("canvas"); c.width = Wd; c.height = Hd;
    const x = c.getContext("2d");
    x.fillStyle = "#1c1c1c"; x.fillRect(0, 0, Wd, Hd);
    FX.paintTo(x, 0, 0, Wd, Hd * .5, "swirlBoth", { res: 90 }, 3);
    x.save(); x.translate(0, Hd); x.scale(1, -1); FX.paintTo(x, 0, 0, Wd, Hd * .45, "swirlBR", { res: 90 }, 5); x.restore();
    const lg = x.createLinearGradient(0, 0, 0, Hd); lg.addColorStop(0, "#1c1c1c00"); lg.addColorStop(.38, "#1c1c1c00"); lg.addColorStop(.62, "#1c1c1ce6"); lg.addColorStop(1, "#1c1c1cf2");
    x.fillStyle = lg; x.fillRect(0, 0, Wd, Hd);
    // logotipo + marca
    x.fillStyle = "#fff"; x.beginPath(); x.arc(110, 130, 44, 0, 7); x.fill();
    x.fillStyle = "#151515"; x.save(); x.translate(110 - 24, 130 - 22); x.scale(2, 2); x.beginPath(); x.moveTo(12, 21); x.bezierCurveTo(12, 21, 4, 15.8, 4, 10); x.arc(8.5, 10, 4.5, Math.PI, Math.PI * 1.9, false); x.lineTo(12, 7.2); x.arc(15.5, 10, 4.5, Math.PI * 1.1, 0, false); x.bezierCurveTo(20, 15.8, 12, 21, 12, 21); x.fill(); x.restore();
    x.textAlign = "left"; x.fillStyle = "#fff"; x.font = "700 34px Figtree, sans-serif"; if ("letterSpacing" in x) x.letterSpacing = "5px";
    x.fillText(`${WR.brand.toUpperCase()} · ${WR.year}`, 180, 142); if ("letterSpacing" in x) x.letterSpacing = "0px";
    // foto
    const im = (await Promise.all(F.photos.slice(0, 1).map(Booth.loadImg)))[0], px = 270, py = 250, pw = 540, ph = 720;
    x.save(); x.shadowColor = "#000b"; x.shadowBlur = 60; x.shadowOffsetY = 30; x.fillStyle = "#222"; x.beginPath(); x.roundRect(px, py, pw, ph, 14); x.fill(); x.restore();
    x.save(); x.beginPath(); x.roundRect(px, py, pw, ph, 14); x.clip();
    if (im) { const s = Math.max(pw / im.width, ph / im.height); x.drawImage(im, px + (pw - im.width * s) / 2, py + (ph - im.height * s) / 2, im.width * s, im.height * s); } x.restore();
    // titular
    const head = (txt, y, col, size) => { x.font = `800 ${size}px Unbounded, Archivo, sans-serif`; x.fillStyle = col; if ("letterSpacing" in x) x.letterSpacing = "-4px"; const w = x.measureText(txt).width, k = Math.min(1, 940 / w); x.save(); x.translate(70, y); x.scale(k, 1); x.fillText(txt, 0, 0); x.restore(); if ("letterSpacing" in x) x.letterSpacing = "0px"; };
    const words = F.title.split(" "); head(words[0] || "Nuestro", 1130, "#cfe86e", 112); head(words.slice(1).join(" ") || "Wrapped", 1250, "#cfe86e", 112);
    x.font = "800 52px Unbounded, sans-serif"; x.fillStyle = "#9b96f5"; x.fillText(`${WR.to} & ${WR.from}`, 70, 1345);
    // datos
    const pairs = summaryPairs(); x.textAlign = "left";
    pairs.forEach(([k, v], i) => {
      const col = i % 2, row = Math.floor(i / 2), cx = 70 + col * 500, cy = 1430 + row * 150;
      x.font = "500 30px Figtree, sans-serif"; x.fillStyle = "#ffffff99"; x.fillText(k, cx, cy);
      let fs = 40; x.font = `800 ${fs}px Unbounded, sans-serif`; while (x.measureText(v).width > 450 && fs > 22) { fs -= 2; x.font = `800 ${fs}px Unbounded, sans-serif`; }
      x.fillStyle = "#ffd9dc"; x.fillText(v, cx, cy + 56);
    });
    x.font = "italic 600 36px Figtree, sans-serif"; x.fillStyle = "#cfe86e"; x.fillText(F.closing, 70, 1850);
    return c;
  }
  function downloadCover() {
    if (!coverCanvas) return toast("Un segundo, preparando tu portada…");
    coverCanvas.toBlob(b => { if (!b) return; Booth.saveBlob(b, "nuestro-wrapped.png").then(ok => ok && toast("Portada descargada ✔")); }, "image/png");
  }
  async function shareCover() {
    const url = WR.shareUrl || location.href, text = `${WR.final.title} · ${WR.to} & ${WR.from}`;
    try {
      if (coverCanvas && navigator.canShare) {
        const blob = await new Promise(r => coverCanvas.toBlob(r, "image/png")), file = new File([blob], "nuestro-wrapped.png", { type: "image/png" });
        if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: WR.final.title, text }); return; }
      }
      if (navigator.share) { await navigator.share({ title: WR.final.title, text, url }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); toast("Enlace copiado ✔"); } catch (e) { downloadCover(); }
  }
  /** «Compartir esta historia»: la hoja de compartir del celular y, si no existe (escritorio), copia el texto con el enlace */
  async function shareStory(text) {
    const url = WR.shareUrl || location.href;
    try { if (navigator.share) { await navigator.share({ title: WR.final.title, text, url }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(`${text} ${url}`.trim()); toast("Enlace copiado ✔"); } catch (e) { toast("Copia el enlace de la página para compartirla"); }
  }

  /* pista oculta */
  function unlockHidden() {
    const Hd = WR.final.hidden; S.hidden = true; Sfx.unlock(); confetti();
    if (Hd.track) Music.play(Hd.track);
    const vid = Hd.video ? `<div class="photo-card" id="hv"><video src="${Hd.video}" poster="${Hd.poster || ""}" playsinline preload="auto" ${Hd.videoSound ? "controls" : "autoplay muted loop"}></video></div>` : (Hd.poster ? `<div class="photo-card"><img src="${Hd.poster}" alt="" onerror="this.parentNode.remove()"></div>` : "");
    const body = openSheet(`${vid}<div class="kicker">🔓 ${h(Hd.title)} desbloqueada</div><div class="letter caret" id="letter"></div>
      <div class="actions"><button class="btn lime" data-close>Guardar en el corazón ♥</button></div>`, "up", () => Music.setDuck(1));
    wireVideo(body.querySelector("video"), Hd.videoSound, Hd.poster);
    const L = $("#letter", body), txt = Hd.letter || ""; let i = 0;
    if (reduced()) { L.textContent = txt; L.classList.remove("caret"); return; }
    const tick = () => { if (!L.isConnected) return; L.textContent = txt.slice(0, ++i); if (i < txt.length) setTimeout(tick, 22); else L.classList.remove("caret"); };
    tick();
  }

  /* ---------- navegación vertical (scroll con snap) ---------- */
  sc.forEach((d, i) => { d.i = i; });
  const progressEl = $("#progress"), btnNext = $("#btnNext"), btnBack = $("#btnBack");

  function scrollToIdx(n, instant) {
    if (n < 0 || n >= sc.length) return;
    if (!started && n > 0) return;
    screensEl.scrollTo({ top: n * screensEl.clientHeight, behavior: instant || reduced() ? "auto" : "smooth" });
  }
  const next = () => { if (cur < sc.length - 1) { Sfx.tap(); scrollToIdx(cur + 1); } };
  const prevS = () => { if (cur > 0) { Sfx.tap(); scrollToIdx(cur - 1); } };

  function activate(n) {
    if (n === cur || n < 0 || n >= sc.length) return;
    const prev = sc[cur], d = sc[n], el = built[d.id];
    if (prev) { prev.leave && prev.leave(built[prev.id]); }
    stopTimer(); closeSheet(true);
    cur = n; furthest = Math.max(furthest, n);
    if (!prev || prev.sec !== d.sec) { sectionMusic(d.sec); hintNext(d.sec); stageVideo(d.sec); }
    app.dataset.vlevel = d.vid || "dim";
    fit(el); d.enter && d.enter(el);
    updateUI();
    if (d.auto && !reduced() && started) startTimer(d.auto);
    try { history.replaceState(null, "", "#" + d.id); } catch (e) {}
  }

  let scRaf = 0;
  function onScroll() {
    if (scRaf) return;
    scRaf = requestAnimationFrame(() => {
      scRaf = 0;
      const H = screensEl.clientHeight || 1, p = screensEl.scrollTop / H;
      sc.forEach((d, i) => { const el = built[d.id], dist = Math.abs(p - i); if (dist < 0.55) el.classList.add("in"); else if (dist >= 0.98) el.classList.remove("in"); });
      activate(Math.max(0, Math.min(sc.length - 1, Math.round(p))));
    });
  }
  screensEl.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => { if (cur >= 0) scrollToIdx(cur, true); });
  window.addEventListener("resize", () => { clearTimeout(onScroll._g); onScroll._g = setTimeout(() => ["soul-intro", "soul-reveal"].forEach(id => { const el = built[id], g = el && el._globe; if (g) { g.resize(); id === "soul-reveal" && placePin(el); } }), 150); });

  /* temporizador de pantallas «auto» + línea de progreso */
  let tStart = 0, tDur = 0, tRaf = 0, tPaused = 0;
  function startTimer(ms) { tDur = ms; tStart = performance.now(); tPaused = 0; cancelAnimationFrame(tRaf); tRaf = requestAnimationFrame(tickT); }
  function stopTimer() { cancelAnimationFrame(tRaf); tDur = 0; progressEl.style.transform = "scaleX(0)"; }
  function pauseTimer() { if (tDur && !tPaused) { tPaused = performance.now(); cancelAnimationFrame(tRaf); } }
  function resumeTimer() { if (tDur && tPaused) { tStart += performance.now() - tPaused; tPaused = 0; tRaf = requestAnimationFrame(tickT); } }
  function tickT(t) {
    if (!tDur) return;
    const k = Math.min(1, (t - tStart) / tDur); progressEl.style.transform = `scaleX(${k})`;
    if (k >= 1) { tDur = 0; next(); } else tRaf = requestAnimationFrame(tickT);
  }
  document.addEventListener("visibilitychange", () => document.hidden ? pauseTimer() : resumeTimer());
  // si la persona desliza o toca, se detiene el avance automático y aparece «Siguiente»
  const userStop = () => { if (tDur) { cancelAnimationFrame(tRaf); tDur = 0; app.dataset.mode = "wait"; } };
  screensEl.addEventListener("pointerdown", e => { if (!e.target.closest("[data-noswipe]")) userStop(); });
  screensEl.addEventListener("wheel", userStop, { passive: true });

  function updateUI() {
    const d = sc[cur]; if (!d) return;
    app.dataset.mode = !started ? "none" : (d.auto && tDur !== 0 || (d.auto && !reduced() && tPaused)) ? "auto" : (d.auto ? "wait" : (d.mode || "wait"));
    if (!tDur) progressEl.style.transform = `scaleX(${d.progress ? d.progress() : (d.ready && d.ready() ? 1 : 0)})`;
    const ready = d.ready ? d.ready() : false;
    btnNext.classList.toggle("ready", !!ready && started && d.mode !== "none");
    btnBack.style.visibility = cur > 0 ? "visible" : "hidden";
    $("#nextLabel").textContent = ready ? "¡Listo! Siguiente" : "Siguiente";
    renderPill();
  }

  btnNext.addEventListener("click", next);
  btnBack.addEventListener("click", prevS);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") return closeSheet();
    if (!started || !sheetWrap.hidden) return;
    const alb = sc[cur] && built[sc[cur].id] && built[sc[cur].id]._albums;     // en la pila de fotos, ← → cambian de foto
    if (alb && (e.key === "ArrowLeft" || e.key === "ArrowRight")) { e.preventDefault(); alb.move(e.key === "ArrowRight" ? 1 : -1); return; }
    if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); next(); }
    if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); prevS(); }
  });

  /* con ratón también se puede arrastrar hacia arriba/abajo (en táctil es scroll nativo) */
  let my = 0, mTrack = false;
  screensEl.addEventListener("pointerdown", e => { mTrack = e.pointerType === "mouse" && !e.target.closest(".strip,.sheet,[data-noswipe],video,input,button"); my = e.clientY; });
  screensEl.addEventListener("pointerup", e => {
    if (!mTrack || !started || !sheetWrap.hidden) return; mTrack = false;
    const dy = e.clientY - my; if (Math.abs(dy) < 70) return; dy < 0 ? next() : prevS();
  });

  function restart() {
    Sfx.tap();
    closeSheet(true); stopTimer();
    if (boothCtl) { boothCtl.destroy(); boothCtl = null; }
    S = fresh(); furthest = 0; coverCanvas = null;
    Object.keys(built).forEach(k => { built[k].remove(); delete built[k]; });
    build(); fitAll();
    cur = -1; screensEl.scrollTop = 0; built.cover.classList.add("in"); activate(0);
    setTimeout(() => scrollToIdx(1), 200);
  }

  function build() {
    sc.forEach(d => {
      const el = document.createElement("section"); el.className = "screen" + (d.tone ? " t-" + d.tone : ""); el.dataset.id = d.id;
      screensEl.appendChild(el); built[d.id] = el; d.build(el);
    });
  }

  /* arranque */
  screensEl.classList.add("locked");
  build();
  fitAll(); document.fonts && document.fonts.ready.then(fitAll);
  if (window.Globe && WR.soul) Globe.warm(soulHot());            // deja listos los datos del globo cuando el navegador está libre
  built.cover.classList.add("in");
  activate(0);
  window.__wrapped = { go: scrollToIdx, next, state: () => ({ cur, S, started, total: sc.length, ids: sc.map(d => d.id) }), restart };
})();
