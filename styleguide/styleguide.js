/**
 * Chrome des pages de styleguide — HORS design system.
 * Nuancier et échelle d'espacement lus dans les tokens du thème courant,
 * sélecteur de thème (lien actif + repli file://).
 */
(function () {
  'use strict';
  var swatches = [
    ['--primary', 'Principale'], ['--surface', 'Fond principal'],
    ['--surface-raised', 'Surface remontée'], ['--surface-alt', 'Seconde bande claire'],
    ['--surface-invert', 'Bande inversée'], ['--accent', 'Accent'],
    ['--accent-hover', 'Accent survol'], ['--accent-ink', 'Accent texte'],
    ['--on-accent', 'Sur accent'], ['--collection', 'Collection'], ['--danger', 'Erreur'], ['--success', 'Succès']
  ];
  var steps = ['--sp-1', '--sp-2', '--sp-3', '--sp-4', '--sp-5', '--sp-6', '--sp-8', '--sp-10', '--sp-12', '--sp-14', '--sp-16'];
  var cs = getComputedStyle(document.documentElement);

  var sw = document.getElementById('sg-swatches');
  if (sw) sw.innerHTML = swatches.map(function (s) {
    return '<div class="sg-swatch"><div class="sg-swatch__chip" style="background:var(' + s[0] + ');box-shadow:inset 0 0 0 1px rgba(0,0,0,.08)"></div>' +
      '<div class="sg-swatch__body"><div class="sg-swatch__name">' + s[1] + '</div>' +
      '<div class="sg-swatch__val">' + s[0] + '<br>' + cs.getPropertyValue(s[0]).trim() + '</div></div></div>';
  }).join('');

  document.querySelectorAll('[data-font-of]').forEach(function (el) {
    var probe = document.querySelector(el.dataset.fontOf);
    if (probe) el.textContent = getComputedStyle(probe).fontFamily.split(',')[0].replace(/["']/g, '');
  });

  var sc = document.getElementById('sg-scale');
  if (sc) sc.innerHTML = steps.map(function (v) {
    var val = cs.getPropertyValue(v).trim();
    return '<div class="sg-scale-row"><code>' + v + ' · ' + val + '</code><div class="sg-bar" style="width:' + val + '"></div></div>';
  }).join('');

  // Hauteur réelle de la barre collante (elle passe sur deux lignes en mobile) :
  // une ancre (#galerie, #page-protegee…) arrive juste dessous.
  var nav = document.querySelector('.sg-nav');
  function navHeight() { if (nav) document.documentElement.style.setProperty('--sg-nav-h', (nav.offsetHeight + 16) + 'px'); }
  navHeight();
  window.addEventListener('resize', navHeight);

  // Les images chargées en différé au-dessus de la cible décalent la page pendant
  // le trajet (surtout sans cache) : on recale sur la cible à chaque image chargée,
  // jusqu'à ce que la personne fasse défiler elle-même (15 s au plus).
  var pin = null;
  function stopPin() {
    if (!pin) return;
    clearTimeout(pin.timer);
    document.removeEventListener('load', pin.align, true);
    if (pin.ro) pin.ro.disconnect();
    pin = null;
  }
  function goTo(hash) {
    stopPin();
    var target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!target) return;
    var align = function () {
      var gap = target.getBoundingClientRect().top - (nav ? nav.offsetHeight + 16 : 0);
      if (Math.abs(gap) > 2) window.scrollTo({ top: window.scrollY + gap, behavior: 'instant' });
    };
    align();
    pin = { align: align, timer: setTimeout(stopPin, 15000) };
    document.addEventListener('load', align, true);   // chargement d'une image
    // toute variation de hauteur de la page (images, polices, iframes) : on recale
    if (window.ResizeObserver) { pin.ro = new ResizeObserver(align); pin.ro.observe(document.body); }
  }
  ['wheel', 'touchstart', 'keydown'].forEach(function (ev) { window.addEventListener(ev, stopPin, { passive: true }); });

  // L'adresse suit la lecture : la section (ou sous-partie) sous la barre devient
  // l'ancre de l'URL, sans défilement ni entrée d'historique. Changer de charte
  // (le sélecteur garde l'ancre) ramène donc au même endroit.
  var marks = Array.prototype.slice.call(document.querySelectorAll('.sg-sec[id], .sg-h3[id]'));
  var shown = location.hash.slice(1);
  function spy() {
    var limit = (nav ? nav.offsetHeight : 0) + 24, id = '';
    for (var i = 0; i < marks.length; i++) {
      if (marks[i].getBoundingClientRect().top <= limit) id = marks[i].id; else break;
    }
    if (id === shown) return;
    shown = id;
    history.replaceState(history.state, '', location.pathname + location.search + (id ? '#' + id : ''));
    // Lien de la barre : la section qui contient la position courante.
    var sec = id && document.getElementById(id).closest('.sg-sec');
    document.querySelectorAll('.sg-nav__links a').forEach(function (a) {
      var on = !!sec && a.getAttribute('href') === '#' + sec.id;
      a.classList.toggle('sg-nav__link--on', on);
      if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking || pin) return;          // pendant un recalage d'ancre, l'adresse est déjà la bonne
    ticking = true;
    requestAnimationFrame(function () { ticking = false; spy(); });
  }, { passive: true });
  window.addEventListener('hashchange', function () { goTo(location.hash); });
  if (location.hash) setTimeout(function () { goTo(location.hash); }, 0);

})();
