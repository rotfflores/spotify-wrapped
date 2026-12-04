#!/usr/bin/env node
/* Genera los videos DE EJEMPLO de assets/video/ con las fotos del proyecto (movimiento tipo cine, color de marca, bucle sin salto).
     · 9 videos de fondo, uno por sección:  portada, tiempo, genero, quiz, momentos, fotomaton, persona, futuro, final   (540×960, 9 s)
     · 3 videos de recuerdos:  momento-1 … momento-3   (640×800, 7 s)
     · 1 video de la pista oculta:  mensaje-final   (640×800, 12 s)
   Cada uno sale con su póster .jpg (primer cuadro). Para un cliente real basta con reemplazar cada .mp4 (mismo nombre, o cambia la
   ruta en js/config.js) con sus propios videos; esto solo sirve para que el ejemplo nunca se vea sin video.
   Requiere: node + playwright (chromium) + ffmpeg con libx264.   Uso:  node tools/make_videos.js [nombre …]   (sin nombres = todos) */
const http = require("http"), fs = require("fs"), path = require("path"), { spawn } = require("child_process");
const { chromium } = require("playwright");
const ROOT = path.resolve(__dirname, ".."), OUT = path.join(ROOT, "assets", "video");
const img = n => "../assets/img/" + n + ".jpg";
const kb = (n, o) => Object.assign({ src: img(n) }, o || {});

const SEC = { w: 540, h: 960, dur: 9, fps: 24 }, MOM = { w: 640, h: 800, dur: 7, fps: 24 };
const SCENES = [
  /* ---- fondos de sección: mapa de degradado de la marca (oscuro → claro) sobre las fotos, con luces y bokeh ---- */
  Object.assign({ name: "portada", seed: 3, hold: .6,
    photos: [kb("final-1", { z: [1.1, 1.3], pan: [.7, .5] }), kb("final-2", { z: [1.12, 1.32], pan: [.8, .4] }), kb("genero-2", { z: [1.1, 1.28], pan: [.7, .5] })],
    grade: { stops: ["#140a2e", "#5a2fd6", "#ff6fa8", "#ffd9b8"], mix: .88, contrast: 1.2, lift: -.09 },
    leaks: [{ c: "#ff6fa8", a: .26, r: .9, cx: .25, cy: .25, ax: .25, ay: .12, ph: 0 }, { c: "#ffb347", a: .18, r: .8, cx: .8, cy: .78, ax: .2, ay: .15, ph: .5 }],
    bokeh: { n: 22, color: "#ffd9b8", a: .4, rmin: 10, rmax: 34 }, shine: { a: .07 }, flicker: .02 }, SEC),
  Object.assign({ name: "tiempo", seed: 5, hold: .6,
    photos: [kb("genero-2", { z: [1.08, 1.28], pan: [.6, .5] }), kb("genero-1", { z: [1.1, 1.3], pan: [.7, .4] }), kb("momento-1", { z: [1.08, 1.28], pan: [.7, .5] })],
    grade: { stops: ["#06232b", "#1c8e9a", "#ff6f91", "#fff0e0"], mix: .88, contrast: 1.2, lift: -.09 },
    leaks: [{ c: "#48bfc9", a: .26, r: .9, cx: .2, cy: .3, ax: .22, ay: .12, ph: 0 }, { c: "#ff6f91", a: .2, r: .8, cx: .85, cy: .75, ax: .2, ay: .14, ph: .5 }],
    bokeh: { n: 20, color: "#bff6f0", a: .38, rmin: 9, rmax: 30 }, shine: { a: .06 }, flicker: .02 }, SEC),
  Object.assign({ name: "genero", seed: 9, hold: .6,
    photos: [kb("genero-1", { z: [1.08, 1.28], pan: [.6, .5] }), kb("genero-3", { z: [1.1, 1.3], pan: [.6, .4] }), kb("genero-2", { z: [1.08, 1.26], pan: [.7, .5] })],
    grade: { stops: ["#0f1030", "#4a3fd8", "#f0888f", "#ffe9e0"], mix: .88, contrast: 1.18, lift: -.09 },
    leaks: [{ c: "#f0888f", a: .26, r: .9, cx: .75, cy: .25, ax: .2, ay: .12, ph: 0 }, { c: "#4a56ee", a: .24, r: .85, cx: .2, cy: .8, ax: .22, ay: .14, ph: .5 }],
    bokeh: { n: 20, color: "#ffd0d0", a: .38, rmin: 9, rmax: 30 }, shine: { a: .06 }, flicker: .02 }, SEC),
  Object.assign({ name: "quiz", seed: 11, hold: .6,
    photos: [kb("quiz-intro", { z: [1.08, 1.3], pan: [.6, .5] }), kb("persona", { z: [1.1, 1.3], pan: [.7, .4] }), kb("video-poster", { z: [1.08, 1.28], pan: [.7, .5] })],
    grade: { stops: ["#0b0b2a", "#3c2fd6", "#9b96f5", "#e8e6ff"], mix: .92, contrast: 1.2, lift: -.09 },
    leaks: [{ c: "#9b96f5", a: .3, r: .9, cx: .3, cy: .28, ax: .24, ay: .12, ph: 0 }, { c: "#48bfc9", a: .2, r: .8, cx: .8, cy: .8, ax: .2, ay: .14, ph: .5 }],
    bokeh: { n: 18, color: "#c9c6ff", a: .38, rmin: 9, rmax: 30 }, shine: { a: .06 }, flicker: .025 }, SEC),
  Object.assign({ name: "momentos", seed: 13, hold: .6,
    photos: [kb("momento-1", { z: [1.08, 1.3], pan: [.7, .5] }), kb("momento-2", { z: [1.1, 1.3], pan: [.7, .4] }), kb("momento-3", { z: [1.08, 1.28], pan: [.8, .4] })],
    grade: { stops: ["#1d0b2e", "#7b2cbf", "#fcbf5f", "#fff3d6"], mix: .88, contrast: 1.18, lift: -.09 },
    leaks: [{ c: "#fcbf5f", a: .26, r: .9, cx: .75, cy: .3, ax: .22, ay: .12, ph: 0 }, { c: "#9b96f5", a: .22, r: .85, cx: .2, cy: .78, ax: .2, ay: .14, ph: .5 }],
    bokeh: { n: 22, color: "#ffe3a3", a: .4, rmin: 10, rmax: 34 }, shine: { a: .06 }, flicker: .03 }, SEC),
  Object.assign({ name: "fotomaton", seed: 15, hold: .6,
    photos: [kb("fotomaton-1", { z: [1.0, 1.18], pan: [1, .3] }), kb("fotomaton-2", { z: [1.0, 1.18], pan: [1, .3] }), kb("fotomaton-3", { z: [1.0, 1.18], pan: [1, .3] }), kb("fotomaton-4", { z: [1.0, 1.18], pan: [1, .3] })],
    grade: { stops: ["#200a30", "#8a2be2", "#ff4f9a", "#ffe0f0"], mix: .88, contrast: 1.18, lift: -.09 },
    leaks: [{ c: "#ff4f9a", a: .28, r: .9, cx: .25, cy: .3, ax: .24, ay: .12, ph: 0 }, { c: "#48bfc9", a: .2, r: .8, cx: .85, cy: .8, ax: .2, ay: .14, ph: .5 }],
    bokeh: { n: 24, color: "#ffc2e3", a: .42, rmin: 8, rmax: 32 }, shine: { a: .07 }, flicker: .03 }, SEC),
  Object.assign({ name: "persona", seed: 17, hold: .6,
    photos: [kb("persona", { z: [1.08, 1.28], pan: [.6, .5] }), kb("quiz-intro", { z: [1.08, 1.3], pan: [.6, .4] })],
    grade: { stops: ["#12102e", "#5b4fe0", "#a39ee0", "#f3f1ff"], mix: .92, contrast: 1.18, lift: -.09 },
    leaks: [{ c: "#a39ee0", a: .3, r: .9, cx: .75, cy: .25, ax: .22, ay: .12, ph: 0 }, { c: "#f0888f", a: .18, r: .8, cx: .2, cy: .8, ax: .2, ay: .14, ph: .5 }],
    bokeh: { n: 18, color: "#e5e2ff", a: .38, rmin: 9, rmax: 30 }, shine: { a: .06 }, flicker: .02 }, SEC),
  Object.assign({ name: "futuro", seed: 19, hold: .6,
    photos: [kb("plan-1", { z: [1.1, 1.3], pan: [.8, .5] }), kb("plan-2", { z: [1.1, 1.3], pan: [.8, .5] }), kb("video-poster", { z: [1.08, 1.28], pan: [.7, .5] })],
    grade: { stops: ["#07210f", "#1f7a4d", "#cfe86e", "#fbffe0"], mix: .88, contrast: 1.2, lift: -.09 },
    leaks: [{ c: "#cfe86e", a: .26, r: .9, cx: .75, cy: .28, ax: .22, ay: .12, ph: 0 }, { c: "#48bfc9", a: .22, r: .85, cx: .2, cy: .8, ax: .2, ay: .14, ph: .5 }],
    bokeh: { n: 20, color: "#eaffb0", a: .38, rmin: 9, rmax: 30 }, shine: { a: .06 }, flicker: .02 }, SEC),
  Object.assign({ name: "final", seed: 21, hold: .6,
    photos: [kb("final-2", { z: [1.08, 1.3], pan: [.7, .5] }), kb("final-1", { z: [1.1, 1.3], pan: [.7, .5] }), kb("fotomaton-4", { z: [1.0, 1.18], pan: [1, .3] })],
    grade: { stops: ["#14082e", "#7a2fd0", "#ff7aa2", "#ffd27a"], mix: .88, contrast: 1.18, lift: -.09 },
    leaks: [{ c: "#ff7aa2", a: .28, r: .9, cx: .3, cy: .28, ax: .24, ay: .12, ph: 0 }, { c: "#ffd27a", a: .2, r: .8, cx: .8, cy: .78, ax: .2, ay: .14, ph: .5 }],
    bokeh: { n: 24, color: "#ffe2a8", a: .42, rmin: 10, rmax: 34 }, shine: { a: .07 }, flicker: .025 }, SEC),

  /* ---- recuerdos (se ven dentro de la tarjeta de «Tus top momentos») ---- */
  Object.assign({ name: "momento-1", seed: 23, shake: 2.2,
    photos: [kb("momento-1", { z: [1.06, 1.3], pan: [.7, .5] })],
    grade: { stops: ["#1b1030", "#6a4a8a", "#e9a36a", "#fff1d6"], mix: .4, contrast: 1.06 },
    leaks: [{ c: "#ffb347", a: .3, r: .9, cx: .8, cy: .2, ax: .2, ay: .1, ph: 0 }, { c: "#ff7aa2", a: .16, r: .8, cx: .2, cy: .85, ax: .2, ay: .1, ph: .5 }],
    bokeh: { n: 12, color: "#ffe3b0", a: .3, rmin: 8, rmax: 24 }, shine: { a: .1 }, flicker: .02, vignette: .5 }, MOM),
  Object.assign({ name: "momento-2", seed: 25, shake: 1.6,
    photos: [kb("momento-2", { z: [1.06, 1.26], pan: [.7, .5] })],
    grade: { stops: ["#080e1e", "#27406b", "#8fb4e8", "#f2f7ff"], mix: .78, contrast: 1.1 },
    leaks: [{ c: "#6f9bff", a: .22, r: .9, cx: .25, cy: .2, ax: .2, ay: .1, ph: 0 }],
    rain: { n: 150, a: 1, flash: .22 }, vignette: .62, flicker: .01 }, MOM),
  Object.assign({ name: "momento-3", seed: 27, shake: 1.4,
    photos: [kb("momento-3", { z: [1.04, 1.22], pan: [.6, .4] })],
    grade: { stops: ["#1a0b24", "#8a2d6a", "#ff9a5a", "#fff0cf"], mix: .22, contrast: 1.05 },
    leaks: [{ c: "#ffb347", a: .3, r: .9, cx: .75, cy: .3, ax: .2, ay: .1, ph: 0 }],
    bokeh: { n: 16, color: "#ffd36e", a: .34, rmin: 8, rmax: 26 }, confetti: { n: 70 }, flicker: .05, vignette: .45 }, MOM),
  Object.assign({ name: "mensaje-final", seed: 29, hold: .6,
    photos: [kb("final-1", { z: [1.06, 1.26], pan: [.6, .5] }), kb("final-2", { z: [1.06, 1.26], pan: [.6, .5] }), kb("fotomaton-2", { z: [1.0, 1.16], pan: [.9, .3] }), kb("video-poster", { z: [1.06, 1.26], pan: [.6, .5] })],
    grade: { stops: ["#14082e", "#7a2fd0", "#ff7aa2", "#ffe0b0"], mix: .62, contrast: 1.08 },
    leaks: [{ c: "#ff7aa2", a: .24, r: .9, cx: .25, cy: .25, ax: .24, ay: .12, ph: 0 }, { c: "#ffd27a", a: .18, r: .8, cx: .8, cy: .8, ax: .2, ay: .14, ph: .5 }],
    bokeh: { n: 16, color: "#ffe2a8", a: .36, rmin: 8, rmax: 28 }, hearts: { n: 9, kinds: ["heart", "spark", "heart", "heart"] }, shine: { a: .08 }, flicker: .02 }, MOM),
];
SCENES.forEach(s => { if (s.name === "mensaje-final") s.dur = 12; });

/* servidor estático mínimo para que el lienzo pueda leer las fotos */
const types = { ".html": "text/html", ".js": "text/javascript", ".jpg": "image/jpeg", ".webp": "image/webp", ".png": "image/png" };
const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split("?")[0]));
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); return res.end(); } res.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream" }); res.end(b); });
});

(async () => {
  const only = process.argv.slice(2), list = SCENES.filter(s => !only.length || only.includes(s.name));
  if (!list.length) { console.error("ninguna escena coincide con", only.join(", ")); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  await new Promise(r => server.listen(0, "127.0.0.1", r));
  const base = "http://127.0.0.1:" + server.address().port;
  const browser = await chromium.launch(), page = await browser.newPage();
  page.on("pageerror", e => console.error("PAGEERROR", e.message));
  await page.goto(base + "/tools/video-lab.html");
  for (const sc of list) {
    const t0 = Date.now(), meta = await page.evaluate(s => Lab.setup(s), sc);
    const file = path.join(OUT, sc.name + ".mp4");
    const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(sc.fps), "-vcodec", "mjpeg", "-i", "-",
      "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-x264-params", "aq-mode=3:keyint=24:min-keyint=24:scenecut=0", "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart", "-an", file], { stdio: ["pipe", "inherit", "inherit"] });
    const done = new Promise(r => ff.on("close", r));
    for (let i = 0; i < meta.frames; i += 8) {
      const chunk = await page.evaluate(([a, n]) => Lab.frames(a, n, .93), [i, 8]);
      for (const b of chunk) if (!ff.stdin.write(Buffer.from(b, "base64"))) await new Promise(r => ff.stdin.once("drain", r));
    }
    ff.stdin.end(); await done;
    fs.writeFileSync(path.join(OUT, sc.name + ".jpg"), Buffer.from(await page.evaluate(() => Lab.poster(.8)), "base64"));
    console.log(`${sc.name.padEnd(14)} ${meta.w}×${meta.h} ${sc.dur}s  ${(fs.statSync(file).size / 1024).toFixed(0)} KB  (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  }
  await browser.close(); server.close();
})().catch(e => { console.error(e); process.exit(1); });
