// Serveur de développement — HORS design system.
// Applique les redirections et réécritures de firebase.json (URL propres :
// /defaut, /lagon, /chartes, /layouts/collection…) et relit les fichiers à
// chaque requête (pas de cache). Usage : npm run dev [-- --port 5000]
import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const portArg = process.argv.indexOf('--port');
const port = Number(portArg > -1 ? process.argv[portArg + 1] : process.env.PORT || 5000);

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8'
};

function isFile(path) {
  try { return statSync(path).isFile(); } catch { return false; }
}

createServer((req, res) => {
  try { handle(req, res); } catch (err) {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Requête invalide : ' + err.message);
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Design system : http://127.0.0.1:${port}/defaut`);
});

function handle(req, res) {
  const url = new URL('http://localhost' + req.url.replace(/^\/+/, '/'));
  const path = decodeURIComponent(url.pathname);
  // firebase.json relu à chaque requête : une route ajoutée marche sans redémarrer.
  const { hosting } = JSON.parse(readFileSync(join(root, 'firebase.json'), 'utf8'));

  const redirect = (hosting.redirects || []).find((r) => r.source === path);
  if (redirect) {
    res.writeHead(redirect.type || 301, { Location: redirect.destination + url.search });
    return res.end();
  }
  const rewrite = (hosting.rewrites || []).find((r) => r.source === path);
  let file = normalize(join(root, rewrite ? rewrite.destination : path));
  if (!file.startsWith(root)) { res.writeHead(403); return res.end('Interdit'); }
  if (!isFile(file) && isFile(file + '.html')) file += '.html';   // cleanUrls local
  if (!isFile(file) && isFile(join(file, 'index.html'))) file = join(file, 'index.html');
  if (!isFile(file)) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end('Introuvable : ' + path); }

  res.writeHead(200, { 'Content-Type': types[extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  res.end(readFileSync(file));
}
