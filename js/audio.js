/* Audio · música por sección con fundidos + efectos de sonido sintetizados.
   REGLA DE ORO: nunca hay silencio.
   · 3 reproductores <audio> que se «desbloquean» juntos con el primer toque (en iPhone cada reproductor necesita su gesto)
     y se reutilizan para todas las canciones.
   · Una canción nueva solo reemplaza a la anterior cuando YA está sonando: si falla o el navegador la bloquea, sigue la anterior.
   · Al llegar al final (o a `endAt`) la canción vuelve a su `startAt` con fundido cruzado, sin hueco.
   · Vigilante: si algo se atasca reintenta; si una canción no carga pasa a otra; como último recurso suena un colchón musical sintetizado.
   · En iPhone el volumen de <audio> no se puede cambiar por software: ahí el cambio de canción es directo y, mientras suena
     una nota de voz, la música se pausa en vez de bajar.
   Tolerante a errores: si falta un archivo la experiencia continúa. Con `?debug` en la URL se ven los avisos en la consola. */
(function () {
  "use strict";
  const FADE_MS = 1100;      // fundido entre canciones de secciones distintas
  const LOOP_XF = 2.2;       // segundos de fundido cruzado al repetir una canción
  const LOOP_PREP = 9;       // segundos antes del punto de repetición en que se prepara el reproductor gemelo
  const BAD_MS = 45000;      // una canción que falló se vuelve a intentar pasado este tiempo
  const NDECKS = 3;
  const now = () => performance.now();
  const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const approach = (a, b, d) => (a < b ? Math.min(b, a + d) : Math.max(b, a - d));
  const DEBUG = /[?&]debug\b/.test(location.search);

  /** 0,1 s de silencio (WAV) para «desbloquear» los reproductores dentro del primer toque */
  function silentWav() {
    const sr = 8000, n = 800, b = new Uint8Array(44 + n * 2), dv = new DataView(b.buffer);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) b[o + i] = s.charCodeAt(i); };
    w(0, "RIFF"); dv.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, "data"); dv.setUint32(40, n * 2, true);
    let s = ""; for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return "data:audio/wav;base64," + btoa(s);
  }

  const Music = {
    cfg: null,
    started: false,        // la persona ya tocó la pantalla
    paused: false,         // pausa manual
    muted: false,
    blocked: false,        // el navegador no dejó sonar: se reintenta con el siguiente toque
    duck: 1,               // 1 = normal; <1 = música baja (nota de voz, video con sonido)
    volOk: true,           // ¿se puede cambiar el volumen del <audio>? (iPhone: no)
    rangeOk: null,         // ¿el hosting soporta HTTP Range? (saltar al clímax lo necesita)
    voices: [], want: null, cur: null, hintReq: null,
    M: 1, bad: {}, fails: {}, retryAt: {}, blobs: {}, listeners: [], logs: [], lastLive: 0, elsPaused: false,

    init(cfg) {
      this.cfg = cfg;
      try { const a = new Audio(); a.volume = 0.5; this.volOk = Math.abs(a.volume - 0.5) < 0.01; } catch (e) { this.volOk = true; }
      this.silent = silentWav();
      for (let i = 0; i < NDECKS; i++) this.voices.push(this._voice(i));
      this._lt = now(); this._n = 0;
      setInterval(() => this._tick(), 40);
      document.addEventListener("visibilitychange", () => { if (!document.hidden && this.started) this.kick(); });
      this._probe();
    },
    onChange(fn) { this.listeners.push(fn); },
    emit() { const s = this.state(); this.listeners.forEach(f => { try { f(s); } catch (e) {} }); },
    log(m) { this.logs.push((performance.now() / 1000).toFixed(1) + "s " + m); if (this.logs.length > 80) this.logs.shift(); if (DEBUG) console.log("[música]", m); },
    state() {
      const live = this._live(), key = live ? live.key : (this.want ? this._effKey(this.want) : null), t = key && this.cfg.tracks[key];
      return { started: this.started, paused: this.paused, muted: this.muted, blocked: this.blocked, track: t || null, playing: !!(live && !this.paused && !this.muted), fallback: !!Pad.on };
    },
    /** compatibilidad: la voz principal que suena (o a punto de sonar) */
    get current() { const v = this.cur || this.voices.find(x => x.role === "main" && x.state !== "idle"); return v ? { key: v.key, el: v.el, base: v.base, startAt: v.startAt, voice: v } : null; },
    diag() { return this.voices.map(v => ({ i: v.i, key: v.key, state: v.state, role: v.role, g: +v.g.toFixed(2), t: +v.el.currentTime.toFixed(1), paused: v.el.paused, muted: v.el.muted, rs: v.el.readyState, blob: /^blob:/.test(v.el.src), cur: v === this.cur })); },

    /* ---------- reproductores ---------- */
    _voice(i) {
      const el = new Audio();
      el.preload = "auto"; el.loop = false; el.muted = true;
      try { el.setAttribute("playsinline", ""); el.setAttribute("webkit-playsinline", ""); } catch (e) {}
      const v = { i, el, key: null, startAt: 0, state: "idle", role: "main", g: 0, tg: 0, rate: 0, base: 1, bed: 1, tok: 0, unlocked: false, stuck: 0, lastT: 0, loopTo: 0, dur: 0 };
      ["loadedmetadata", "seeked", "canplay", "canplaythrough", "playing", "ended", "error"].forEach(ev => el.addEventListener(ev, () => this._on(v, ev)));
      return v;
    },
    _on(v, ev) {
      if (ev === "loadedmetadata") { if (v.state === "loading") this._meta(v); }
      else if (ev === "seeked") { if (v.state === "loading") { v.seekDone = true; this._maybeReady(v); } }
      else if (ev === "canplay" || ev === "canplaythrough") { if (v.state === "loading") this._maybeReady(v); }
      else if (ev === "playing") { if (v.state === "starting") this._onPlaying(v); }
      else if (ev === "ended") { if (v.state === "playing" && v === this.cur && !this.paused) this._hardLoop(v); }
      else if (ev === "error") { if (v.state !== "idle" && v.el.getAttribute("src") !== this.silent) this._fail(v, "error de carga"); }
    },
    _acquire(forTwin) {
      const pick = f => this.voices.find(f);
      return pick(v => v.state === "idle") || pick(v => v.role === "hint" && v.state !== "starting" && v.state !== "playing") ||
        (forTwin ? null : pick(v => v.state === "out")) || (forTwin ? null : pick(v => v !== this.cur && v.state !== "starting" && v.state !== "playing")) || (forTwin ? null : this.voices.find(v => v !== this.cur));
    },
    _live() { return this.cur && this.cur.state === "playing" ? this.cur : null; },

    /** carga una canción en un reproductor (queda lista y en silencio, esperando su turno) */
    _prepare(v, key, startAt, role, flags) {
      const t = this.cfg.tracks[key]; flags = flags || {};
      clearTimeout(v.seekTimer); clearTimeout(v.readyTimer); clearTimeout(v.startTimer);
      v.tok++; const tok = v.tok;
      Object.assign(v, { key, startAt, role: role || "main", state: "loading", g: 0, tg: 0, rate: 0, bed: 1, base: t.volume != null ? t.volume : 1, seekDone: false, metaOk: false, stuck: 0, t0: now(), triedBlob: !!flags.blob, loopTo: 0, dur: 0 });
      try { v.el.pause(); } catch (e) {}
      v.el.muted = true;
      const setSrc = url => { if (v.tok !== tok) return; v.el.src = url; try { v.el.load(); } catch (e) {} v.readyTimer = setTimeout(() => this._maybeReady(v, true), 6000); };
      if (flags.blob || (this.rangeOk === false && startAt > 1)) this._blob(key).then(setSrc, () => { if (v.tok === tok) this._noSeek(v); });
      else setSrc(t.file);
      this.log("preparar " + key + " @" + startAt + " (" + v.role + ")");
    },
    _meta(v) {
      const el = v.el, t = this.cfg.tracks[v.key];
      v.metaOk = true; v.dur = isFinite(el.duration) ? el.duration : 0;
      v.loopTo = t.endAt && t.endAt > v.startAt + 5 ? Math.min(t.endAt, v.dur || 1e9) : (v.dur ? v.dur - 0.3 : 0);
      if (v.startAt > 1) {
        // saltar dentro de un mp3 exige Range; si el archivo no es «seekable» hasta ahí, se usa una copia local (blob)
        const sk = el.seekable && el.seekable.length ? el.seekable.end(el.seekable.length - 1) : 0;
        if (sk && sk < v.startAt - 1 && !v.triedBlob) return this._viaBlob(v, "no se puede saltar");
        try { el.currentTime = v.startAt; } catch (e) {}
        v.seekTimer = setTimeout(() => { if (v.state === "loading" && !v.seekDone) { if (el.currentTime >= v.startAt - 2) { v.seekDone = true; this._maybeReady(v, true); } else this._viaBlob(v, "salto sin respuesta"); } }, 4000);
      } else v.seekDone = true;
      this._maybeReady(v);
    },
    /** lista = metadatos + posición correcta + datos suficientes (en iPhone no precarga: se acepta con metadatos tras una espera corta) */
    _maybeReady(v, force) {
      if (v.state !== "loading" || !v.metaOk || !v.seekDone) return;
      const el = v.el;
      if (v.startAt > 1 && el.currentTime < v.startAt - 2) return this._viaBlob(v, "salto no efectivo");
      if (!(el.readyState >= 3 || (force && el.readyState >= 1))) { if (!v.softT) v.softT = setTimeout(() => { v.softT = 0; this._maybeReady(v, true); }, 1500); return; }
      clearTimeout(v.seekTimer); clearTimeout(v.readyTimer); clearTimeout(v.softT); v.softT = 0;
      if (!el.paused) { try { el.pause(); } catch (e) {} }                       // una canción lista espera quieta (no debe avanzar en silencio)
      if (v.startAt > 1 && Math.abs(el.currentTime - v.startAt) > 0.5) { try { el.currentTime = v.startAt; } catch (e) {} }
      v.state = "ready"; v.readyAt = now(); this.log("lista " + v.key);
      this._reconcile();
    },
    _viaBlob(v, why) {
      if (v.triedBlob) return this._noSeek(v, why);
      this.log("copia local de " + v.key + " (" + why + ")");
      this.rangeOk = false;
      this._prepare(v, v.key, v.startAt, v.role, { blob: true });
    },
    _noSeek(v, why) {
      // no se pudo saltar al clímax: mejor sonar desde el principio que quedarse en silencio
      if (v.startAt > 0) { this.log("sin salto, " + v.key + " suena desde el inicio (" + (why || "") + ")"); this._prepare(v, v.key, 0, v.role, { blob: v.triedBlob }); }
      else this._fail(v, "sin archivo");
    },
    _blob(key) {
      if (!this.blobs[key]) this.blobs[key] = fetch(this.cfg.tracks[key].file).then(r => { if (!r.ok) throw new Error("http " + r.status); return r.blob(); }).then(b => URL.createObjectURL(b));
      this.blobs[key].catch(() => { delete this.blobs[key]; });
      return this.blobs[key];
    },
    _probe() {
      const t = Object.values(this.cfg.tracks).find(x => x && x.file);
      if (!t || !window.fetch) return;
      try {
        fetch(t.file, { headers: { Range: "bytes=0-1" }, cache: "no-store" }).then(r => { this.rangeOk = r.status === 206; this.log("Range " + (this.rangeOk ? "sí" : "NO") + " (" + r.status + ")"); try { r.body && r.body.cancel(); } catch (e) {} }).catch(() => {});
      } catch (e) {}
    },

    /* ---------- cuál debe sonar ---------- */
    _isBad(k) { return this.bad[k] && now() < this.bad[k]; },
    _effKey(w) {
      if (!w || !w.key) return null;
      if (this.cfg.tracks[w.key] && this.cfg.tracks[w.key].file && !this._isBad(w.key)) return w.key;
      const live = this._live(); if (live && !this._isBad(live.key)) return live.key;
      return Object.keys(this.cfg.tracks).find(k => this.cfg.tracks[k].file && !this._isBad(k)) || null;
    },
    /** Cambia de canción con fundido cruzado. La anterior sigue sonando hasta que la nueva esté sonando. */
    play(key, opts) {
      opts = opts || {};
      if (!key) return;                                        // sin clave: sigue lo que está sonando (nunca silencio)
      const t = this.cfg.tracks[key];
      if (!t) return;
      this.want = { key, startAt: opts.startAt != null ? opts.startAt : (t.startAt || 0), bed: opts.bed != null ? opts.bed : 1, volume: opts.volume, force: !!opts.force };
      this._reconcile();
      this.emit();
    },
    /** avisa de la siguiente canción para dejarla cargada y lista (el cambio es instantáneo) */
    hint(key, opts) {
      const t = key && this.cfg.tracks[key];
      this.hintReq = t ? { key, startAt: opts && opts.startAt != null ? opts.startAt : (t.startAt || 0) } : null;
      this._reconcile();
    },
    _reconcile() {
      const w = this.want; if (!w) return;
      const key = this._effKey(w); if (!key) { this._rescue(); return; }
      const startAt = key === w.key ? w.startAt : (this.cfg.tracks[key].startAt || 0);
      const same = v => v.key === key && (key !== w.key || Math.abs(v.startAt - startAt) < 0.5);
      const live = this._live();
      if (live && same(live) && !w.force) {                    // ya suena la que toca: solo se ajusta el nivel
        if (Math.abs(live.bed - w.bed) > 0.01) { live.bed = w.bed; this._fade(live, w.bed, 700); }
        live.role = "main";
        this.voices.forEach(v => { if (v !== live && v.role === "main" && (v.state === "loading" || v.state === "ready")) this._idle(v); });
        this._hintPrepare();
        return;
      }
      let inc = this.voices.find(v => same(v) && (v.role === "main" || v.role === "hint") && (v.state === "loading" || v.state === "ready" || v.state === "starting") && !(w.force && v === this.cur));
      if (!inc) {
        if (this.retryAt[key] && now() < this.retryAt[key]) return;            // esperando para reintentar
        inc = this._acquire();
        if (!inc) return;
        if (inc === this.cur) return;
        this._prepare(inc, key, startAt, "main");
      }
      inc.role = "main"; inc.bed = w.bed; if (w.volume != null) inc.base = w.volume;
      this.voices.forEach(v => { if (v !== inc && v !== this.cur && v.role === "main" && (v.state === "loading" || v.state === "ready")) this._idle(v); });
      if (inc.state === "ready" && this.started && !this.paused && !this._hold()) { w.force = false; this._start(inc); }
      this._hintPrepare();
    },
    _hintPrepare() {
      const h = this.hintReq; if (!h || this._isBad(h.key) || !this.cfg.tracks[h.key].file) return;
      if (this.voices.some(v => v.key === h.key && Math.abs(v.startAt - h.startAt) < 0.5 && v.state !== "idle" && v.state !== "out")) return;
      if (this.want && this.want.key === h.key) return;
      if (this.retryAt[h.key] && now() < this.retryAt[h.key]) return;
      const free = this.voices.filter(v => v.state === "idle");
      if (free.length >= 2) this._prepare(free[0], h.key, h.startAt, "hint");
    },
    _idle(v) {
      clearTimeout(v.seekTimer); clearTimeout(v.readyTimer); clearTimeout(v.startTimer); clearTimeout(v.softT); v.softT = 0;
      v.tok++; v.state = "idle"; v.g = v.tg = 0; v.key = null; v.role = "main";
      try { v.el.pause(); } catch (e) {} v.el.muted = true;
    },

    /* ---------- arrancar / fundidos ---------- */
    _start(v) {
      if (v.state !== "ready" && !(v.state === "starting")) return;
      v.state = "starting"; v.startedAt = now();
      let p; try { p = v.el.play(); } catch (e) { return this._playErr(v, e); }
      if (p && p.then) p.then(() => this._onPlaying(v), err => this._playErr(v, err)); else this._onPlaying(v);
      clearTimeout(v.startTimer);
      v.startTimer = setTimeout(() => { if (v.state === "starting") this._fail(v, "no arrancó"); }, 7000);
    },
    _playErr(v, err) {
      const n = err && err.name;
      if (n === "AbortError") { if (v.state === "starting") v.state = "ready"; return; }
      clearTimeout(v.startTimer);
      if (n === "NotAllowedError") {                            // el navegador pide un toque: se reintenta con el siguiente
        if (v.state === "starting") v.state = "ready";
        if (!this.blocked) { this.blocked = true; this.log("bloqueado por el navegador: se reintenta con el próximo toque"); this.emit(); }
        this._armKick(); return;
      }
      this._fail(v, "play() " + (n || "falló"));
    },
    _onPlaying(v) {
      if (v.state !== "starting") return;
      clearTimeout(v.startTimer);
      v.state = "playing"; v.stuck = 0; v.lastT = v.el.currentTime;
      delete this.bad[v.key]; delete this.fails[v.key];
      const ms = v.role === "twin" ? LOOP_XF * 1000 : FADE_MS;
      this.voices.forEach(o => {
        if (o === v) return;
        if (o.state === "playing" || o.state === "starting") { if (o.role !== "hint") this._release(o, ms); }
        else if (o.role === "twin" && (o.state === "loading" || o.state === "ready")) this._idle(o);   // gemelo que ya no hace falta
      });
      this.cur = v; v.role = "main";
      this._fade(v, v.bed, ms);
      this.blocked = false; this.lastLive = now();
      Pad.stop();
      this.log("suena " + v.key + " @" + v.el.currentTime.toFixed(1));
      this.emit();
    },
    _release(o, ms) { if (o.state === "out") return; o.state = "out"; this._fade(o, 0, ms); },
    _fade(v, tg, ms) {
      if (!this.volOk) { v.g = v.tg = tg > 0 ? 1 : 0; v.rate = 0; return; }       // iPhone: no hay niveles intermedios, solo suena o no suena
      v.tg = tg;
      if (ms <= 0) { v.g = tg; v.rate = 0; } else v.rate = Math.abs(tg - v.g) * 1000 / ms;
    },
    _hold() { return !this.volOk && this.duck < 0.3; },        // iPhone: la música se pausa mientras suena una nota de voz

    /* ---------- control ---------- */
    unlock() {
      this.started = true;
      try { Sfx.ctx(); } catch (e) {}
      this._prime();
      this._reconcile();
      this.emit();
    },
    /** dentro de un gesto: cada reproductor se «activa» reproduciendo un silencio (o lo suyo, si ya tenía una canción cargada) */
    _prime() {
      this.voices.forEach(v => {
        if (v.unlocked) return;
        try {
          const idle = v.state === "idle", tok = v.tok;
          if (idle) { v.el.src = this.silent; v.el.muted = true; }
          /* si ya tenía una canción cargada (p. ej. la precarga de la siguiente), se activa y se vuelve a dejar QUIETA en su punto de
             entrada: si siguiera sonando en silencio, al llegar su sección entraría varios segundos después de su clímax */
          const rest = () => { if (!idle && v.tok === tok && (v.state === "loading" || v.state === "ready")) { try { v.el.pause(); if (v.metaOk && v.startAt > 1) v.el.currentTime = v.startAt; } catch (e) {} } };
          const p = v.el.play();
          if (p && p.then) p.then(() => { v.unlocked = true; rest(); }, e => { if (e && e.name !== "AbortError") v.unlocked = false; });
          else { v.unlocked = true; rest(); }
        } catch (e) { v.unlocked = false; }
      });
    },
    _armKick() {
      if (this._armed) return; this._armed = true;
      const evs = ["pointerdown", "touchend", "click", "keydown"];
      const h = () => { evs.forEach(e => document.removeEventListener(e, h, true)); this._armed = false; this.kick(); };
      evs.forEach(e => document.addEventListener(e, h, true));
    },
    /** reintenta (se llama en un toque, al volver a la pestaña o desde el vigilante) */
    kick() {
      if (!this.started) return;
      try { Sfx.ctx(); } catch (e) {}
      this._prime();
      this.voices.forEach(v => { if (v.state === "playing" && !this.paused && !this._hold()) this._resumeEl(v); });
      this._reconcile();
      if (this.blocked) setTimeout(() => { if (this.blocked) this._armKick(); }, 300);
    },
    _resumeEl(v) {
      try { const p = v.el.play(); p && p.catch && p.catch(e => { if (e && e.name === "NotAllowedError") { if (!this.blocked) { this.blocked = true; this.emit(); } this._armKick(); } }); } catch (e) {}
    },
    pause() { this.paused = true; this.emit(); },
    resume() {
      this.paused = false;
      if (this.elsPaused) this._playAll();
      this._reconcile(); this.emit();
    },
    toggle() { this.paused ? this.resume() : this.pause(); },
    setMuted(m) { this.muted = m; this.emit(); },
    toggleMute() { this.setMuted(!this.muted); },
    setDuck(v) { this.duck = v; if (this.elsPaused && !this.paused && !this._hold()) this._playAll(); },
    _playAll() { this.elsPaused = false; this.voices.forEach(v => { if (v.state === "playing") this._resumeEl(v); }); },
    _pauseAll() { this.elsPaused = true; this.voices.forEach(v => { if (v.state === "playing") try { v.el.pause(); } catch (e) {} }); },

    /* ---------- reloj (40 ms): niveles, repetición y vigilante ---------- */
    _tick() {
      const t = now(), dt = Math.min(0.25, (t - this._lt) / 1000); this._lt = t;
      const silencing = this.paused || this._hold(), mt = this.muted || silencing ? 0 : (this.volOk ? this.duck : 1);
      this.M = this.volOk ? approach(this.M, mt, dt / (mt > this.M ? 0.5 : (silencing ? 0.35 : 0.6))) : mt;
      if (silencing && this.M <= 0.001 && !this.elsPaused) this._pauseAll();
      this.voices.forEach(v => {
        if (v.state === "idle") return;
        if (v.g !== v.tg) v.g = approach(v.g, v.tg, v.rate * dt);
        const eff = clamp01(v.g * v.base * this.M);
        if (this.volOk) { try { if (Math.abs(v.el.volume - eff) > 0.004) v.el.volume = eff; } catch (e) {} }
        const mute = this.volOk ? eff < 0.001 : !(v.g > 0.5 && this.M > 0.5);
        if (v.el.muted !== mute) v.el.muted = mute;
        if (v.state === "out" && v.g <= 0.002) { this._idle(v); this._reconcile(); }
      });
      Pad.level(this.muted || this.paused ? 0 : this.duck);
      if (this.cur && this.cur.state === "playing" && !this.paused) this._loopCheck(this.cur);
      if (++this._n % 12 === 0) this._health(t);
    },
    /** repetición sin hueco: 9 s antes del final se prepara un gemelo en `startAt` y 2,2 s antes se hace el fundido cruzado */
    _loopCheck(v) {
      if (!v.loopTo) return;
      const el = v.el, rem = v.loopTo - el.currentTime, span = v.loopTo - v.startAt;
      if (span < LOOP_XF * 2 + 6) { if (rem <= 0.05 && !el.seeking) { try { el.currentTime = v.startAt; } catch (e) {} } return; }
      const tw = this.voices.find(o => o.role === "twin" && o.state !== "idle");
      if (!tw && rem < LOOP_PREP && rem > LOOP_XF * 0.5) { const o = this._acquire(true); if (o) this._prepare(o, v.key, v.startAt, "twin"); return; }
      if (tw && tw.state === "ready" && rem <= LOOP_XF + 0.1 && this.started && !this.paused) { this._start(tw); return; }
      if (rem <= 0.04 && !el.seeking && !(tw && (tw.state === "starting" || tw.state === "playing"))) { try { el.currentTime = v.startAt; } catch (e) {} this.log("salto directo en " + v.key); }
    },
    _hardLoop(v) { try { v.el.currentTime = v.startAt || 0; const p = v.el.play(); p && p.catch && p.catch(() => {}); } catch (e) {} },
    /** cada 0,5 s: ¿algo se atascó? ¿hay silencio? */
    _health(t) {
      const silencing = this.paused || this._hold();
      this.voices.forEach(v => {
        if (v.state === "loading" && t - v.t0 > 12000) this._fail(v, "tardó demasiado en cargar");
        if (v.state !== "playing" || silencing) return;
        const el = v.el;
        if (el.paused && !el.ended) { v.stuck += 500; this._resumeEl(v); }
        else if (!el.seeking && Math.abs(el.currentTime - v.lastT) < 0.02) { v.stuck += 500; if (v.stuck === 3000) this._resumeEl(v); if (v.stuck >= 8000 && v === this.cur) this._fail(v, "se atascó"); }
        else v.stuck = 0;
        v.lastT = el.currentTime;
      });
      if (!this.started || !this.want || silencing || this.muted) { this.lastLive = t; return; }
      const live = this._live();
      if (live && live.g > 0.05) { this.lastLive = t; return; }
      // nadie suena: reintentar y, si sigue así, música de respaldo
      if (t - this.lastLive > 2000) this._reconcile();
      if (t - this.lastLive > 6000) this._rescue();
    },
    _fail(v, why) {
      const key = v.key; this.log("FALLÓ " + key + ": " + why);
      const wasCur = v === this.cur;
      if (key) {
        const n = (this.fails[key] || 0) + 1;
        if (n >= 2 || v.state === "playing") { this.bad[key] = now() + BAD_MS; this.fails[key] = 0; }   // dos fallos seguidos (o se cayó sonando): se descarta un rato
        else { this.fails[key] = n; this.retryAt[key] = now() + 900; setTimeout(() => this._reconcile(), 950); }   // un reintento por si fue la red
      }
      this._idle(v);
      if (wasCur) this.cur = null;
      this._reconcile(); this.emit();
    },
    _rescue() {
      if (!this.started || this.paused || this.muted || this._hold()) return;
      Pad.start();
      this.emit();
    },
  };

  /* ---------- colchón musical de emergencia (solo si NINGUNA canción puede sonar) ---------- */
  const Pad = {
    on: false, nodes: null,
    start() {
      if (this.on) return;
      const c = Sfx.ctx(); if (!c) return;
      this.on = true; Music.log("colchón musical de respaldo");
      const out = c.createGain(); out.gain.value = 0; out.connect(c.destination);
      out.gain.setTargetAtTime(0.5, c.currentTime, 1.2);
      const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 820; lp.connect(out);
      const chords = [[110, 220, 261.63, 329.63], [87.31, 174.61, 220, 261.63], [130.81, 261.63, 329.63, 392], [98, 196, 246.94, 293.66]];
      const oscs = [0, 1, 2, 3].map(i => { const o = c.createOscillator(), g = c.createGain(); o.type = i === 0 ? "sine" : "triangle"; g.gain.value = i === 0 ? 0.16 : 0.075; o.detune.value = i * 3 - 4; o.connect(g); g.connect(lp); o.start(); return o; });
      let step = 0; const go = () => { chords[step++ % chords.length].forEach((f, i) => oscs[i].frequency.setTargetAtTime(f, c.currentTime, 1.1)); };
      go(); this.nodes = { out, oscs, timer: setInterval(go, 6500), lp };
    },
    level(v) { if (this.on && this.nodes) { const c = Sfx._ctx; if (c) this.nodes.out.gain.setTargetAtTime(0.5 * v, c.currentTime, 0.2); } },
    stop() {
      if (!this.on) return; const n = this.nodes; this.on = false; this.nodes = null;
      try { const c = Sfx._ctx; n.out.gain.setTargetAtTime(0, c.currentTime, 0.5); clearInterval(n.timer); setTimeout(() => { n.oscs.forEach(o => { try { o.stop(); } catch (e) {} }); try { n.out.disconnect(); } catch (e) {} }, 2500); } catch (e) {}
    },
  };

  /* ---------- Efectos de sonido (WebAudio, sin archivos) ---------- */
  const Sfx = {
    _ctx: null,
    ctx() {
      if (!this._ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this._ctx = new AC();
      }
      if (this._ctx.state === "suspended") this._ctx.resume();
      return this._ctx;
    },
    _out() { return Music.muted ? 0 : 1; },
    tone(freq, dur, type, vol, when, slideTo) {
      const c = this.ctx(); if (!c || !this._out()) return;
      const t0 = c.currentTime + (when || 0);
      const o = c.createOscillator(), g = c.createGain();
      o.type = type || "sine"; o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol || 0.15, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.05);
    },
    noise(dur, vol, when, hp) {
      const c = this.ctx(); if (!c || !this._out()) return;
      const t0 = c.currentTime + (when || 0);
      const buf = c.createBuffer(1, Math.max(1, c.sampleRate * dur), c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      const s = c.createBufferSource(); s.buffer = buf;
      const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = hp || 1200;
      const g = c.createGain(); g.gain.value = vol || 0.2;
      s.connect(f).connect(g).connect(c.destination); s.start(t0);
    },
    tap()    { this.tone(520, 0.08, "triangle", 0.08, 0, 760); },
    pop()    { this.tone(300, 0.14, "sine", 0.16, 0, 720); },
    tick()   { this.tone(880, 0.07, "square", 0.05); },
    beep()   { this.tone(1046, 0.14, "square", 0.07); },
    shutter() { this.noise(0.06, 0.35, 0, 2500); this.tone(180, 0.05, "square", 0.12); this.noise(0.12, 0.2, 0.07, 900); },
    whir(sec) {
      // motor de impresión: zumbido modulado + "clicks" de rodillo
      const c = this.ctx(); if (!c || !this._out()) return;
      const t0 = c.currentTime, o = c.createOscillator(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(70, t0); o.frequency.linearRampToValueAtTime(110, t0 + sec * 0.8);
      lfo.frequency.value = 22; lg.gain.value = 18; lfo.connect(lg).connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.07, t0 + 0.2); g.gain.setValueAtTime(0.07, t0 + sec - 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t0 + sec);
      o.connect(g).connect(c.destination); o.start(t0); lfo.start(t0); o.stop(t0 + sec + 0.1); lfo.stop(t0 + sec + 0.1);
      for (let i = 0; i < sec * 6; i++) this.noise(0.03, 0.05, i / 6, 3000);
    },
    ding()   { this.tone(1318, 0.5, "sine", 0.14); this.tone(1760, 0.7, "sine", 0.1, 0.12); },
    crinkle() { for (let i = 0; i < 14; i++) this.noise(0.035 + Math.random() * 0.04, 0.12 + Math.random() * 0.1, i * 0.045 + Math.random() * 0.03, 2600 + Math.random() * 2400); this.tone(220, 0.25, "triangle", 0.05, 0.1, 520); },
    whoosh() { const c = this.ctx(); if (!c || !this._out()) return; const t0 = c.currentTime, d = 1.4, buf = c.createBuffer(1, c.sampleRate * d, c.sampleRate), ch = buf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1); const s = c.createBufferSource(); s.buffer = buf; const f = c.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 1.2; f.frequency.setValueAtTime(300, t0); f.frequency.exponentialRampToValueAtTime(5200, t0 + d * .8); const g = c.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.16, t0 + d * .45); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); s.connect(f).connect(g).connect(c.destination); s.start(t0); },
    unlock() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.35, "triangle", 0.1, i * 0.09)); },
  };

  window.Music = Music;
  window.Sfx = Sfx;
})();
