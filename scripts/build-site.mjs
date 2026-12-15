// Site publié, versionné — HORS design system.
// Construit dist/ : une copie de chaque version étiquetée vX.Y (git archive),
// servie sous /vX.Y ; une page d'accueil qui liste les versions ; un firebase.json
// qui préfixe les routes de chaque version et redirige les anciennes adresses sans
// version vers la dernière.
//   npm run build            construit dist/
//   npm run deploy           construit puis déploie (Firebase Hosting)
//   npm run dev -- --dir dist   prévisualise le site construit
import { execFileSync, execSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const SITE = 'https://clap-design-system.web.app';
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Versions publiées : les étiquettes vX.Y (v0.1, v0.2…), de la plus ancienne à la plus récente.
const tags = git('tag', '-l', '--sort=version:refname').split('\n').filter((t) => /^v\d+\.\d+$/.test(t));
if (!tags.length) throw new Error('Aucune étiquette vX.Y : rien à publier.');
const latest = tags[tags.length - 1];

// Fichiers du dépôt qui ne sont pas publiés.
// CHANGELOG.md reste publié : la page /releases le lit.
const PRIVATE = ['firebase.json', '.firebaserc', '.gitignore', 'design.md', 'CLAUDE.md',
  'package.json', 'package-lock.json', 'scripts', 'temporary-sources', 'adaptations-2026-12', 'adaptations-2026-12b', 'node_modules'];

const prefixer = (tag) => (p) => (p === '/' ? `/${tag}` : `/${tag}${p}`);

function walk(dir, fn) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, fn); else fn(p);
  }
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

const redirects = [], rewrites = [], versions = [];
let site = 'clap-design-system';

for (const tag of tags) {
  const dir = join(dist, tag);
  mkdirSync(dir, { recursive: true });
  execSync(`git archive ${tag} | tar -x -C "${dir}"`, { cwd: root });

  const cfg = JSON.parse(readFileSync(join(dir, 'firebase.json'), 'utf8')).hosting;
  site = cfg.site || site;
  let pkg = {};
  try { pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')); } catch { /* version sans paquet */ }
  for (const name of PRIVATE) rmSync(join(dir, name), { recursive: true, force: true });

  // Chemins absolus du site (/clap, /assets/…) → préfixés par la version.
  walk(dir, (file) => {
    if (!file.endsWith('.html')) return;
    const src = readFileSync(file, 'utf8');
    const out = src
      .replace(/\b(href|src|action)="\/(?!\/|v\d+\.\d+\/)/g, `$1="/${tag}/`)
      .split(`${SITE}/`).join(`${SITE}/${tag}/`);
    if (out !== src) writeFileSync(file, out);
  });

  const p = prefixer(tag);
  let home = '/';
  for (const r of cfg.redirects || []) {
    if (r.source === '/') home = r.destination;
    redirects.push({ ...r, source: p(r.source), destination: r.destination.startsWith('/') ? p(r.destination) : r.destination });
  }
  redirects.push({ source: `/${tag}/`, destination: p(home), type: 301 });
  for (const r of cfg.rewrites || []) rewrites.push({ ...r, source: p(r.source), destination: p(r.destination) });

  const subject = git('for-each-ref', `refs/tags/${tag}`, '--format=%(contents:subject)');
  const date = git('log', '-1', '--format=%cs', tag);   // date du commit livré, pas de l'étiquette
  versions.push({ tag, home: p(home), subject, date, pkg: pkg.version || '', commit: git('rev-list', '-n', '1', tag).slice(0, 7) });

  // Anciennes adresses sans version (liens partagés, lecteurs intégrés chez des tiers) → dernière version.
  if (tag === latest) {
    const seen = new Set(['/']);
    const legacy = (source, destination) => {
      if (seen.has(source)) return;
      seen.add(source);
      redirects.push({ source, destination, type: 302 });
    };
    for (const r of cfg.redirects || []) if (r.source !== '/') legacy(r.source, r.destination.startsWith('/') ? p(r.destination) : r.destination);
    for (const r of cfg.rewrites || []) legacy(r.source, p(r.source));
    for (const name of readdirSync(dir)) {
      if (name === 'index.html') continue;
      if (statSync(join(dir, name)).isDirectory()) legacy(`/${name}/:rest*`, `/${tag}/${name}/:rest`);
      else legacy(`/${name}`, `/${tag}/${name}`);
    }
  }
}

if (existsSync(join(dist, latest, 'robots.txt'))) cpSync(join(dist, latest, 'robots.txt'), join(dist, 'robots.txt'));

// Page d'accueil : la liste des versions, la plus récente en tête.
const L = `/${latest}`;
// Notes de version (/releases, lit CHANGELOG.md) : servies par la dernière version, toutes versions confondues.
const hasNotes = existsSync(join(dist, latest, 'releases.html')) && existsSync(join(dist, latest, 'CHANGELOG.md'));
const cards = versions.slice().reverse().map((v) => `
      <li class="cl-card vs-card${v.tag === latest ? ' cl-card--accent' : ''}">
        <div class="vs-card__head">
          <h2 class="vs-card__tag">${esc(v.tag)}</h2>
          ${v.tag === latest ? '<span class="cl-badge">Dernière version</span>' : ''}
        </div>
        <p class="cl-desc">${esc(v.subject)}</p>
        <p class="vs-card__meta">${esc(v.date)}${v.pkg ? ` · paquet ${esc(v.pkg)}` : ''} · <code>${esc(v.commit)}</code></p>
        <div class="vs-card__actions">
          <a class="${v.tag === latest ? 'cl-btn' : 'cl-btn cl-btn--soft'}" href="${esc(v.home)}">Ouvrir ${esc(v.tag)} <svg class="cl-ico" aria-hidden="true"><use href="#cl-i-arrow-right"/></svg></a>
          ${hasNotes ? `<a class="cl-btn cl-btn--ghost" href="${L}/releases#${esc(v.pkg ? 'v' + v.pkg : v.tag)}">Notes de version</a>` : ''}
        </div>
      </li>`).join('');

writeFileSync(join(dist, 'index.html'), `<!doctype html>
<html lang="fr">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="robots" content="noindex, nofollow" />
<title>Clap ! Design System — Versions</title>
<meta name="description" content="Toutes les versions publiées du design system Clap !" />
<meta property="og:title" content="Clap ! Design System — Versions" />
<meta property="og:url" content="${SITE}/" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;500;600;700&display=swap" rel="stylesheet" />
<link rel="stylesheet" href="${L}/tokens.css" />
<link rel="stylesheet" href="${L}/components.css" />
<style>
  /* Page de versions — HORS design system. */
  .vs-wrap { max-width: var(--content-max); margin: 0 auto; padding: var(--sp-12) var(--sp-4) var(--sp-16); display: flex; flex-direction: column; gap: var(--sp-8); }
  .vs-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: var(--sp-5); }
  .vs-card { display: flex; flex-direction: column; align-items: flex-start; gap: var(--sp-3); }
  .vs-card__head { display: flex; align-items: center; gap: var(--sp-3); }
  .vs-card__tag { font-size: var(--fs-xl); font-weight: 700; color: var(--text-1); }
  .vs-card__meta { font-size: var(--fs-sm); color: var(--text-3); }
  .vs-card__actions { display: flex; flex-wrap: wrap; gap: var(--sp-3); }
</style>
</head>
<body>
<header class="cl-header cl-header--site">
  <a class="cl-logo" href="${L}/"><img src="${L}/assets/clap-logo-studio.png" alt="Clap !" width="409" height="126" onerror="this.src='${L}/assets/clap-logo.png'" /></a>
</header>
<main class="vs-wrap">
  <div>
    <p class="cl-meta">Design system</p>
    <h1 class="cl-title-pro">Versions publiées</h1>
    <p class="cl-desc">Chaque version reste en ligne telle qu'elle a été livrée, à son adresse : <code>${SITE}/vX.Y</code>. Les anciennes adresses sans numéro de version mènent à la dernière.</p>
    ${hasNotes ? `<p class="cl-desc"><a href="${L}/releases">Notes de version</a> : les changements de chaque version, une ancre par version.</p>` : ''}
  </div>
  <ol class="vs-list">${cards}
  </ol>
</main>
<script src="${L}/components.js"></script>
</body>
</html>
`);

writeFileSync(join(dist, 'firebase.json'), JSON.stringify({
  hosting: {
    site,
    public: '.',
    trailingSlash: false,
    ignore: ['firebase.json', '**/.*', '**/.*/**', '**/node_modules/**'],
    redirects,
    rewrites,
    headers: [{ source: '**', headers: [
      { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      { key: 'Cache-Control', value: 'no-cache' }
    ] }]
  }
}, null, 2) + '\n');

console.log(`Site construit dans dist/ : ${tags.join(', ')} (dernière : ${latest}), ${redirects.length} redirections, ${rewrites.length} réécritures.`);

if (process.argv.includes('--deploy')) {
  const project = JSON.parse(readFileSync(join(root, '.firebaserc'), 'utf8')).projects.default;
  execFileSync('firebase', ['deploy', '--only', 'hosting', '--config', join(dist, 'firebase.json'), '--project', project], { cwd: dist, stdio: 'inherit' });
}
