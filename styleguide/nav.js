/**
 * Barre de navigation du design system — HORS design system.
 * Source unique de l'entête des styleguides, des layouts et de /chartes.
 * Usage, juste après <body> :
 *   <script src="./styleguide/nav.js"></script>      (pages à la racine)
 *   <script src="../styleguide/nav.js"></script>     (layouts)
 * Sur un styleguide (<html data-page="lagon">) : sections de la page + changement de charte.
 * Ailleurs : sections du styleguide de la charte affichée + ?theme= pour changer de charte.
 */
(function () {
  'use strict';
  var script = document.currentScript;
  var root = script.src.replace(/styleguide\/nav\.js(\?.*)?$/, '');
  var isFile = location.protocol === 'file:';

  var SECTIONS = [
    ['couleurs', 'Couleurs'], ['typo', 'Typo'], ['espacement', 'Espacement'], ['boutons', 'Boutons'],
    ['badges', 'Badges'], ['cartes', 'Cartes'], ['formulaires', 'Formulaires'], ['playlist', 'Playlist'],
    ['player', 'Lecteur'], ['video', 'Vidéo'], ['planches', 'Planches & BD'], ['wave', 'Séparateurs'],
    ['catalogue', 'Catalogue'], ['entete', 'Entête'], ['site', 'Site studio'], ['renvois', 'Renvois'], ['pages', 'Pages'], ['invert', 'Inversé'],
    ['layouts', 'Layouts'], ['themes', 'Thèmes']
  ];
  // Chartes qui ont un styleguide, dans l'ordre du sélecteur.
  var CHARTES = [['defaut', 'Défaut'], ['bonbon', 'Bonbon'], ['dragee', 'Dragée'], ['lagon', 'Lagon'], ['agrume', 'Agrume'], ['iris', 'Iris']];
  var ALIAS = { clap: 'defaut', conjugarium: 'dragee', surhumains: 'lagon', observatoire: 'agrume', commentsaiton: 'iris' };
  var FILES = { defaut: 'index.html', bonbon: 'bonbon.html', dragee: 'dragee.html', lagon: 'lagon.html', agrume: 'agrume.html', iris: 'iris.html' };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function styleguideUrl(name) { return root + (isFile ? FILES[name] : name); }

  var html = document.documentElement;
  var page = html.dataset.page;                       // styleguide courant
  var layout = (location.pathname.match(/\/layouts\/([\w-]+?)(?:\.html)?$/) || [])[1];   // layout courant
  var theme = html.getAttribute('data-theme') || 'defaut';
  theme = ALIAS[theme] || theme;
  var current = page || (layout ? theme : null);     // charte affichée (aucune sur une page outil)
  var hasGuide = !!FILES[current];
  if (!page && !layout) hasGuide = false;
  var guide = styleguideUrl(hasGuide ? current : 'defaut');

  // Feuille de style de la barre (une fois).
  if (!document.querySelector('link[data-sg-nav-css]')) {
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = root + 'styleguide/nav.css';
    css.setAttribute('data-sg-nav-css', '');
    document.head.appendChild(css);
  }

  var sections = SECTIONS.map(function (s) {
    return '<a href="' + (page ? '' : esc(guide)) + '#' + s[0] + '">' + esc(s[1]) + '</a>';
  }).join('\n  ');

  var chartes = CHARTES.map(function (c) {
    // Un layout se rejoue dans une autre charte ; ailleurs on ouvre le styleguide de la charte.
    var href = layout ? location.pathname + '?theme=' + c[0] : styleguideUrl(c[0]);
    return '<a class="sg-theme__btn' + (c[0] === current ? ' sg-theme__btn--on' : '') + '" href="' + esc(href) + '" data-page-link="' + c[0] + '"' +
      (c[0] === current ? ' aria-current="page"' : '') + '>' + esc(c[1]) + '</a>';
  }).join('\n    ');

  // Nom du layout (jamais un nom de projet) ; charte affichée si elle n'a pas de styleguide.
  // Site versionné (/v0.2/…) : numéro de version, lien vers la liste des versions.
  var version = (root.match(/\/(v\d+\.\d+)\/$/) || [])[1];
  var versionLink = version ? '<a class="sg-nav__version" href="' + esc(root.replace(/v\d+\.\d+\/$/, '')) + '" title="Toutes les versions">' + esc(version) + '</a>\n  ' : '';

  var where = page ? '' : '<span class="sg-nav__where">' + (layout ? 'Layout : ' + esc(layout) : esc(html.dataset.navLabel || 'Outil')) +
    (layout && !hasGuide ? ' · charte ' + esc(current) : '') + '</span>';

  var nav = document.createElement('nav');
  nav.className = 'sg-nav' + (page ? '' : ' sg-nav--layout');
  nav.setAttribute('aria-label', 'Design system');
  var onNotes = /\/releases(\.html)?$/.test(location.pathname);
  var notesLink = '<a class="sg-nav__notes" href="' + esc(root + (isFile ? 'releases.html' : 'releases')) + '"' + (onNotes ? ' aria-current="page"' : '') + '>Notes de version</a>\n  ';
  nav.innerHTML = '<a class="sg-nav__brand" href="' + esc(guide) + '">Clap ! Design System</a>\n  ' + versionLink + notesLink + where + '\n  <div class="sg-nav__links">' + sections + '</div>' +
    '\n  <div class="sg-theme" role="group" aria-label="Charte">\n    ' + chartes + '\n  </div>';
  script.parentNode.insertBefore(nav, script);
  document.body.classList.add('sg-has-nav');

  // Hauteur réelle (la barre passe sur plusieurs lignes en mobile) : ancres et burger s'y calent.
  function navHeight() { html.style.setProperty('--sg-bar-h', nav.offsetHeight + 'px'); }
  navHeight();
  window.addEventListener('resize', navHeight);
  window.addEventListener('load', navHeight);

  // Changer de charte garde l'ancre (et rien d'autre de la requête).
  nav.addEventListener('click', function (e) {
    var a = e.target.closest('[data-page-link]');
    if (a && location.hash) a.setAttribute('href', a.getAttribute('href').split('#')[0] + location.hash);
  });
})();
