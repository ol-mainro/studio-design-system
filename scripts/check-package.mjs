// Vérifie que le paquet publié est complet : exports présents, thèmes importés
// par styles.css, et aucun url() ou @import pointant hors des fichiers livrés.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const errors = [];

const shipped = (path) =>
  pkg.files.some((f) => (f.endsWith('/') ? path.startsWith(f) : path === f)) || path === 'package.json';

for (const target of Object.values(pkg.exports)) {
  if (target.includes('*')) continue;
  const path = target.replace('./', '');
  if (!existsSync(join(root, path)) || !shipped(path)) errors.push(`export absent du paquet : ${target}`);
}

const themes = readdirSync(join(root, 'themes')).filter((f) => f.endsWith('.css'));
// Un fichier d'alias (ancien nom de charte) ne contient qu'un @import de la charte.
const isAlias = (f) =>
  /^@import\s+'\.\/[\w-]+\.css';$/.test(readFileSync(join(root, 'themes', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').trim());
const entry = readFileSync(join(root, 'styles.css'), 'utf8');
for (const t of themes.filter((f) => !isAlias(f))) {
  if (!entry.includes(`./themes/${t}`)) errors.push(`styles.css n'importe pas themes/${t}`);
}
for (const t of themes.filter(isAlias)) {
  if (entry.includes(`./themes/${t}`)) errors.push(`styles.css importe l'alias themes/${t} (charte chargée deux fois)`);
}

// chartes.json : chaque charte citée doit exister.
const chartes = JSON.parse(readFileSync(join(root, 'chartes.json'), 'utf8'));
const known = new Set(Object.keys(chartes.chartes));
if (!known.has(chartes.defaut)) errors.push(`chartes.json : charte par défaut inconnue (${chartes.defaut})`);
for (const [kind, map] of [['projets', chartes.projets], ['contenus', chartes.contenus]]) {
  for (const [key, value] of Object.entries(map || {})) {
    const name = typeof value === 'string' ? value : value.charte;
    if (!known.has(name)) errors.push(`chartes.json : ${kind}.${key} → charte inconnue « ${name} »`);
  }
}

for (const css of ['styles.css', 'tokens.css', 'components.css', ...themes.map((t) => `themes/${t}`)]) {
  const source = readFileSync(join(root, css), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, url] of source.matchAll(/(?:url\(|@import\s+)\s*['"](\.[^'"]+)['"]/g)) {
    const path = relative(root, resolve(root, dirname(css), url));
    if (!existsSync(join(root, path)) || !shipped(path)) errors.push(`${css} : ${url} introuvable dans le paquet`);
  }
}

if (!readFileSync(join(root, 'CHANGELOG.md'), 'utf8').includes(`## ${pkg.version}`)) {
  errors.push(`CHANGELOG.md sans entrée ${pkg.version}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Paquet ${pkg.name}@${pkg.version} cohérent.`);
