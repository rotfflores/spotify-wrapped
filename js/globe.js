/* Nuestro Wrapped · globo «mapa de calor» de la sección Alma gemela.
   Dibuja la Tierra en proyección ortográfica sobre un <canvas> 2D (sin librerías, sin imágenes y sin internet):
   - los continentes salen de una máscara tierra/mar de 0,5° (js/globe-data.js, Natural Earth) suavizada y muestreada de forma bilineal;
   - el color es un campo «térmico» procedural (ruido suave + focos de calor) que pasa por una paleta turquesa → lila → coral → oliva;
   - alrededor lleva un anillo verde difuminado, como el lente del video de referencia.
   Dos escenas: «intro» (globo grande que asoma por abajo y gira despacio) y «reveal» (lente que gira por el mundo y aterriza
   en la ciudad: lat/lon de WRAPPED.soul). Solo anima mientras la pantalla está visible; con «reducir movimiento» dibuja el cuadro final. */
(function () {
  const RAD = Math.PI / 180;
  let ready = false, MW = 0, MH = 0, COV = null, HW = 360, HH = 180, HEAT = null, LUT = null;

  /* ---------- datos: máscara, suavizado, calor y paleta (una sola vez, al primer uso) ---------- */
  function decodeMask() {
    const M = window.GLOBE_MASK; if (!M) return false;
    MW = M.w; MH = M.h;
    const bin = new Uint8Array(MW * MH), runs = M.rle.split(".");
    let pos = 0, v = 0;
    for (let i = 0; i < runs.length; i++) {
      const n = parseInt(runs[i], 36);
      if (v) bin.fill(255, pos, pos + n);
      pos += n; v ^= 1;
    }
    // dos pasadas de desenfoque 3×3 (con vuelta en longitud) para que las costas sean suaves al ampliar
    let a = bin, b = new Uint8Array(bin.length);
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < MH; y++) {
        const y0 = Math.max(0, y - 1) * MW, y1 = y * MW, y2 = Math.min(MH - 1, y + 1) * MW;
        for (let x = 0; x < MW; x++) {
          const xl = (x + MW - 1) % MW, xr = (x + 1) % MW;
          b[y1 + x] = (a[y0 + xl] + a[y0 + x] + a[y0 + xr] + a[y1 + xl] + a[y1 + x] + a[y1 + xr] + a[y2 + xl] + a[y2 + x] + a[y2 + xr]) / 9;
        }
      }
      const t = a; a = b; b = t;
    }
    COV = a;
    return true;
  }

  function hash3(x, y, z) {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  function vnoise(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), fx = fade(x - xi), fy = fade(y - yi), fz = fade(z - zi);
    const l = (a, b, t) => a + (b - a) * t;
    return l(
      l(l(hash3(xi, yi, zi), hash3(xi + 1, yi, zi), fx), l(hash3(xi, yi + 1, zi), hash3(xi + 1, yi + 1, zi), fx), fy),
      l(l(hash3(xi, yi, zi + 1), hash3(xi + 1, yi, zi + 1), fx), l(hash3(xi, yi + 1, zi + 1), hash3(xi + 1, yi + 1, zi + 1), fx), fy), fz);
  }
  /* focos de calor [lat, lon, fuerza, radio en grados]: zonas muy pobladas y, claro, la ciudad del alma gemela (se añade al crear la escena) */
  const HOT = [[19.4, -99.1, .85, 7], [40.5, -76, .8, 9], [36, -120, .5, 8], [48.5, 12, 1, 11], [55, 37, .7, 8], [47, 29, .55, 6], [23, 78, .85, 10],
    [32, 116, .9, 9], [36, 138, .7, 6], [-22, -46, .7, 9], [8, 7, .55, 7], [30, 31, .55, 6], [-34, 150, .5, 7], [-34.6, -58.4, .5, 7], [51.5, 0, .5, 5]];
  function buildHeat(extra) {
    const hot = HOT.concat(extra || []);
    HEAT = new Uint8Array(HW * HH);
    for (let j = 0; j < HH; j++) {
      const lat = (90 - (j + .5)) * RAD, cl = Math.cos(lat), sl = Math.sin(lat);
      for (let i = 0; i < HW; i++) {
        const lon = ((i + .5) - 180) * RAD, px = cl * Math.cos(lon), py = sl, pz = cl * Math.sin(lon);
        let h = .52 * vnoise(px * 1.7 + 9, py * 1.7 + 3, pz * 1.7 + 5) + .30 * vnoise(px * 3.6 + 17, py * 3.6 + 11, pz * 3.6 + 2) + .18 * vnoise(px * 7.5 + 4, py * 7.5 + 29, pz * 7.5 + 13);
        for (let k = 0; k < hot.length; k++) {
          const H = hot[k], la = H[0] * RAD, lo = H[1] * RAD;
          const dot = px * Math.cos(la) * Math.cos(lo) + py * Math.sin(la) + pz * Math.cos(la) * Math.sin(lo);
          const d = Math.acos(Math.max(-1, Math.min(1, dot))) / RAD / H[3];
          if (d < 3) h += H[2] * .5 * Math.exp(-d * d * 1.1);
        }
        HEAT[j * HW + i] = Math.max(0, Math.min(255, Math.round((.40 + (h - .5) * 2.1) * 255)));
      }
    }
  }
  function buildLut() {
    const stops = [[0, [47, 184, 196]], [.2, [86, 224, 216]], [.38, [168, 216, 255]], [.52, [155, 140, 255]], [.66, [255, 126, 122]], [.8, [255, 86, 72]], [.92, [201, 137, 58]], [1, [127, 138, 42]]];
    LUT = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) {
      const t = i / 255; let k = 0; while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
      const a = stops[k], b = stops[k + 1], f = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])));
      for (let c = 0; c < 3; c++) LUT[i * 3 + c] = Math.round(a[1][c] + (b[1][c] - a[1][c]) * f);
    }
  }
  function prepare(extraHot) {
    if (ready) return true;
    if (!decodeMask()) return false;
    buildHeat(extraHot); buildLut(); ready = true; return true;
  }

  /* ---------- dibujo de un cuadro ---------- */
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  /** muestreo bilineal de una textura de 1 canal (con vuelta en longitud) */
  function tex(arr, w, h, u, v) {
    let x = u * w - .5, y = v * h - .5;
    const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
    const xa = ((x0 % w) + w) % w, xb = (xa + 1) % w, ya = Math.max(0, Math.min(h - 1, y0)), yb = Math.max(0, Math.min(h - 1, y0 + 1));
    return (arr[ya * w + xa] * (1 - fx) + arr[ya * w + xb] * fx) * (1 - fy) + (arr[yb * w + xa] * (1 - fx) + arr[yb * w + xb] * fx) * fy;
  }

  /** anillo verde difuminado alrededor del limbo (más cálido arriba a la izquierda), como el lente del video */
  function aura(ctx, cx, cy, R, k) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k;
    let g = ctx.createRadialGradient(cx, cy, R * .78, cx, cy, R * 1.36);
    g.addColorStop(0, "rgba(58,120,40,0)"); g.addColorStop(.26, "rgba(74,138,46,.62)"); g.addColorStop(.42, "rgba(66,120,38,.66)");
    g.addColorStop(.68, "rgba(40,76,30,.34)"); g.addColorStop(1, "rgba(30,50,26,0)");
    ctx.fillStyle = g; ctx.fillRect(cx - R * 1.5, cy - R * 1.5, R * 3, R * 3);
    g = ctx.createRadialGradient(cx - R * .5, cy - R * .62, R * .15, cx - R * .5, cy - R * .62, R * .9);
    g.addColorStop(0, "rgba(176,92,48,.5)"); g.addColorStop(.5, "rgba(140,70,40,.22)"); g.addColorStop(1, "rgba(140,70,40,0)");
    ctx.fillStyle = g; ctx.fillRect(cx - R * 1.5, cy - R * 1.5, R * 3, R * 3);
    ctx.restore();
  }

  /** v = {cx, cy, r, lat, lon (grados), aura} en píxeles del lienzo */
  function drawFrame(st, v) {
    const { ctx, w, h, img, off, offCtx } = st;
    ctx.clearRect(0, 0, w, h);
    aura(ctx, v.cx, v.cy, v.r, v.aura == null ? 1 : v.aura);
    const data = img.data; data.fill(0);
    const R = v.r, la0 = v.lat * RAD, lo0 = v.lon * RAD, s0 = Math.sin(la0), c0 = Math.cos(la0);
    const y1 = Math.max(0, Math.floor(v.cy - R)), y2 = Math.min(h - 1, Math.ceil(v.cy + R));
    const TWO_PI = Math.PI * 2, invPi = 1 / Math.PI;
    for (let y = y1; y <= y2; y++) {
      const yy = (v.cy - y - .5) / R, rr = 1 - yy * yy; if (rr <= 0) continue;
      const hw = Math.sqrt(rr) * R, x1 = Math.max(0, Math.floor(v.cx - hw)), x2 = Math.min(w - 1, Math.ceil(v.cx + hw));
      for (let x = x1; x <= x2; x++) {
        const xx = (x + .5 - v.cx) / R, q = rr - xx * xx; if (q <= 0) continue;
        const z = Math.sqrt(q), sinφ = yy * c0 + z * s0;
        const φ = Math.asin(sinφ > 1 ? 1 : sinφ < -1 ? -1 : sinφ);
        let λ = lo0 + Math.atan2(xx, z * c0 - yy * s0);
        let u = (λ + Math.PI) / TWO_PI; u -= Math.floor(u);
        const vv = (Math.PI / 2 - φ) * invPi;
        const cov = tex(COV, MW, MH, u, vv) / 255;                       // 0 mar … 1 tierra (suave)
        const land = smooth(.36, .64, cov);
        const limb = smooth(0, .24, z);                                  // borde del disco suave (≈ 2–3 px)
        let r = 10, g = 10, b = 13;
        if (land > 0) {
          const t = tex(HEAT, HW, HH, u, vv) | 0, li = Math.max(0, Math.min(255, t)) * 3;
          const rim = Math.max(0, 1 - Math.abs(cov * 2 - 1) * 1.7) * .42;      // contorno claro en las costas
          const shade = .30 + .70 * smooth(0, .55, z);                    // se apaga hacia el borde
          const lr = LUT[li] + (255 - LUT[li]) * rim, lg = LUT[li + 1] + (255 - LUT[li + 1]) * rim, lb = LUT[li + 2] + (255 - LUT[li + 2]) * rim;
          r += (lr * shade - r) * land; g += (lg * shade - g) * land; b += (lb * shade - b) * land;
        }
        const o = (y * w + x) * 4;
        data[o] = r; data[o + 1] = g; data[o + 2] = b; data[o + 3] = limb * 255;
      }
    }
    offCtx.putImageData(img, 0, 0);
    ctx.drawImage(off, 0, 0);
  }

  /* ---------- escenas ---------- */
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const lerp = (a, b, t) => a + (b - a) * t;

  function scene(canvas, kind, opts) {
    opts = opts || {};
    const target = { lat: opts.lat != null ? opts.lat : 24, lon: opts.lon != null ? opts.lon : -104.65 };
    const st = { ctx: canvas.getContext("2d"), w: 0, h: 0, cw: 0, ch: 0, s: 1, img: null, off: document.createElement("canvas"), offCtx: null };
    st.offCtx = st.off.getContext("2d");
    let raf = 0, t0 = 0, last = 0, playing = false, ok = false;

    function size() {
      const cw = canvas.clientWidth, ch = canvas.clientHeight;
      if (!cw || !ch) return false;
      if (cw === st.cw && ch === st.ch && st.img) return true;
      st.cw = cw; st.ch = ch; st.s = Math.min(.7, 300 / cw);
      st.w = canvas.width = st.off.width = Math.max(40, Math.round(cw * st.s));
      st.h = canvas.height = st.off.height = Math.max(40, Math.round(ch * st.s));
      st.img = st.offCtx.createImageData(st.w, st.h);
      return true;
    }
    /** cámara según el momento: p = segundos desde que empezó */
    function camera(p) {
      const W = st.cw, H = st.ch, s = st.s;
      let cx, cy, r, lat, lon, au = 1;
      if (kind === "intro") {
        // globo enorme que asoma por abajo; gira despacio
        r = 1.12 * W; cx = .64 * W; cy = .55 * H + r;
        lat = 22; lon = lerp(100, 45, easeOut(Math.min(1, p / 14)));
      } else {
        const T1 = 3.2, T2 = 1.7;                          // giro del lente y aterrizaje (segundos)
        const lensR = .43 * W, lensCx = .5 * W, lensCy = .40 * H;
        const endR = .70 * W, endCx = .5 * W, endCy = .955 * H;         // casi la mitad superior del globo a la vista; la ciudad queda cerca del borde de arriba
        if (p < T1) {
          const k = easeOut(p / T1);
          cx = lensCx; cy = lensCy; r = lensR; lat = 12; lon = lerp(105, target.lon, k);
        } else {
          const k = ease(Math.min(1, (p - T1) / T2));
          cx = lerp(lensCx, endCx, k); cy = lerp(lensCy, endCy, k); r = lerp(lensR, endR, k);
          lat = lerp(12, target.lat - 44, k); lon = target.lon;
        }
      }
      return { cx: cx * s, cy: cy * s, r: r * s, lat, lon, aura: au };
    }
    const total = () => kind === "intro" ? 14 : 5;
    function frame(p) { if (ok) drawFrame(st, camera(p)); }
    function loop(now) {
      if (!playing) return;
      raf = requestAnimationFrame(loop);
      if (now - last < 33) return;                       // ~30 cuadros por segundo bastan para este efecto
      last = now;
      const p = (now - t0) / 1000;
      frame(Math.min(p, total()));
      if (p >= total()) { playing = false; cancelAnimationFrame(raf); }
    }
    const ctl = {
      /** empieza desde el principio (si la pantalla no tiene tamaño todavía, espera al siguiente cuadro) */
      start() {
        ctl.stop();
        ok = size() && prepare(opts.hot);
        if (!ok) return;
        if (opts.reduced && opts.reduced()) return ctl.settle();
        playing = true; t0 = performance.now(); last = 0; raf = requestAnimationFrame(loop);
      },
      stop() { playing = false; cancelAnimationFrame(raf); },
      /** cuadro final fijo (para «reducir movimiento» o para pausar) */
      settle() { ctl.stop(); ok = size() && prepare(opts.hot); if (ok) frame(total()); },
      /** dibuja el cuadro del segundo `p` de la animación (para pruebas y capturas) */
      seek(p) { ctl.stop(); ok = size() && prepare(opts.hot); if (ok) frame(Math.max(0, Math.min(total(), p))); },
      /** posición (px CSS, dentro del lienzo) de la ciudad en el cuadro final, para colocar el marcador */
      pin() {
        if (!size()) return null;
        const c = camera(total()), φ = target.lat * RAD, dl = (target.lon - c.lon) * RAD, la0 = c.lat * RAD;
        const x = Math.cos(φ) * Math.sin(dl), y = Math.cos(la0) * Math.sin(φ) - Math.sin(la0) * Math.cos(φ) * Math.cos(dl);
        return { x: (c.cx + x * c.r) / st.s, y: (c.cy - y * c.r) / st.s };
      },
      resize() { st.img = null; if (size() && ok) frame(playing ? Math.min((performance.now() - t0) / 1000, total()) : total()); },
    };
    return ctl;
  }

  window.Globe = {
    scene, prepare,
    /** prepara los datos con calma, cuando el navegador está libre */
    warm(hot) { const go = () => { try { prepare(hot); } catch (e) {} }; (window.requestIdleCallback || (f => setTimeout(f, 1800)))(go, { timeout: 4000 }); },
  };
})();
