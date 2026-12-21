/* Fotomatón: máquina interactiva, tira que sale de la ranura y descarga PNG.
   Por defecto (`booth.auto`) al entrar sale SOLA la tira con las fotos de `booth.photos` (sin elegir nada) y la persona puede pulsar
   «Tomarme fotos» para usar la cámara en vivo. Con `auto:false` se muestran los dos botones como antes.
   Las fotos se procesan SOLO en el navegador (canvas); nada se envía a ningún servidor. */
(function () {
  const W = 600, H = 1760;           // coordenadas de diseño de la tira (se renderiza a 2x)
  const SCALE = 2;

  const wait = ms => new Promise(r => setTimeout(r, ms));
  const $ = (el, sel) => el.querySelector(sel);

  function loadImg(src) {
    return new Promise(res => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = () => res(null);
      im.src = src;
    });
  }
  function placeholder(n) {
    const c = document.createElement("canvas"); c.width = 800; c.height = 600;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 800, 600); g.addColorStop(0, "#ff6aa8"); g.addColorStop(1, "#6a4dff");
    x.fillStyle = g; x.fillRect(0, 0, 800, 600);
    x.fillStyle = "#ffffffcc"; x.font = "900 90px Figtree, Unbounded, sans-serif"; x.textAlign = "center"; x.fillText("Foto " + n, 400, 330);
    return c;
  }
  function cover(ctx, img, x, y, w, h, radius) {
    ctx.save();
    ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); ctx.clip();
    const iw = img.width || img.videoWidth, ih = img.height || img.videoHeight;
    const s = Math.max(w / iw, h / ih), dw = iw * s, dh = ih * s;
    ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    ctx.restore();
  }
  function wrapText(ctx, text, x, y, maxW, lh) {
    const words = text.split(" "); let line = "";
    const lines = [];
    words.forEach(w => { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    lines.push(line);
    lines.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
    return lines.length;
  }

  function dateText(cfg) {
    if (cfg.dateText && cfg.dateText !== "auto") return cfg.dateText;
    const d = new Date();
    return [String(d.getDate()).padStart(2, "0"), String(d.getMonth() + 1).padStart(2, "0"), d.getFullYear()].join(" · ");
  }

  /** Dibuja la tira completa y devuelve un canvas (alta resolución). */
  async function renderStrip(photos, WR) {
    try { await document.fonts.load("900 34px Figtree"); await document.fonts.load("700 22px Figtree"); await document.fonts.load("800 30px Unbounded"); } catch (e) {}
    const b = WR.booth, col = b.stripColors || {};
    const c = document.createElement("canvas"); c.width = W * SCALE; c.height = H * SCALE;
    const x = c.getContext("2d"); x.scale(SCALE, SCALE);
    // fondo
    const g = x.createLinearGradient(0, 0, W * 0.4, H); g.addColorStop(0, col.top || "#ff4f9a"); g.addColorStop(1, col.bottom || "#7b4dff");
    x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, W, H, 18); x.fill();
    // formas decorativas
    x.save(); x.beginPath(); x.roundRect(0, 0, W, H, 18); x.clip();
    x.globalAlpha = 0.18; x.fillStyle = "#fff";
    [[520, 140, 110], [60, 860, 90], [540, 1500, 130], [40, 300, 50]].forEach(([cx, cy, r]) => { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); });
    x.globalAlpha = 0.14; x.strokeStyle = "#fff"; x.lineWidth = 10;
    [[90, 1200, 70], [510, 640, 60]].forEach(([cx, cy, r]) => { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); });
    x.restore();
    // cabecera
    x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "800 20px Figtree, Unbounded, sans-serif";
    if ("letterSpacing" in x) x.letterSpacing = "6px";
    x.fillText("NUESTRO WRAPPED · FOTOMATÓN", W / 2, 56);
    if ("letterSpacing" in x) x.letterSpacing = "0px";
    // fotos
    const pw = 440, ph = 330, px = (W - pw) / 2, gap = 20;
    let y = 84;
    for (let i = 0; i < 4; i++) {
      x.save(); x.shadowColor = "#0006"; x.shadowBlur = 18; x.shadowOffsetY = 6;
      x.fillStyle = col.paper || "#fff7ee"; x.beginPath(); x.roundRect(px - 12, y - 12, pw + 24, ph + 24, 10); x.fill(); x.restore();
      const im = photos[i] || placeholder(i + 1);
      cover(x, im, px, y, pw, ph, 4);
      y += ph + gap + 24;
    }
    // pie
    x.fillStyle = "#fff"; x.textAlign = "center";
    if (b.onlyPhrase) { x.font = "900 40px Figtree, Unbounded, sans-serif"; wrapText(x, b.phrase, W / 2, y + 48, 540, 46); return c; }
    const names = b.names || `${WR.to} & ${WR.from}`;
    x.font = "900 40px Figtree, Unbounded, sans-serif"; x.fillText(names, W / 2, y + 10);
    x.font = "800 22px Figtree, Unbounded, sans-serif"; x.globalAlpha = 0.9;
    if ("letterSpacing" in x) x.letterSpacing = "4px";
    x.fillText(dateText(WR), W / 2, y + 48);
    if ("letterSpacing" in x) x.letterSpacing = "0px";
    x.globalAlpha = 1;
    x.font = "700 italic 25px Figtree, Unbounded, sans-serif";
    wrapText(x, "“" + b.phrase + "”", W / 2, y + 92, 460, 32);
    return c;
  }

  /** Descarga un Blob. Usa la capacidad "downloads" si la página corre dentro de un visor que la ofrece. */
  async function saveBlob(blob, filename) {
    try {
      if (window.claude && window.claude.use) {
        const d = await window.claude.use("downloads");
        if (d) { await d.save({ filename, data: blob }); return true; }
      }
    } catch (e) { if (e && e.code === "declined") return false; }
    const url = URL.createObjectURL(blob), a = document.createElement("a");
    a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  }

  function create(root, WR, hooks) {
    const B = WR.booth, AUTO = B.auto !== false;   // AUTO: sale sola la tira con `photos`; la cámara es opcional
    let stream = null, busy = false, dead = false, canvas = null, freed = false, dragY = 0;
    let run = 0, kind = "photos", timer = 0, unbindDrag = null;   // run: número de la secuencia en marcha (al cambiar de una a otra, la anterior se corta)

    root.innerHTML = `
      <div class="booth-head">
        <div class="kicker rise" style="--d:0">${B.heading}</div>
        <div class="small rise" style="--d:1" data-sub>${AUTO ? (B.subAuto || B.sub) : B.sub}</div>
        ${AUTO ? `<button class="cam-alt rise" style="--d:2" data-cam>📷 ${B.optionCamera}</button>` : ""}
      </div>
      <div class="machine rise" style="--d:2" data-machine>
        <div class="cabinet">
          <div class="sign">FOTOMATÓN</div>
          <div class="bulbs">${"<i></i>".repeat(9)}</div>
          <div class="viewport"><div class="lens" data-lens><video playsinline muted autoplay></video><img class="shot" alt="" draggable="false"><div class="flash" data-flash></div></div></div>
          <div class="panel">
            <div><div class="lcd" data-lcd>${AUTO ? "Preparando<br>fotos…" : "Elige una opción"}</div><div class="shotdots" data-dots><i></i><i></i><i></i><i></i></div></div>
            <button class="bigbtn off" data-big aria-label="Botón del fotomatón"></button>
          </div>
        </div>
        <div class="slot-area"></div>
        <div class="printer" data-printer>
          <div class="strip" data-strip hidden><img alt="Tira de fotos" draggable="false"></div>
          <div class="grabhint" data-grab hidden>↓ Arrastra la tira hacia abajo</div>
        </div>
      </div>
      ${AUTO ? "" : `<div class="booth-opts rise" style="--d:4" data-opts>
        <button class="btn accent" data-cam>📷 ${B.optionCamera}</button>
        <button class="btn ghost" data-photos>🖼️ ${B.optionPhotos}</button>
      </div>`}
      <div class="camwarn" data-warn hidden></div>`;

    const q = s => $(root, s);
    const lcd = q("[data-lcd]"), lens = q("[data-lens]"), video = $(lens, "video"), shotImg = $(lens, ".shot"), flash = q("[data-flash]"),
      dots = [...root.querySelectorAll("[data-dots] i")], big = q("[data-big]"),
      choices = q("[data-opts]") || q("[data-cam]"),          // lo que se oculta mientras la cámara está en uso (los dos botones, o solo «Tomarme fotos»)
      sub = q("[data-sub]"), warn = q("[data-warn]"), printer = q("[data-printer]"), stripEl = q("[data-strip]"), grab = q("[data-grab]");

    const say = (html) => { lcd.innerHTML = html; };
    const setDots = n => dots.forEach((d, i) => d.classList.toggle("on", i < n));
    const alive = my => !dead && my === run;
    const setSub = () => { if (AUTO) sub.innerHTML = kind === "camera" ? (B.subCamera || "Sonríe, ahora te toca a ti") : (B.subAuto || B.sub); };
    const showShot = im => { try { shotImg.src = im instanceof HTMLImageElement ? im.src : im.toDataURL("image/jpeg", .85); lens.classList.add("showing"); } catch (e) {} };
    const hideShot = () => lens.classList.remove("showing");

    /** corta lo que esté en marcha y deja la máquina en reposo (sin texto ni botones: eso lo pone quien la llama) */
    function cancel() {
      run++; stopCamera(); hideShot();
      const ov = root.querySelector(".freed"); if (ov) ov.remove();
      if (unbindDrag) { unbindDrag(); unbindDrag = null; }
      freed = false; busy = false; canvas = null; dragY = 0;
      stripEl.hidden = true; stripEl.classList.remove("printing", "grabbable"); stripEl.style.transition = ""; stripEl.style.removeProperty("--y"); stripEl._release = null;
      grab.hidden = true; printer.classList.remove("drag");
      setDots(0); big.classList.add("off"); warn.hidden = true;
    }
    /** empieza una secuencia nueva: "photos" (nuestras fotos, sin elegir) o "camera" (la cámara en vivo) */
    function begin(k) {
      cancel(); const my = run;
      return k === "camera" ? startCamera(my) : usePhotos(my);
    }

    async function startCamera(my) {
      busy = true; kind = "camera"; setSub();
      warn.hidden = true; choices.hidden = true;
      say("Pidiendo<br>cámara…");
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error("no-api");
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
        if (!alive(my)) return stopCamera();
        video.srcObject = stream; await video.play().catch(() => {});
        lens.classList.add("live");
      } catch (e) {
        if (!alive(my)) return;
        stopCamera();
        const denied = e && (e.name === "NotAllowedError" || e.name === "SecurityError");
        say("Sin cámara<br>:(");
        hooks.toast && hooks.toast("Cámara no disponible");
        warn.hidden = false;
        if (AUTO) {
          // sin cámara no se queda vacío: salen nuestras fotos
          warn.textContent = (denied ? "No tenemos permiso para usar la cámara (puedes activarla en los ajustes del navegador)." : "No encontramos una cámara disponible (la cámara requiere HTTPS).") + " Mientras tanto, aquí están nuestras fotos.";
          await wait(2300); if (!alive(my)) return;
          return begin("photos");
        }
        busy = false; choices.hidden = false;
        warn.textContent = denied
          ? "No tenemos permiso para usar la cámara. Puedes activarla en los ajustes del navegador o elegir “" + B.optionPhotos + "”."
          : "No encontramos una cámara disponible (la cámara requiere HTTPS). Elige “" + B.optionPhotos + "”.";
        return;
      }
      say("¡Sonríe!"); Sfx.pop();
      await wait(1300); if (!alive(my)) return stopCamera();
      const shots = [];
      for (let i = 0; i < 4; i++) {
        const secs = i === 0 ? 3 : 2;
        for (let s = secs; s >= 1; s--) {
          say(`<div><div style="font-size:.75em;opacity:.8">FOTO ${i + 1}/4</div><span class="cnt">${s}</span></div>`);
          Sfx.tick(); await wait(s === 1 ? 900 : 1000);
          if (!alive(my)) return stopCamera();
        }
        flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go");
        Sfx.shutter();
        const cv = document.createElement("canvas"); cv.width = 800; cv.height = 600;
        const cx = cv.getContext("2d");
        cx.translate(800, 0); cx.scale(-1, 1);          // espejo (como un selfie)
        cover(cx, video, 0, 0, 800, 600, 0);
        shots.push(cv); setDots(i + 1);
        await wait(450); if (!alive(my)) return stopCamera();
      }
      stopCamera();
      await produce(shots, my);
    }
    function stopCamera() {
      if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
      video.srcObject = null; lens.classList.remove("live");
    }

    /** nuestras fotos: la máquina «toma» las 4 fotos de `booth.photos` (se ven en la lente) y saca la tira, sin que nadie elija nada */
    async function usePhotos(my) {
      busy = true; kind = "photos"; setSub();
      warn.hidden = true; choices.hidden = !AUTO;       // en modo automático «Tomarme fotos» sigue a la mano mientras sale la tira
      say("¡Sonríe!"); Sfx.pop();
      const loading = Promise.all(B.photos.slice(0, 4).map(loadImg));
      await wait(900); const imgs = await loading;
      if (!alive(my)) return;
      for (let i = 0; i < 4; i++) if (!imgs[i]) imgs[i] = placeholder(i + 1);
      for (let i = 0; i < 4; i++) {
        for (let s = i === 0 ? 3 : 2; s >= 1; s--) {
          say(`<div><div style="font-size:.75em;opacity:.8">FOTO ${i + 1}/4</div><span class="cnt">${s}</span></div>`);
          Sfx.tick(); await wait(430);
          if (!alive(my)) return;
        }
        flash.classList.remove("go"); void flash.offsetWidth; flash.classList.add("go"); Sfx.shutter();
        showShot(imgs[i]); setDots(i + 1);
        await wait(520); if (!alive(my)) return;
      }
      await wait(250); if (!alive(my)) return;
      hideShot();
      await produce(imgs, my);
    }

    async function produce(photos, my) {
      say("Revelando<br>tu tira…");
      const c = await renderStrip(photos, WR); if (!alive(my)) return;
      canvas = c;
      const im = stripEl.querySelector("img");
      im.src = canvas.toDataURL("image/png");
      await im.decode().catch(() => {}); if (!alive(my)) return;
      stripEl.hidden = false;
      stripEl.style.removeProperty("--y");
      stripEl.classList.remove("grabbable");
      Sfx.shutter();
      await wait(350); if (!alive(my)) return;
      Sfx.whir(5);
      // la tira sale lentamente de la ranura
      stripEl.classList.add("printing");
      say("Imprimiendo…");
      big.classList.add("off");
      await wait(5200 + 100); if (!alive(my)) return;
      // queda a medias: se puede arrastrar hacia abajo para terminar de sacarla
      const h = stripEl.offsetHeight;
      stripEl.classList.remove("printing");
      stripEl.classList.add("grabbable");
      dragY = -h * 0.5;
      stripEl.style.setProperty("--y", dragY + "px");
      printer.classList.add("drag");
      grab.hidden = false;
      say("Listo ✔<br>Sácala ↓"); Sfx.ding();
      big.classList.remove("off");
      bindDrag(h, my);
    }

    function bindDrag(h, my) {
      let startY = 0, startDrag = 0, dragging = false, last = 0;
      const clamp = v => Math.max(-h * 0.5, Math.min(h * 0.35, v));
      const down = e => { dragging = true; startY = e.clientY; startDrag = dragY; stripEl.setPointerCapture && stripEl.setPointerCapture(e.pointerId); grab.hidden = true; e.preventDefault(); };
      const move = e => {
        if (!dragging) return;
        dragY = clamp(startDrag + (e.clientY - startY));
        stripEl.style.setProperty("--y", dragY + "px");
        if (Math.abs(dragY - last) > 18) { Sfx.tick(); last = dragY; }
        if (dragY > -h * 0.08) { dragging = false; release(); }
      };
      const up = () => { if (!dragging) return; dragging = false; if (dragY > -h * 0.3) release(); else grab.hidden = false; };
      const release = () => {
        if (!alive(my) || freed) return;
        stripEl.style.transition = "transform .5s cubic-bezier(.2,.8,.2,1)";
        dragY = h * 0.3; stripEl.style.setProperty("--y", dragY + "px");
        setTimeout(() => { if (alive(my)) finish(); }, 450);
      };
      const click = () => { if (Math.abs(dragY + h * 0.5) < 6) release(); };   // accesibilidad: tocar la tira (sin arrastrar) también la saca
      stripEl.addEventListener("pointerdown", down);
      stripEl.addEventListener("pointermove", move);
      stripEl.addEventListener("pointerup", up);
      stripEl.addEventListener("pointercancel", up);
      stripEl.addEventListener("click", click);
      grab.style.pointerEvents = "auto"; grab.style.cursor = "pointer"; grab.addEventListener("click", release);
      stripEl._release = release;
      unbindDrag = () => {       // al cortar una secuencia se quitan los eventos, para que no se acumulen al repetir
        stripEl.removeEventListener("pointerdown", down); stripEl.removeEventListener("pointermove", move);
        stripEl.removeEventListener("pointerup", up); stripEl.removeEventListener("pointercancel", up);
        stripEl.removeEventListener("click", click); grab.removeEventListener("click", release);
      };
    }

    function finish() {
      if (freed || dead) return; freed = true;
      Sfx.ding();
      printer.classList.remove("drag");
      // la otra opción siempre está a la mano: tras nuestras fotos, «Tomarme fotos»; tras la cámara, repetir o volver a nuestras fotos
      const others = !AUTO ? `<button class="btn ghost small" data-again>↺ Repetir</button>`
        : kind === "photos" ? `<button class="btn ghost small" data-cam2>📷 ${B.optionCamera}</button>`
        : `<button class="btn ghost small" data-again>↺ Repetir</button><button class="btn ghost small" data-own>🖼️ ${B.optionPhotos}</button>`;
      const ov = document.createElement("div"); ov.className = "freed";
      ov.innerHTML = `
        <div class="kicker" style="text-align:center">¡Tu recuerdo nuevo!</div>
        <div class="strip-final"><img alt="Tu tira de fotos" src="${canvas.toDataURL("image/png")}"></div>
        <div class="actions">
          <button class="btn accent" data-save>⬇ Guardar tira</button>
          ${others}
        </div>`;
      root.appendChild(ov);
      stripEl.hidden = true;
      ov.querySelector("[data-save]").addEventListener("click", save);
      const on = (sel, fn) => { const b = ov.querySelector(sel); b && b.addEventListener("click", () => { Sfx.tap(); fn(); }); };
      on("[data-cam2]", () => begin("camera"));
      on("[data-own]", () => begin("photos"));
      on("[data-again]", () => AUTO ? begin(kind) : reset());
      hooks.done && hooks.done(canvas.toDataURL("image/png"));
    }

    function save() {
      if (!canvas) return;
      canvas.toBlob(blob => {
        if (!blob) return;
        saveBlob(blob, "nuestra-tira-fotomaton.png").then(ok => { if (ok) { hooks.toast && hooks.toast("Tira guardada ✔"); Sfx.pop(); } });
      }, "image/png");
    }

    /** vuelve al reposo (solo con `auto:false`: de nuevo los dos botones) */
    function reset() {
      cancel(); kind = "photos"; setSub();
      say(AUTO ? "Preparando<br>fotos…" : "Elige una opción");
      choices.hidden = false;
    }

    q("[data-cam]").addEventListener("click", () => { Sfx.tap(); begin("camera"); });
    const bp = q("[data-photos]"); bp && bp.addEventListener("click", () => { Sfx.tap(); begin("photos"); });
    big.addEventListener("click", () => {
      Sfx.tap();
      if (stripEl._release && !freed) stripEl._release();
      else if (!busy && !freed) { if (AUTO) begin("photos"); else hooks.toast && hooks.toast("Elige una opción para empezar"); }
    });

    // modo automático: cuando termina de aparecer la máquina, empieza sola la sesión con nuestras fotos
    if (AUTO) timer = setTimeout(() => { if (!dead && !busy && !freed) begin("photos"); }, 900);

    return { destroy() { dead = true; clearTimeout(timer); stopCamera(); }, reset, save, get done() { return freed; } };
  }

  /* ---- keyframes dependientes del tamaño de la tira (se inyectan una vez) ---- */
  const st = document.createElement("style");
  st.textContent = `@keyframes print{from{transform:translateY(calc(-100% - 20px))}to{transform:translateY(-50%)}}`;
  document.head.appendChild(st);

  window.Booth = { create, renderStrip, loadImg, saveBlob };
})();
