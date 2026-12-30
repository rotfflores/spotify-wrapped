/* Nuestro Wrapped · efectos visuales propios (sin librerías ni recursos de terceros)
   - Térmico: campos de calor suavizados con paleta de mapa térmico (arcos, remolinos y cintas)
   - Warp: túnel de hiperespacio con estelas
   Solo se animan las pantallas visibles (.screen.in) y se respeta «reducir movimiento». */
window.FX = (function () {
  "use strict";
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  const mix = (a, b, t) => a + (b - a) * t;
  const TAU = Math.PI * 2;
  const mq = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  /* ---------- paletas: de «poco calor» (afuera, transparente) a «mucho calor» (centro) ---------- */
  function makeLUT(stops) {
    const out = new Uint8ClampedArray(256 * 4);
    for (let i = 0; i < 256; i++) {
      const p = i / 255; let k = 0;
      while (k < stops.length - 2 && p > stops[k + 1][0]) k++;
      const a = stops[k], b = stops[k + 1], t = clamp((p - a[0]) / (b[0] - a[0] || 1), 0, 1);
      for (let c = 0; c < 4; c++) out[i * 4 + c] = mix(a[c + 1], b[c + 1], t);
    }
    return out;
  }
  const PAL = {
    /* arcos de la portada: halo violeta → azul → borde cian → verde oliva → menta → durazno (de menos a más calor) */
    heat: [[0, 28, 18, 100, 0], [.10, 52, 34, 160, 80], [.22, 66, 60, 226, 205], [.34, 72, 92, 240, 250], [.43, 120, 200, 232, 255], [.50, 92, 134, 24, 255], [.66, 84, 120, 18, 255], [.80, 104, 142, 26, 255], [.88, 170, 236, 216, 255], [.95, 214, 250, 240, 255], [1, 252, 208, 140, 255]],
    /* remolinos y cintas: verde → rojo → violeta → azul → cian → blanco */
    rainbow: [[0, 0, 0, 0, 0], [.07, 24, 70, 40, 90], [.15, 84, 142, 28, 235], [.24, 236, 66, 52, 255], [.30, 255, 112, 44, 255], [.37, 178, 62, 206, 255], [.47, 74, 70, 238, 255], [.60, 56, 168, 236, 255], [.75, 124, 232, 226, 255], [.90, 226, 255, 250, 255], [1, 255, 255, 255, 255]],
    /* variante azul-violeta para pantallas de tarjetas y cierre */
    violet: [[0, 20, 10, 80, 0], [.18, 52, 36, 170, 140], [.40, 86, 70, 236, 235], [.62, 140, 150, 250, 255], [.82, 120, 232, 214, 255], [1, 214, 255, 244, 255]],
    /* variante cálida (fondo rojizo) */
    ember: [[0, 40, 10, 20, 0], [.18, 150, 30, 40, 150], [.40, 236, 66, 52, 240], [.62, 255, 140, 60, 255], [.82, 255, 214, 110, 255], [1, 255, 250, 220, 255]],
  };
  const LUT = {}; Object.keys(PAL).forEach(k => { LUT[k] = makeLUT(PAL[k]); });

  /* ---------- campos escalares ---------- */
  /* anillos concéntricos desde el centro de la pantalla; solo se ven dentro de un cono vertical (arriba y abajo) y se desvanecen hacia el centro */
  function fieldRipple(sp, asp) {
    const cx = sp.cx != null ? sp.cx : .5, cy = sp.cy != null ? sp.cy : .5, sx = sp.sx || 1.12, k = sp.k || 24, speed = sp.speed != null ? sp.speed : .12,
      a0 = sp.a0 != null ? sp.a0 : .34, a1 = sp.a1 != null ? sp.a1 : .95, r0 = sp.r0 != null ? sp.r0 : .15, r1 = sp.r1 != null ? sp.r1 : .3,
      amp = sp.amp != null ? sp.amp : .62, sharp = sp.sharp || 1, haze = sp.haze != null ? sp.haze : .27, h0 = sp.h0 != null ? sp.h0 : .16, h1 = sp.h1 != null ? sp.h1 : .5,
      grow = sp.grow != null ? sp.grow : .45;
    return (x, y, t) => {
      const py = y - cy, ay = Math.abs(py), px = (x - cx) * asp * sx, r = Math.sqrt(px * px + py * py);
      const phi = Math.atan2(Math.abs(px), ay), cone = 1 - sstep(a0, a1, phi), rad = sstep(r0, r1, r);
      let b = .5 + .5 * Math.cos(TAU * (k * r - speed * t)); if (sharp !== 1) b = Math.pow(b, sharp);
      const hz = haze * sstep(h0, h1, ay);                       // neblina azul-violeta hacia los bordes
      const a = amp * (1 - grow + grow * sstep(.2, .46, r));      // los anillos de afuera son más intensos
      const s = hz + cone * rad * a * b;
      return s > 1 ? 1 : s;
    };
  }
  function fieldSwirl(sp, asp) {
    const bl = (sp.blobs || []).map(b => { const a = (b.a || 0) * Math.PI / 180; return { x: b.x, y: b.y, rx: b.rx, ry: b.ry, c: Math.cos(a), s: Math.sin(a), amp: b.amp != null ? b.amp : 1, dx: b.dx || 0, dy: b.dy || 0, sp: b.sp || .3, ph: b.ph || 0 }; });
    const warp = sp.warp != null ? sp.warp : .03, seed = sp.seed || 0;
    return (x, y, t) => {
      const xx = x + warp * Math.sin(7 * y + t * .5 + seed), yy = y + warp * Math.sin(6 * x - t * .4 + seed * 1.7);
      let F = 0;
      for (let i = 0; i < bl.length; i++) {
        const b = bl[i], bx = b.x + b.dx * Math.sin(t * b.sp + b.ph), by = b.y + b.dy * Math.cos(t * b.sp * .83 + b.ph);
        const u = (xx - bx) * asp, v = yy - by, uu = u * b.c + v * b.s, vv = -u * b.s + v * b.c;
        F += b.amp * Math.exp(-(uu * uu / (b.rx * b.rx) + vv * vv / (b.ry * b.ry)));
      }
      return .9 * (1 - Math.exp(-1.45 * F));
    };
  }
  /* cintas curvas tipo arcoíris: cada trayectoria es y = y0 + a1·x + a2·x² (x e y de 0 a 1) con un perfil de bandas (desfase, ancho, intensidad) */
  function fieldRibbons(sp, asp) {
    const ps = (sp.paths || []).map(p => ({ y0: p.y0, a1: p.a1 || 0, a2: p.a2 || 0, wob: p.wob != null ? p.wob : .012, wf: p.wf || 3, ph: p.ph || 0, sp: p.sp != null ? p.sp : .35, bands: p.bands || sp.bands || [{ off: 0, w: .02, amp: 1 }] }));
    return (x, y, t) => {
      let F = 0;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i], yc = p.y0 + p.a1 * x + p.a2 * x * x + p.wob * Math.sin(p.wf * x + t * p.sp + p.ph), sl = (p.a1 + 2 * p.a2 * x + p.wob * p.wf * Math.cos(p.wf * x + t * p.sp + p.ph)) / asp;
        const dy = (y - yc) / Math.sqrt(1 + sl * sl);
        for (let j = 0; j < p.bands.length; j++) { const b = p.bands[j], q = Math.abs((dy - b.off) / b.w); F += (b.amp != null ? b.amp : 1) * Math.exp(-(b.pw === 3 ? q * q * q : q * q)); }
      }
      return F > 1 ? 1 : F;
    };
  }
  function fieldStadium(sp, asp) {
    const cx = sp.cx != null ? sp.cx : .5, cy = sp.cy != null ? sp.cy : .5, hw = sp.hw || .3, hh = sp.hh || .3, r = sp.r || .2, rg = sp.rings || [], warp = sp.warp != null ? sp.warp : .01, seed = sp.seed || 0;
    return (x, y, t) => {
      const xx = x + warp * Math.sin(6 * y + t * .5 + seed), yy = y + warp * Math.sin(5 * x - t * .4 + seed);
      const qx = Math.abs((xx - cx) * asp) - (hw - r), qy = Math.abs(yy - cy) - (hh - r);
      const sdf = Math.sqrt(Math.max(qx, 0) ** 2 + Math.max(qy, 0) ** 2) + Math.min(Math.max(qx, qy), 0) - r;
      let F = 0;
      for (let i = 0; i < rg.length; i++) { const q = (sdf - rg[i].off) / rg[i].w; F += (rg[i].amp != null ? rg[i].amp : 1) * Math.exp(-q * q); }
      return F > 1 ? 1 : F;
    };
  }
  const FIELDS = { ripple: fieldRipple, swirl: fieldSwirl, ribbons: fieldRibbons, stadium: fieldStadium };

  /* ---------- presets (se pueden mezclar con opciones por pantalla) ---------- */
  /* perfil de una cinta: dos cuerpos planos (azul y cian) con hilos verdes y rojos en los bordes, como en el video */
  function RB(shift, scale) {
    const k = scale || 1;
    return [{ off: shift - .036 * k, w: .019 * k, amp: .5, pw: 3 }, { off: shift + .012 * k, w: .024 * k, amp: .7, pw: 3 }, { off: shift + .014 * k, w: .01 * k, amp: .22, pw: 2 }];
  }
  const PRESETS = {
    /* arcos arriba y abajo con neblina azul-violeta (pantalla de bienvenida del video) */
    arcs: { kind: "ripple", pal: "heat", res: 112, a0: .2, a1: .62, amp: .5, haze: .3, h0: .1, h1: .46, grow: .5 },
    arcsHigh: { kind: "ripple", pal: "heat", res: 112, a0: .2, a1: .62, amp: .5, haze: .26, h0: .12, h1: .48, grow: .5, r0: .2, r1: .34 },
    /* los mismos arcos con la paleta arcoíris (pantalla de cierre): azul con filos rojos y verdes */
    arcsRainbow: { kind: "ripple", pal: "rainbow", res: 112, k: 17, a0: .2, a1: .62, amp: .4, haze: .12, r0: .17, r1: .32, grow: .35 },
    /* remolino diagonal abajo a la derecha */
    swirlBR: { kind: "swirl", pal: "rainbow", warp: .04, seed: 1, res: 84, blobs: [
      { x: .86, y: .93, rx: .3, ry: .06, a: -26, amp: 0.60, dx: .04, dy: .02, sp: .28 },
      { x: .56, y: 1.02, rx: .26, ry: .05, a: -16, amp: 0.46, dx: .05, dy: .02, sp: .22, ph: 1.4 },
      { x: 1.04, y: .79, rx: .22, ry: .045, a: -38, amp: 0.40, dx: .03, dy: .03, sp: .33, ph: 2.2 }] },
    /* remolino arriba a la izquierda */
    swirlTL: { kind: "swirl", pal: "rainbow", warp: .04, seed: 3, res: 84, blobs: [
      { x: .12, y: .06, rx: .3, ry: .06, a: -30, amp: 0.60, dx: .05, dy: .02, sp: .26 },
      { x: .42, y: -.02, rx: .24, ry: .05, a: -20, amp: 0.46, dx: .04, dy: .02, sp: .2, ph: 1 },
      { x: -.02, y: .21, rx: .2, ry: .045, a: -42, amp: 0.40, dx: .03, dy: .03, sp: .3, ph: 2.1 }] },
    /* manchas arriba y abajo, como «Año nuevo, ¿edad nueva?» */
    swirlBoth: { kind: "swirl", pal: "rainbow", warp: .035, seed: 5, res: 84, blobs: [
      { x: .84, y: .97, rx: .3, ry: .06, a: -28, amp: 0.60, dx: .04, dy: .02, sp: .25 },
      { x: .18, y: .03, rx: .26, ry: .055, a: -26, amp: 0.52, dx: .05, dy: .02, sp: .22, ph: 2 }] },
    /* cintas curvas tipo arcoíris (géneros): hilos verdes y rojos en los bordes y cuerpo azul-cian */
    ribbonsTop: { kind: "ribbons", pal: "rainbow", res: 96, paths: [
      { y0: .165, a1: .19, a2: -.345, wob: .01, wf: 3.1, sp: .4, bands: RB(0, .85) }] },
    ribbonsBR: { kind: "ribbons", pal: "rainbow", res: 96, paths: [
      { y0: 1.19, a1: -.13, a2: -.29, wob: .01, wf: 3.4, sp: .35, ph: 1.7, bands: RB(0) }] },
    ribbonsBoth: { kind: "ribbons", pal: "rainbow", res: 96, paths: [
      { y0: .19, a1: .19, a2: -.345, wob: .01, wf: 3.1, sp: .4, bands: RB(0) },
      { y0: 1.19, a1: -.13, a2: -.29, wob: .01, wf: 3.4, sp: .35, ph: 1.7, bands: RB(0) }] },
    /* óvalo con halo (pantalla del «boleto») */
    halo: { kind: "stadium", pal: "rainbow", warp: .01, seed: 7, res: 96, cx: .5, cy: .5, hw: .2, hh: .35, r: .2, rings: [
      { off: -.006, w: .0045, amp: .47 }, { off: .008, w: .008, amp: .27 }, { off: .03, w: .03, amp: .12 }, { off: .1, w: .09, amp: .07 }] },
    /* arte de las tarjetas del resumen: manchas que rodean la foto */
    swirlCard: { kind: "swirl", pal: "rainbow", warp: .05, seed: 8, res: 72, blobs: [
      { x: .1, y: .3, rx: .55, ry: .2, a: -24, amp: .75, dx: .05, dy: .03, sp: .25 },
      { x: .9, y: .7, rx: .5, ry: .17, a: -30, amp: .7, dx: .05, dy: .03, sp: .3, ph: 1.5 },
      { x: .5, y: 1, rx: .5, ry: .12, a: -10, amp: .5, dx: .04, dy: .02, sp: .22, ph: 2.6 }] },
    swirlCard2: { kind: "swirl", pal: "rainbow", warp: .05, seed: 9, res: 72, blobs: [
      { x: .9, y: .3, rx: .55, ry: .2, a: 24, amp: .75, dx: .05, dy: .03, sp: .25 },
      { x: .1, y: .72, rx: .5, ry: .17, a: 30, amp: .7, dx: .05, dy: .03, sp: .3, ph: 1.5 },
      { x: .5, y: 1, rx: .5, ry: .12, a: 8, amp: .5, dx: .04, dy: .02, sp: .22, ph: 2.6 }] },
  };

  /* ---------- montaje por lienzo ---------- */
  const reg = new Set();
  let rafId = 0;

  function sizeOf(m) {
    const p = m.canvas.parentNode, w = m.canvas.clientWidth || (p && p.clientWidth) || 390, h = m.canvas.clientHeight || (p && p.clientHeight) || 844;
    m.asp = w / h; m.W = m.res || 96; m.H = Math.max(24, Math.round(m.W / m.asp));
    m.canvas.width = m.W; m.canvas.height = m.H; m.ctx = m.canvas.getContext("2d"); m.img = m.ctx.createImageData(m.W, m.H);
    m.field = FIELDS[m.spec.kind](m.spec, m.asp); m.lut = LUT[m.spec.pal || "rainbow"] || LUT.rainbow;
  }
  function paint(m, t) {
    const { W, H, img, field, lut } = m, d = img.data;
    let o = 0;
    for (let j = 0; j < H; j++) {
      const y = (j + .5) / H;
      for (let i = 0; i < W; i++, o += 4) {
        const s = field((i + .5) / W, y, t), k = ((s < 0 ? 0 : s > 1 ? 1 : s) * 255 | 0) * 4;
        d[o] = lut[k]; d[o + 1] = lut[k + 1]; d[o + 2] = lut[k + 2]; d[o + 3] = lut[k + 3];
      }
    }
    m.ctx.putImageData(img, 0, 0);
  }
  /** monta un efecto térmico en un <canvas> (preset por nombre u objeto). `over` sobrescribe opciones */
  function mount(canvas, preset, over) {
    const base = typeof preset === "string" ? PRESETS[preset] : preset;
    if (!base) return null;
    const m = { canvas, spec: Object.assign({}, base, over || {}), t0: performance.now(), last: 0, res: (over && over.res) || base.res || 0, screen: canvas.closest(".screen") };
    sizeOf(m); paint(m, (over && over.t0) || 0);
    reg.add(m); start();
    return m;
  }
  function tick(now) {
    rafId = requestAnimationFrame(tick);
    if (document.hidden || mq.matches) return;
    reg.forEach(m => {
      if (!m.canvas.isConnected) { reg.delete(m); return; }
      const sc = m.screen; if (sc && !sc.classList.contains("in")) return;
      if (now - m.last < 42) return;
      m.last = now; paint(m, (now - m.t0) / 1000 + (m.spec.t0 || 0));
    });
    warps.forEach(w => { if (!w.canvas.isConnected) { warps.delete(w); return; } const sc = w.screen; if (sc && !sc.classList.contains("in")) { w.idle = true; return; } stepWarp(w, now); });
  }
  function start() { if (!rafId) rafId = requestAnimationFrame(tick); }
  function resizeAll() { reg.forEach(m => { sizeOf(m); paint(m, (performance.now() - m.t0) / 1000); }); warps.forEach(w => sizeWarp(w)); }
  window.addEventListener("resize", () => { clearTimeout(resizeAll._t); resizeAll._t = setTimeout(resizeAll, 150); });

  /** pinta un efecto en un contexto 2D ya existente (para la portada descargable) */
  function paintTo(ctx, x, y, w, h, preset, over, t) {
    const base = typeof preset === "string" ? PRESETS[preset] : preset; if (!base) return;
    const spec = Object.assign({}, base, over || {}), W = 120, asp = w / h, H = Math.round(W / asp);
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const m = { canvas: cv, ctx: cv.getContext("2d"), W, H, asp, img: null, spec };
    m.img = m.ctx.createImageData(W, H); m.field = FIELDS[spec.kind](spec, asp); m.lut = LUT[spec.pal || "rainbow"] || LUT.rainbow;
    paint(m, t || 0);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high"; ctx.drawImage(cv, x, y, w, h); ctx.restore();
  }

  /* ---------- hiperespacio ---------- */
  const warps = new Set();
  function sizeWarp(w) {
    const p = w.canvas.parentNode, cw = (p && p.clientWidth) || 390, ch = (p && p.clientHeight) || 844, dpr = Math.min(window.devicePixelRatio || 1, 2);
    w.w = cw; w.h = ch; w.canvas.width = Math.round(cw * dpr * .75); w.canvas.height = Math.round(ch * dpr * .75); w.k = w.canvas.width / cw; w.ctx = w.canvas.getContext("2d");
  }
  function resetStar(s, w, fresh) {
    s.a = Math.random() * TAU; s.r = fresh ? .12 + Math.random() * .75 : .07 + Math.random() * .06; s.v = .13 + Math.random() * .27; s.len = .55 + Math.random() * .5; s.hue = Math.random();
  }
  function warp(canvas, opts) {
    const w = { canvas, opts: opts || {}, stars: [], last: 0, t: 0, screen: canvas.closest(".screen") };
    for (let i = 0; i < (w.opts.n || 14); i++) { const s = {}; resetStar(s, w, true); w.stars.push(s); }
    sizeWarp(w); warps.add(w); start(); stepWarp(w, performance.now(), true);
    return w;
  }
  /* cada estela es una gota alargada: cola fina y transparente, cuerpo azul-violeta y cabeza gruesa con núcleo lima */
  function stepWarp(w, now, still) {
    const dt = still ? 0 : Math.min(.05, (now - (w.last || now)) / 1000); w.last = now; w.t += dt;
    const c = w.ctx; if (!c) return;
    const W = w.canvas.width, H = w.canvas.height, cx = W / 2, cy = H * .5, R = Math.hypot(cx, cy), boost = 1 + (w.opts.boost || 0), warm = w.opts.warm ? 1 : 0;
    c.clearRect(0, 0, W, H); c.lineCap = "round";
    for (const s of w.stars) {
      s.r += s.v * dt * (.2 + s.r * 2.4) * boost;
      if (s.r > 1.12) resetStar(s, w, false);
      const len = s.len * (.03 + s.r * .36), r0 = Math.max(.02, s.r - len), ca = Math.cos(s.a), sa = Math.sin(s.a);
      const x0 = cx + ca * r0 * R, y0 = cy + sa * r0 * R, x1 = cx + ca * s.r * R, y1 = cy + sa * s.r * R;
      const wd = (2.6 + s.r * 22) * w.k, g = c.createLinearGradient(x0, y0, x1, y1);
      if (warm) { g.addColorStop(0, "rgba(220,60,50,0)"); g.addColorStop(.55, "rgba(236,86,60,.8)"); g.addColorStop(1, "rgba(255,170,90,1)"); }
      else { g.addColorStop(0, "rgba(70,60,235,0)"); g.addColorStop(.5, "rgba(76,92,245,.72)"); g.addColorStop(1, "rgba(96,150,250,.95)"); }
      c.strokeStyle = g; c.lineWidth = wd; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
      // núcleo lima en la cabeza
      const m0 = .45, gx = x0 + (x1 - x0) * m0, gy = y0 + (y1 - y0) * m0, g2 = c.createLinearGradient(gx, gy, x1, y1);
      g2.addColorStop(0, warm ? "rgba(255,210,120,0)" : "rgba(170,230,90,0)"); g2.addColorStop(1, warm ? "rgba(255,236,170,.95)" : s.hue > .5 ? "rgba(190,240,80,.98)" : "rgba(120,236,190,.98)");
      c.strokeStyle = g2; c.lineWidth = wd * .42; c.beginPath(); c.moveTo(gx, gy); c.lineTo(x1, y1); c.stroke();
    }
  }

  return { mount, paintTo, warp, PRESETS, PAL, resizeAll, start };
})();
