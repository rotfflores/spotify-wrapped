#!/usr/bin/env node
/* Servidor estático mínimo CON soporte de Range.
   Para qué: la canción "The Fate of Ophelia" entra directo en el clímax (3:05). Para saltar a ese segundo el navegador
   necesita pedir el audio por rangos (HTTP Range). Los hostings reales (Netlify, Vercel, Cloudflare Pages, GitHub Pages…)
   ya lo soportan; `python3 -m http.server` NO, y ahí la canción empezaría desde el segundo 0.
   Uso:  node tools/serve.js [carpeta=.] [puerto=8080]      → http://localhost:8080 */
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(process.argv[2] || '.'), port = +process.argv[3] || 8080;
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.otf': 'font/otf', '.ttf': 'font/ttf',
};
http.createServer((req, res) => {
  let p; try { p = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end('bad request'); }
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (f !== root && !f.startsWith(root + path.sep)) { res.writeHead(403); return res.end('forbidden'); }
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404); return res.end('not found'); }
    const type = types[path.extname(f).toLowerCase()] || 'application/octet-stream', range = req.headers.range;
    const base = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
    const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (m && (m[1] || m[2])) {
      let s, en;
      if (m[1] === '') { s = Math.max(0, st.size - +m[2]); en = st.size - 1; }          // bytes=-N (últimos N bytes)
      else { s = +m[1]; en = m[2] === '' ? st.size - 1 : Math.min(+m[2], st.size - 1); }
      if (s > en || s >= st.size) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      res.writeHead(206, { ...base, 'Content-Range': `bytes ${s}-${en}/${st.size}`, 'Content-Length': en - s + 1 });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(f, { start: s, end: en }).pipe(res);
    } else {
      res.writeHead(200, { ...base, 'Content-Length': st.size });
      if (req.method === 'HEAD') return res.end();
      fs.createReadStream(f).pipe(res);
    }
  });
}).listen(port, () => console.log(`Sirviendo ${root} en http://localhost:${port}  (con soporte Range)`));
