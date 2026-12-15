/**
 * Clap ! Studio — Composants interactifs
 *
 * Zéro dépendance (sauf QRious, facultatif, pour ClapQR). Chaque module
 * s'accroche à des attributs data-cl-* : le HTML décrit, le script anime.
 *
 *   ClapLightbox  visionneuse de planches / illustrations
 *   ClapModal     modale générique (focus piégé, Échap, retour du focus)
 *   ClapToast     notification éphémère
 *   ClapTabs      bascule de vues (pastilles d'onglets)
 *   ClapAudio     playlist audio + lecteur flottant
 *   ClapViewer    visionneuse de chapitre (média + récit), liée à ClapAudio
 *   ClapFullscreen plein écran / mode borne
 *   ClapVideo     lecteur vidéo à contrôles intégrés
 *   ClapMenu      menu plein écran
 *   ClapVideoMini mini-fenêtre vidéo qui suit le défilement
 *   ClapReadMore  texte replié « Lire plus » sous 600px
 *   ClapCarousel  diaporama (défilement aimanté, flèches, sans lecture auto)
 *   ClapCharte    charte d'un projet ou d'un contenu (chartes.json)
 *   (et la règle « un seul son à la fois » entre audio et vidéo)
 *   ClapQR        QR code de partage (rendu, carte PNG, impression…)
 *   Clap.icons    sprite d'icônes SVG (<use href="#cl-i-play">)
 *
 * Tout est aussi exposé sous window.Clap.
 */

(function () {
  'use strict';

  /* ════════════════════════════════════════════════════════════════════
     Utilitaires
     ════════════════════════════════════════════════════════════════════ */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function resolve(elOrSel) { return typeof elOrSel === 'string' ? $(elOrSel) : elOrSel; }

  // pad : minutes sur deux chiffres (« 03:35 »), pour un affichage sous data-cl-time-pad.
  function formatTime(s, pad) {
    if (!isFinite(s) || s < 0) s = 0;
    var m = Math.floor(s / 60), r = Math.floor(s % 60);
    return (pad && m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r;
  }
  function timeFor(el, s) { return formatTime(s, !!el.closest('[data-cl-time-pad]')); }

  function escapeHTML(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /** Texte brut → paragraphes HTML ; **gras** et *italique* reconnus. */
  function richText(text) {
    return String(text || '').split(/\n{2,}/).map(function (p) { return p.trim(); }).filter(Boolean).map(function (p) {
      var html = escapeHTML(p)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.+?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>');
      return '<p>' + html + '</p>';
    }).join('');
  }

  /** Lit un bloc <script type="application/json"> par sélecteur. */
  function readJSON(sel) {
    var el = $(sel);
    if (!el) return null;
    try { return JSON.parse(el.textContent); } catch (e) { console.error('[Clap] JSON invalide dans', sel, e); return null; }
  }

  function isTyping(target) {
    return !!target && (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable);
  }

  function emit(name, detail, target) {
    (target || document).dispatchEvent(new CustomEvent(name, { detail: detail, bubbles: true }));
  }

  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), video[controls], [tabindex]:not([tabindex="-1"])';

  /** Garde Tab / Maj+Tab à l'intérieur de container. */
  function trapFocus(container, e) {
    if (e.key !== 'Tab') return;
    var items = $$(FOCUSABLE, container).filter(function (el) { return el.offsetParent !== null; });
    if (!items.length) { e.preventDefault(); container.focus(); return; }
    var first = items[0], last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === container)) {
      e.preventDefault(); last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault(); first.focus();
    }
  }

  function setPlaying(el, on) { if (el) el.setAttribute('data-playing', on ? 'true' : 'false'); }

  /** Classe BEM « --active » dérivée de la première classe de l'élément. */
  function setActive(el, on) {
    var base = el.classList[0];
    if (base) el.classList.toggle(base + '--active', on);
    if (on) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current');
  }

  function onReady(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  /* ════════════════════════════════════════════════════════════════════
     Icônes — sprite SVG injecté une fois. Usage :
       <svg class="cl-ico" aria-hidden="true"><use href="#cl-i-play"/></svg>
     Trait 2 px, couleur du texte (style Lucide). Liste : Clap.icons.names
     ════════════════════════════════════════════════════════════════════ */

  var Icons = (function () {
    var S = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
    var F = 'fill="currentColor" stroke="none"';
    var set = {
      play: [F, '<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.4-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/>'],
      pause: [F, '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>'],
      prev: [S, '<polygon points="19 20 9 12 19 4 19 20"/><line x1="5" y1="19" x2="5" y2="5"/>'],
      next: [S, '<polygon points="5 4 15 12 5 20 5 4"/><line x1="19" y1="5" x2="19" y2="19"/>'],
      'pause-wide': [F, '<rect x="5" y="3.5" width="5.5" height="17" rx="0.5"/><rect x="13.5" y="3.5" width="5.5" height="17" rx="0.5"/>'],
      'prev-solid': [F, '<rect x="4" y="5" width="3" height="14" rx="0.5"/><path d="M20 5.6v12.8a.8.8 0 0 1-1.25.66L9.2 12.66a.8.8 0 0 1 0-1.32l9.55-6.4A.8.8 0 0 1 20 5.6z"/>'],
      'next-solid': [F, '<rect x="17" y="5" width="3" height="14" rx="0.5"/><path d="M4 5.6v12.8a.8.8 0 0 0 1.25.66l9.55-6.4a.8.8 0 0 0 0-1.32L5.25 4.94A.8.8 0 0 0 4 5.6z"/>'],
      volume: [S, '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>'],
      mute: [S, '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="22" y1="9" x2="16" y2="15"/><line x1="16" y1="9" x2="22" y2="15"/>'],
      book: [S, '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'],
      download: [S, '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'],
      close: [S, '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>'],
      'chevron-left': [S, '<polyline points="15 18 9 12 15 6"/>'],
      'chevron-right': [S, '<polyline points="9 18 15 12 9 6"/>'],
      'arrow-left': [S, '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>'],
      'arrow-right': [S, '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>'],
      image: [S, '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-5-5L5 21"/>'],
      expand: [S, '<path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/>'],
      list: [S, '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>'],
      quote: [F, '<path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/>'],
      menu: [S, '<line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/>'],
      home: [S, '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>'],
      sparkles: [S, '<path d="M12 3l1.9 5.8L20 10.5l-6.1 1.7L12 18l-1.9-5.8L4 10.5l6.1-1.7z"/><path d="M19 3v4M17 5h4"/>'],
      check: [S, '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>'],
      qr: [S, '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM17 17h4v4h-4zM21 14v.01M14 21v.01"/>'],
      share: [S, '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/>'],
      copy: [S, '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'],
      printer: [S, '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>'],
      music: [S, '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>'],
      youtube: [F, '<path fill-rule="evenodd" d="M2.5 8.2A3.2 3.2 0 0 1 5.5 5c2-.2 4.2-.3 6.5-.3s4.5.1 6.5.3a3.2 3.2 0 0 1 3 3.2c.1 1.2.2 2.5.2 3.8s-.1 2.6-.2 3.8a3.2 3.2 0 0 1-3 3.2c-2 .2-4.2.3-6.5.3s-4.5-.1-6.5-.3a3.2 3.2 0 0 1-3-3.2C2.4 14.6 2.3 13.3 2.3 12s.1-2.6.2-3.8zM10 8.8v6.4l5.5-3.2z"/>'],
      facebook: [F, '<path d="M13.6 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3a21 21 0 0 0-2.3-.1c-2.3 0-3.9 1.4-3.9 4v2.2H7.9v3h2.6V21z"/>'],
      instagram: [S, '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.8"/><line x1="17.2" y1="6.8" x2="17.21" y2="6.8"/>'],
      spotify: [S, '<path d="M6.5 9.2c3.8-1.1 7.8-.8 11 1"/><path d="M7.2 12.6c3.1-.8 6.2-.5 8.8.9"/><path d="M7.8 15.8c2.4-.6 4.8-.4 6.8.7"/>'],
      deezer: [F, '<rect x="2" y="16" width="4" height="3" rx=".5"/><rect x="7" y="16" width="4" height="3" rx=".5"/><rect x="12" y="16" width="4" height="3" rx=".5"/><rect x="17" y="16" width="4" height="3" rx=".5"/><rect x="7" y="12" width="4" height="3" rx=".5"/><rect x="12" y="12" width="4" height="3" rx=".5"/><rect x="17" y="12" width="4" height="3" rx=".5"/><rect x="12" y="8" width="4" height="3" rx=".5"/><rect x="17" y="8" width="4" height="3" rx=".5"/><rect x="17" y="4" width="4" height="3" rx=".5"/>'],
      'apple-music': [F, '<path d="M19 3.2v11.9a3 3 0 1 1-2-2.8V7.8l-7 1.5v7.9a3 3 0 1 1-2-2.8V5.6z"/>'],
      amazon: [S, '<path d="M9 7.6c.9-.9 2-1.3 3.2-1.3 1.8 0 2.8.9 2.8 2.7V14"/><path d="M15 10c-3.6 0-5.8.8-5.8 2.6 0 1.2.9 1.9 2.1 1.9 1.5 0 2.8-1 3.7-2.6"/><path d="M4.5 17c4.6 2.8 10.5 2.8 15 0"/><path d="M17.3 16.3l2.2.7-.5 2.2"/>'],
      headphones: [S, '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>']
    };

    function inject() {
      if (document.getElementById('cl-icons') || !document.querySelector('use[href^="#cl-i-"]')) return;
      var html = '<svg id="cl-icons" xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true">' +
        Object.keys(set).map(function (k) {
          return '<symbol id="cl-i-' + k + '" viewBox="0 0 24 24" ' + set[k][0] + '>' + set[k][1] + '</symbol>';
        }).join('') + '</svg>';
      document.body.insertAdjacentHTML('afterbegin', html);
    }

    return { inject: inject, names: Object.keys(set) };
  })();

  /* ════════════════════════════════════════════════════════════════════
     ClapLightbox — planches de BD & illustrations
     ════════════════════════════════════════════════════════════════════ */

  var Lightbox = (function () {
    var currentGroup = [];
    var currentIndex = -1;
    var lightboxEl = null;
    var previousActiveElement = null;

    function ensureLightboxDOM() {
      if (lightboxEl) return lightboxEl;

      var existing = $('.cl-lightbox');
      if (existing) {
        lightboxEl = existing;
        bindLightboxControls(lightboxEl);
        return lightboxEl;
      }

      var div = document.createElement('div');
      div.className = 'cl-lightbox';
      div.setAttribute('role', 'dialog');
      div.setAttribute('aria-modal', 'true');
      div.setAttribute('aria-label', 'Visionneuse de planche et illustration');
      div.setAttribute('tabindex', '-1');

      div.innerHTML = [
        '<div class="cl-lightbox__backdrop" data-cl-close></div>',
        '<div class="cl-lightbox__dialog">',
        '  <header class="cl-lightbox__header">',
        '    <div class="cl-lightbox__meta">',
        '      <span class="cl-lightbox__counter" data-cl-counter>Planche 1 / 1</span>',
        '      <h2 class="cl-lightbox__title" data-cl-title>Planche</h2>',
        '    </div>',
        '    <button type="button" class="cl-lightbox__close" aria-label="Fermer la visionneuse" data-cl-close>',
        '      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
        '    </button>',
        '  </header>',
        '  <div class="cl-lightbox__stage">',
        '    <button type="button" class="cl-lightbox__nav cl-lightbox__nav--prev" aria-label="Planche précédente" data-cl-prev>',
        '      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>',
        '    </button>',
        '    <div class="cl-lightbox__figure">',
        '      <img class="cl-lightbox__img" data-cl-img src="" alt="" />',
        '    </div>',
        '    <button type="button" class="cl-lightbox__nav cl-lightbox__nav--next" aria-label="Planche suivante" data-cl-next>',
        '      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>',
        '    </button>',
        '  </div>',
        '  <footer class="cl-lightbox__footer">',
        '    <p class="cl-lightbox__caption" data-cl-caption></p>',
        '    <span class="cl-lightbox__credit" data-cl-credit></span>',
        '  </footer>',
        '</div>'
      ].join('\n');

      document.body.appendChild(div);
      lightboxEl = div;
      bindLightboxControls(lightboxEl);
      return lightboxEl;
    }

    function bindLightboxControls(lb) {
      $$('[data-cl-close]', lb).forEach(function (btn) {
        btn.addEventListener('click', function (e) { e.preventDefault(); close(); });
      });
      var prevBtn = $('[data-cl-prev]', lb);
      if (prevBtn) prevBtn.addEventListener('click', function (e) { e.preventDefault(); prev(); });
      var nextBtn = $('[data-cl-next]', lb);
      if (nextBtn) nextBtn.addEventListener('click', function (e) { e.preventDefault(); next(); });
      // Clic sur l'image : planche suivante
      var imgEl = $('[data-cl-img]', lb);
      if (imgEl) imgEl.addEventListener('click', function () { if (currentGroup.length > 1) next(); });
    }

    function openItem(item, group) {
      previousActiveElement = document.activeElement;
      currentGroup = group && group.length ? group : [item];
      currentIndex = currentGroup.indexOf(item);
      if (currentIndex === -1) currentIndex = 0;

      ensureLightboxDOM();
      updateView();

      lightboxEl.classList.add('cl-lightbox--active');
      document.body.classList.add('cl-lightbox-open');
      lightboxEl.focus();
    }

    function updateView() {
      if (!lightboxEl || currentIndex < 0 || currentIndex >= currentGroup.length) return;

      var data = extractItemData(currentGroup[currentIndex]);
      var img = $('[data-cl-img]', lightboxEl);
      var title = $('[data-cl-title]', lightboxEl);
      var counter = $('[data-cl-counter]', lightboxEl);
      var caption = $('[data-cl-caption]', lightboxEl);
      var credit = $('[data-cl-credit]', lightboxEl);
      var prevBtn = $('[data-cl-prev]', lightboxEl);
      var nextBtn = $('[data-cl-next]', lightboxEl);

      if (img) { img.src = data.src; img.alt = data.title || 'Planche grand format'; }
      if (title) title.textContent = data.title;
      if (caption) { caption.textContent = data.caption; caption.style.display = data.caption ? '' : 'none'; }
      if (credit) { credit.textContent = data.credit; credit.style.display = data.credit ? '' : 'none'; }
      if (counter) counter.textContent = (data.badge ? data.badge + ' · ' : '') + (currentIndex + 1) + ' / ' + currentGroup.length;

      var hasMultiple = currentGroup.length > 1;
      if (prevBtn) prevBtn.style.display = hasMultiple ? '' : 'none';
      if (nextBtn) nextBtn.style.display = hasMultiple ? '' : 'none';
    }

    /** src, titre, légende, crédit, badge d'un élément déclencheur. */
    function extractItemData(el) {
      var src = el.getAttribute('data-src') || el.getAttribute('data-cl-src');
      if (!src) { var innerImg = $('img', el); if (innerImg) src = innerImg.getAttribute('src'); }
      if (!src && el.tagName === 'A') {
        var href = el.getAttribute('href');
        if (href && href.charAt(0) !== '#') src = href;
      }

      var title = el.getAttribute('data-title') || el.getAttribute('data-cl-title');
      if (!title) { var t = $('.cl-board-card__title, .cl-board-row__title, [data-cl-title]', el); if (t) title = t.textContent.trim(); }

      var caption = el.getAttribute('data-caption') || el.getAttribute('data-cl-caption');
      if (!caption) { var d = $('.cl-board-card__desc, .cl-board-row__desc, [data-cl-desc]', el); if (d) caption = d.textContent.trim(); }

      var credit = el.getAttribute('data-credit') || el.getAttribute('data-author');
      var badge = el.getAttribute('data-badge');
      if (!badge) { var b = $('.cl-board-card__badge, .cl-board-row__tag, .cl-board-row__num', el); if (b) badge = b.textContent.trim(); }

      return { src: src || '', title: title || 'Planche', caption: caption || '', credit: credit || '', badge: badge || '' };
    }

    function isOpen() { return !!lightboxEl && lightboxEl.classList.contains('cl-lightbox--active'); }

    function close() {
      if (!lightboxEl) return;
      lightboxEl.classList.remove('cl-lightbox--active');
      document.body.classList.remove('cl-lightbox-open');
      if (previousActiveElement && typeof previousActiveElement.focus === 'function') previousActiveElement.focus();
    }

    function next() {
      if (currentGroup.length <= 1) return;
      currentIndex = (currentIndex + 1) % currentGroup.length;
      updateView();
    }

    function prev() {
      if (currentGroup.length <= 1) return;
      currentIndex = (currentIndex - 1 + currentGroup.length) % currentGroup.length;
      updateView();
    }

    function bindTrigger(el, group) {
      if (el.__clLightbox) return;
      el.__clLightbox = true;
      el.style.cursor = 'pointer';
      if (!el.hasAttribute('tabindex') && el.tagName !== 'BUTTON' && el.tagName !== 'A') el.setAttribute('tabindex', '0');
      if (!el.hasAttribute('role') && el.tagName !== 'BUTTON' && el.tagName !== 'A') el.setAttribute('role', 'button');

      var handler = function (e) {
        // Un lien externe explicite à l'intérieur garde son comportement
        var link = e.target.closest('a');
        if (link && link !== el && link.getAttribute('href') && link.getAttribute('href').charAt(0) !== '#') return;
        e.preventDefault();
        openItem(el, group);
      };
      el.addEventListener('click', handler);
      el.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handler(e); }
      });
    }

    function init() {
      if (!$('.cl-board-gallery, .cl-board-list, [data-cl-gallery], [data-cl-lightbox], .cl-lightbox')) return;
      ensureLightboxDOM();

      document.addEventListener('keydown', function (e) {
        if (!isOpen()) return;
        if (e.key === 'Escape') { e.preventDefault(); close(); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
        else trapFocus(lightboxEl, e);
      });

      $$('.cl-board-gallery, .cl-board-list, [data-cl-gallery]').forEach(function (container) {
        var items = $$('.cl-board-card, .cl-board-row, [data-cl-lightbox-item]', container);
        items.forEach(function (item) { bindTrigger(item, items); });
      });
      $$('[data-cl-lightbox]:not(.cl-board-card):not(.cl-board-row)').forEach(function (el) { bindTrigger(el, [el]); });
    }

    return {
      init: init,
      open: function (itemOrConfig) {
        if (itemOrConfig instanceof HTMLElement) {
          openItem(itemOrConfig, [itemOrConfig]);
        } else if (itemOrConfig && typeof itemOrConfig === 'object') {
          var dummy = document.createElement('div');
          ['src', 'title', 'caption', 'credit', 'badge'].forEach(function (k) {
            if (itemOrConfig[k]) dummy.setAttribute('data-' + k, itemOrConfig[k]);
          });
          openItem(dummy, [dummy]);
        }
      },
      close: close,
      next: next,
      prev: prev
    };
  })();

  /* ════════════════════════════════════════════════════════════════════
     ClapModal — <div class="cl-modal" id="…">, ouverte par
     [data-cl-modal-open="#id"], fermée par [data-cl-modal-close] ou Échap.
     ════════════════════════════════════════════════════════════════════ */

  var Modal = (function () {
    var stack = [];   // modales ouvertes, la dernière au-dessus

    function open(target, opener) {
      var el = resolve(target);
      if (!el || el.classList.contains('cl-modal--open')) return;
      el.__clReturnFocus = opener || document.activeElement;
      el.classList.add('cl-modal--open');
      el.setAttribute('aria-hidden', 'false');
      document.body.classList.add('cl-modal-open');
      stack.push(el);
      var dialog = $('.cl-modal__dialog', el) || el;
      if (!dialog.hasAttribute('tabindex')) dialog.setAttribute('tabindex', '-1');
      var first = $('[autofocus]', el) || $('.cl-modal__close', el) || dialog;
      setTimeout(function () { first.focus({ preventScroll: true }); }, 30);
      emit('cl:modalopen', { modal: el }, el);
    }

    function close(target) {
      var el = resolve(target) || stack[stack.length - 1];
      if (!el || !el.classList.contains('cl-modal--open')) return;
      el.classList.remove('cl-modal--open');
      el.setAttribute('aria-hidden', 'true');
      stack = stack.filter(function (m) { return m !== el; });
      if (!stack.length) document.body.classList.remove('cl-modal-open');
      var back = el.__clReturnFocus;
      if (back && typeof back.focus === 'function') back.focus({ preventScroll: true });
      emit('cl:modalclose', { modal: el }, el);
    }

    function top() { return stack[stack.length - 1] || null; }

    function init() {
      document.addEventListener('click', function (e) {
        var opener = e.target.closest('[data-cl-modal-open]');
        if (opener) { e.preventDefault(); open(opener.getAttribute('data-cl-modal-open'), opener); return; }
        var closer = e.target.closest('[data-cl-modal-close]');
        if (closer) { e.preventDefault(); close(closer.closest('.cl-modal')); }
      });
      document.addEventListener('keydown', function (e) {
        var m = top();
        if (!m) return;
        if (e.key === 'Escape') { e.preventDefault(); close(m); }
        else trapFocus($('.cl-modal__dialog', m) || m, e);
      });
    }

    return { init: init, open: open, close: close, top: top };
  })();

  /* ════════════════════════════════════════════════════════════════════
     ClapTabs — bascule de vues.
       <div class="cl-pills" role="tablist" data-cl-tabs>
         <button class="cl-pill" role="tab" data-cl-tab="#vue-a">A</button> …
     Le bouton actif reçoit cl-pill--active + aria-selected ; les autres
     panneaux sont masqués (attribut hidden).
     ════════════════════════════════════════════════════════════════════ */

  var Tabs = (function () {
    function select(btn) {
      var list = btn.closest('[data-cl-tabs]');
      $$('[data-cl-tab]', list).forEach(function (b) {
        var on = b === btn, panel = $(b.getAttribute('data-cl-tab'));
        setActive(b, on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
        b.removeAttribute('aria-current');
        if (panel) panel.hidden = !on;
      });
    }
    function init() {
      $$('[data-cl-tabs]').forEach(function (list) {
        var btns = $$('[data-cl-tab]', list);
        var current = btns.filter(function (b) { return b.getAttribute('aria-selected') === 'true'; })[0] || btns[0];
        if (current) select(current);
      });
      document.addEventListener('click', function (e) {
        var b = e.target.closest('[data-cl-tabs] [data-cl-tab]');
        if (b) { e.preventDefault(); select(b); }
      });
    }
    return { init: init, select: select };
  })();

  /* ════════════════════════════════════════════════════════════════════
     ClapToast — ClapToast.show('Message', 3000)
     ════════════════════════════════════════════════════════════════════ */

  var Toast = (function () {
    var el = null, timer = null;
    function show(message, ms) {
      if (!el) {
        el = $('.cl-toast') || document.body.appendChild(Object.assign(document.createElement('div'), { className: 'cl-toast' }));
        el.setAttribute('role', 'status');
        el.setAttribute('aria-live', 'polite');
      }
      el.textContent = message;
      el.classList.add('cl-toast--show');
      clearTimeout(timer);
      timer = setTimeout(function () { el.classList.remove('cl-toast--show'); }, ms || 3200);
    }
    return { show: show };
  })();

  /* ════════════════════════════════════════════════════════════════════
     ClapAudio — une playlist, un seul <audio> pour toute la page.

     ClapAudio.init({ tracks: [{ title, src, fallback? }, …] })
     ou <script type="application/json" data-cl-tracks>[…]</script>.

     Attributs reconnus partout dans la page :
       [data-cl-track="i"]        rangée / carte de la piste i : clic = lecture
                                  ou pause si c'est déjà elle ; reçoit
                                  <classe>--active quand elle est courante
       [data-cl-play="i"]         bouton lecture/pause de la piste i
       [data-cl-play-all]         lecture/pause globale (reprend la courante)
       [data-cl-action="toggle|prev|next|mute"]
       [data-cl-seek]             <input type=range> de progression
       [data-cl-volume]           <input type=range> de volume (0…1)
       [data-cl-time="current|total"]
       [data-cl-now="title"]      reçoit le titre de la piste courante
     Tout bouton concerné reçoit data-playing="true|false" (bascule d'icône).
     Événements : cl:trackchange, cl:play, cl:pause (detail.index, .track).
     ════════════════════════════════════════════════════════════════════ */

  var Audio = (function () {
    var audio = null, tracks = [], index = -1, seeking = false, lastVolume = 1;
    var opts = { autoAdvance: true };
    // Reprise de position d'une page à l'autre (data-cl-resume)
    var RESUME_KEY = 'cl-audio-resume', resumeOn = false, dirty = false, lastSave = 0, pendingSeek = 0;

    function saveResume(force) {
      var t = current();
      if (!resumeOn || !dirty || !t || !audio) return;
      if (!force && Date.now() - lastSave < 2000) return;
      lastSave = Date.now();
      try {
        localStorage.setItem(RESUME_KEY, JSON.stringify({
          src: t.src, fallback: t.fallback || null, title: t.title || '', subtitle: t.subtitle || '',
          image: t.image || '', time: pendingSeek || audio.currentTime || 0
        }));
      } catch (e) { /* stockage indisponible : pas de reprise */ }
    }
    function readResume() {
      try { return JSON.parse(localStorage.getItem(RESUME_KEY) || 'null'); } catch (e) { return null; }
    }
    function clearResume() { try { localStorage.removeItem(RESUME_KEY); } catch (e) { /* rien */ } }
    function isForeign(t) { return !!(t && t.__resumed); }

    function current() { return tracks[index] || null; }
    function isPlaying() { return !!audio && !audio.paused && !audio.ended; }

    function load(i) {
      var t = tracks[i];
      if (!t) return false;
      index = i;
      t.__triedFallback = false;
      audio.src = t.src;
      audio.load();
      sync();
      emit('cl:trackchange', { index: i, track: t });
      return true;
    }

    function play(i) {
      if (typeof i === 'number' && i !== index) load(i);
      else if (index < 0) load(0);
      var p = audio.play();
      if (p && p.catch) p.catch(function (err) { if (err.name !== 'AbortError') console.warn('[ClapAudio]', err); });
    }

    function pause() { audio.pause(); }
    function toggle(i) {
      if (typeof i === 'number' && i !== index) { play(i); return; }
      if (isPlaying()) pause(); else play();
    }
    function next() {
      // piste reprise d'une autre page : « suivante » ouvre la liste de cette page
      if (isForeign(current())) { play(0); return; }
      if (index < tracks.length - 1 && !isForeign(tracks[index + 1])) play(index + 1);
    }
    function prev() {
      // au-delà de 3 s, « précédent » revient au début de la piste
      if (audio.currentTime > 3 || index <= 0 || isForeign(current())) { audio.currentTime = 0; return; }
      play(index - 1);
    }
    function mute() {
      if (audio.volume > 0) { lastVolume = audio.volume; audio.volume = 0; }
      else audio.volume = lastVolume || 1;
    }

    /* Remplissage de la piste du curseur (lu par .cl-player .cl-range) */
    function fillRange(el) {
      var max = +el.max || 1;
      el.style.setProperty('--cl-fill', (el.value / max * 100).toFixed(2) + '%');
    }

    function sync() {
      var playing = isPlaying();
      $$('[data-cl-track]').forEach(function (el) {
        var on = +el.getAttribute('data-cl-track') === index;
        setActive(el, on);
        setPlaying(el, on && playing);
      });
      $$('[data-cl-play]').forEach(function (el) {
        var on = +el.getAttribute('data-cl-play') === index && playing;
        setPlaying(el, on);
        el.setAttribute('aria-label', on ? 'Pause' : 'Écouter');
      });
      $$('[data-cl-play-all], [data-cl-action="toggle"], .cl-player').forEach(function (el) { setPlaying(el, playing); });
      $$('[data-cl-action="toggle"]').forEach(function (el) { el.setAttribute('aria-label', playing ? 'Pause' : 'Lecture'); });
      var foreign = isForeign(current());
      var hasNext = foreign || (index < tracks.length - 1 && !isForeign(tracks[index + 1]));
      $$('[data-cl-action="prev"]').forEach(function (el) { el.disabled = index <= 0 || foreign; });
      $$('[data-cl-action="next"]').forEach(function (el) { el.disabled = !hasNext; });
      $$('[data-cl-action="mute"]').forEach(function (el) {
        var muted = audio.volume === 0;
        el.setAttribute('aria-pressed', muted ? 'true' : 'false');
        el.setAttribute('aria-label', muted ? 'Activer le son' : 'Couper le son');
      });
      var t = current();
      $$('[data-cl-now="title"]').forEach(function (el) { el.textContent = t ? t.title : ''; });
      $$('[data-cl-now="subtitle"]').forEach(function (el) { el.textContent = t && t.subtitle ? t.subtitle : ''; });
      $$('[data-cl-now="image"]').forEach(function (el) {
        if (t && t.image) el.setAttribute('src', t.image); else el.removeAttribute('src');
      });
      $$('[data-cl-volume]').forEach(function (el) { el.value = audio.volume; fillRange(el); });
    }

    function syncTime() {
      var cur = audio.currentTime || 0, dur = audio.duration || 0;
      $$('[data-cl-time="current"]').forEach(function (el) { el.textContent = timeFor(el, cur); });
      $$('[data-cl-time="total"]').forEach(function (el) { el.textContent = dur ? timeFor(el, dur) : '--:--'; });
      if (!seeking) $$('[data-cl-seek]').forEach(function (el) { el.max = dur || 100; el.value = cur; fillRange(el); });
    }

    function onError() {
      var t = current();
      if (t && t.fallback && !t.__triedFallback) {
        t.__triedFallback = true;
        Toast.show('Flux distant indisponible — lecture de la copie locale.');
        audio.src = t.fallback;
        audio.load();
        play();
      } else if (t) {
        Toast.show('Impossible de lire « ' + t.title + ' ».');
      }
    }

    function bind() {
      document.addEventListener('click', function (e) {
        var el;
        if ((el = e.target.closest('[data-cl-play]'))) { e.preventDefault(); e.stopPropagation(); toggle(+el.getAttribute('data-cl-play')); return; }
        if ((el = e.target.closest('[data-cl-play-all]'))) { e.preventDefault(); if (isForeign(current())) play(0); else toggle(); return; }
        if ((el = e.target.closest('[data-cl-action]'))) {
          var a = el.getAttribute('data-cl-action');
          if (a === 'toggle') toggle(); else if (a === 'next') next(); else if (a === 'prev') prev(); else if (a === 'mute') { mute(); sync(); }
          return;
        }
        // Une rangée entière est cliquable, sauf ses boutons et liens
        if ((el = e.target.closest('[data-cl-track]')) && !e.target.closest('button, a, input, [data-cl-viewer-open]')) {
          toggle(+el.getAttribute('data-cl-track'));
        }
      });

      document.addEventListener('keydown', function (e) {
        // Entrée / Espace sur une rangée focusable
        var row = e.target.closest && e.target.closest('[data-cl-track]');
        if (row && e.target === row && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggle(+row.getAttribute('data-cl-track')); return; }
        // Espace global = lecture/pause (hors champ, bouton, lecteur vidéo)
        if (e.key === ' ' && !isTyping(e.target) && !e.target.closest('button, a, [data-cl-vplayer], .cl-lightbox')) {
          e.preventDefault(); toggle();
        }
      });

      $$('[data-cl-seek]').forEach(function (el) {
        el.addEventListener('input', function () { seeking = true; fillRange(el); $$('[data-cl-time="current"]').forEach(function (t) { t.textContent = timeFor(t, +el.value); }); });
        el.addEventListener('change', function () { audio.currentTime = +el.value; seeking = false; });
      });
      $$('[data-cl-volume]').forEach(function (el) {
        el.addEventListener('input', function () { audio.volume = +el.value; if (+el.value > 0) lastVolume = +el.value; sync(); });
      });
      $$('[data-cl-track]').forEach(function (el) {
        if (!el.hasAttribute('tabindex') && !/^(A|BUTTON)$/.test(el.tagName)) el.setAttribute('tabindex', '0');
      });

      audio.addEventListener('play', function () { dirty = true; sync(); emit('cl:play', { index: index, track: current() }); });
      audio.addEventListener('pause', function () { saveResume(true); sync(); emit('cl:pause', { index: index, track: current() }); });
      audio.addEventListener('timeupdate', function () { syncTime(); saveResume(false); });
      window.addEventListener('pagehide', function () { saveResume(true); });
      audio.addEventListener('loadedmetadata', syncTime);
      audio.addEventListener('volumechange', function () { $$('[data-cl-volume]').forEach(function (el) { el.value = audio.volume; fillRange(el); }); });
      audio.addEventListener('error', onError);
      audio.addEventListener('ended', function () {
        if (opts.autoAdvance && index < tracks.length - 1 && !isForeign(tracks[index + 1])) { play(index + 1); return; }
        if (resumeOn) { dirty = false; clearResume(); }
        sync();
      });
    }

    function init(options) {
      options = options || {};
      opts.autoAdvance = options.autoAdvance !== false;
      tracks = (options.tracks || readJSON('[data-cl-tracks]') || []).slice();
      if (!tracks.length) return null;
      resumeOn = options.resume != null ? !!options.resume : !!$('[data-cl-resume]');
      var start = typeof options.start === 'number' ? options.start : 0;
      var saved = resumeOn && readResume();
      if (saved && saved.src) {
        var found = -1;
        for (var i = 0; i < tracks.length; i++) if (tracks[i].src === saved.src) { found = i; break; }
        if (found < 0) {
          // piste d'une autre page : ajoutée en fin de liste, hors playlist
          tracks.push({ title: saved.title, subtitle: saved.subtitle, image: saved.image, src: saved.src, fallback: saved.fallback, __resumed: true });
          found = tracks.length - 1;
        }
        start = found;
        pendingSeek = +saved.time || 0;
        dirty = true;   // la reprise reste mémorisée même sans nouvelle lecture
      }
      if (!audio) {
        audio = document.createElement('audio');
        audio.preload = 'metadata';
        document.body.appendChild(audio);
        bind();
      }
      load(start);
      if (pendingSeek > 0) {
        audio.addEventListener('loadedmetadata', function seekOnce() {
          audio.removeEventListener('loadedmetadata', seekOnce);
          audio.currentTime = audio.duration ? Math.min(pendingSeek, audio.duration - 1) : pendingSeek;
          pendingSeek = 0;
          syncTime();
        });
      }
      syncTime();
      return api;
    }

    var api = {
      init: init, play: play, pause: pause, toggle: toggle, next: next, prev: prev, mute: mute,
      get index() { return index; },
      get tracks() { return tracks; },
      get element() { return audio; },
      isPlaying: isPlaying
    };
    return api;
  })();

  /* ════════════════════════════════════════════════════════════════════
     ClapViewer — chapitre plein cadre : média à gauche, récit à droite.
     Vit dans une .cl-modal portant [data-cl-viewer]. Les données sont
     celles de ClapAudio : { title, subtitle, text, image, video, badge }.

       [data-cl-viewer-open="i"]   ouvre le chapitre i
       [data-cl-viewer-open]       (vide) ouvre la piste courante
     Dans la modale : [data-cl-viewer-img|video|title|subtitle|text|badge],
     [data-cl-viewer-prev|next], [data-cl-viewer-dots], [data-cl-viewer-play].
     Clavier : ← / → ; balayage tactile horizontal ≥ 50 px.
     data-cl-viewer-autoplay sur la modale : ouvrir un chapitre le fait jouer.
     ════════════════════════════════════════════════════════════════════ */

  var Viewer = (function () {
    var el = null, items = [], index = 0, follow = true;

    function field(name) { return $('[data-cl-viewer-' + name + ']', el); }

    function render() {
      var it = items[index];
      if (!it) return;
      var img = field('img'), vid = field('video');
      if (it.video && vid) {
        img && (img.hidden = true, img.removeAttribute('src'));
        vid.hidden = false;
        if (vid.getAttribute('src') !== it.video) { vid.src = it.video; vid.play().catch(function () {}); }
      } else if (img) {
        if (vid) { vid.pause(); vid.hidden = true; vid.removeAttribute('src'); }
        img.hidden = false;
        img.src = it.image || '';
        img.alt = it.alt || it.title || '';
      }
      var set = function (name, value, html) {
        var f = field(name);
        if (!f) return;
        if (html) f.innerHTML = value; else f.textContent = value || '';
        f.hidden = !value;
      };
      set('badge', it.badge || ('Chapitre ' + (index + 1)));
      set('title', it.title);
      set('subtitle', it.subtitle);
      set('text', richText(it.text || it.description), true);
      var story = $('.cl-viewer__story', el);
      if (story) story.scrollTop = 0;

      var prev = field('prev'), next = field('next');
      if (prev) prev.disabled = index <= 0;
      if (next) next.disabled = index >= items.length - 1;

      var dots = field('dots');
      if (dots) {
        if (dots.children.length !== items.length) {
          dots.innerHTML = items.map(function (x, i) {
            return '<button type="button" class="cl-stepper__dot" data-cl-viewer-goto="' + i + '" aria-label="Chapitre ' + (i + 1) + '"></button>';
          }).join('');
        }
        Array.prototype.forEach.call(dots.children, function (d, i) {
          d.classList.toggle('cl-stepper__dot--active', i === index);
          if (i === index) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current');
        });
      }
      var play = field('play');
      if (play) {
        play.setAttribute('data-cl-play', index);
        setPlaying(play, Audio.index === index && Audio.isPlaying());
      }
    }

    function go(i) {
      if (i < 0 || i >= items.length) return;
      index = i;
      render();
    }

    function open(i) {
      index = typeof i === 'number' ? i : Math.max(0, Audio.index);
      render();
      Modal.open(el);
    }

    function isOpen() { return !!el && el.classList.contains('cl-modal--open'); }

    function bindSwipe(zone) {
      var x0 = null, y0 = null;
      zone.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
      zone.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
        x0 = null;
      });
    }

    function init(options) {
      options = options || {};
      el = resolve(options.el || '[data-cl-viewer]');
      if (!el) return null;
      items = options.items || Audio.tracks;
      follow = options.follow !== false;

      document.addEventListener('click', function (e) {
        var opener = e.target.closest('[data-cl-viewer-open]');
        if (opener && !e.target.closest('[data-cl-play], a[href]:not([data-cl-viewer-open])')) {
          e.preventDefault(); e.stopPropagation();
          var v = opener.getAttribute('data-cl-viewer-open');
          var i = v === '' ? undefined : +v;
          open(i);
          // data-cl-viewer-autoplay : ouvrir un chapitre lance aussi son écoute
          if (el.hasAttribute('data-cl-viewer-autoplay') && typeof i === 'number' && !(Audio.index === i && Audio.isPlaying())) Audio.play(i);
          return;
        }
        if (!isOpen()) return;
        if (e.target.closest('[data-cl-viewer-prev]')) go(index - 1);
        else if (e.target.closest('[data-cl-viewer-next]')) go(index + 1);
        var dot = e.target.closest('[data-cl-viewer-goto]');
        if (dot) go(+dot.getAttribute('data-cl-viewer-goto'));
      }, true);

      document.addEventListener('keydown', function (e) {
        if (!isOpen() || Modal.top() !== el) return;
        if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
      });

      bindSwipe(el);
      // la visionneuse suit le lecteur quand une nouvelle piste démarre
      document.addEventListener('cl:trackchange', function (e) { if (follow && isOpen()) go(e.detail.index); });
      document.addEventListener('cl:play', function () { if (isOpen()) render(); });
      document.addEventListener('cl:pause', function () { if (isOpen()) render(); });
      el.addEventListener('cl:modalclose', function () { var v = field('video'); if (v) v.pause(); });
      return { open: open, go: go, close: function () { Modal.close(el); } };
    }

    return { init: init, open: function (i) { open(i); } };
  })();

  /* ════════════════════════════════════════════════════════════════════
     ClapFullscreen — [data-cl-fullscreen] bascule le plein écran du
     document ; body.cl-kiosk tant qu'il est actif (mode borne).
     ════════════════════════════════════════════════════════════════════ */

  var Fullscreen = (function () {
    function toggle(target) {
      var t = target || document.documentElement;
      if (document.fullscreenElement) document.exitFullscreen();
      else if (t.requestFullscreen) t.requestFullscreen().catch(function () { Toast.show('Plein écran indisponible sur cet appareil.'); });
    }
    function init() {
      document.addEventListener('click', function (e) {
        var b = e.target.closest('[data-cl-fullscreen]');
        if (b) { e.preventDefault(); toggle(); }
      });
      document.addEventListener('fullscreenchange', function () {
        var on = document.fullscreenElement === document.documentElement;
        document.body.classList.toggle('cl-kiosk', on);
        $$('[data-cl-fullscreen]').forEach(function (b) {
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
          var label = b.getAttribute(on ? 'data-label-on' : 'data-label-off');
          if (label) b.textContent = label;
        });
      });
    }
    return { init: init, toggle: toggle };
  })();

  /* ════════════════════════════════════════════════════════════════════
     ClapVideo — <div class="cl-video cl-vplayer" data-cl-vplayer>
     Contrôles : [data-cl-v="play|mute|rate|fullscreen"], [data-cl-v-seek],
     [data-cl-v-volume], [data-cl-v-time="current|total"].
     Clavier (focus dans le lecteur) : Espace/K lecture, F plein écran,
     M muet, ← / → ±5 s. Barre masquée après 2,6 s d'inactivité.
     Deux sources, mêmes commandes : vidéo auto-hébergée (src = fichier) ou
     YouTube (src = lien youtube.com / youtu.be, ou { youtube: 'ID' }),
     pilotée par l'API IFrame (youtube-nocookie.com), chargée à la demande ;
     si elle ne charge pas, repli sur le lecteur YouTube intégré.
     API : ClapVideo.get(el).load({ src | youtube, poster, title, autoplay }),
           .play(), .pause(), .toggle(), .paused, .source ('native' | 'youtube'),
           .on('play' | 'pause' | 'ended' | 'timeupdate' …, fn)
     ClapVideo.youtubeId(url), ClapVideo.youtubeThumb(id)
     ════════════════════════════════════════════════════════════════════ */

  var Video = (function () {
    var RATES = [1, 1.25, 1.5, 0.75];
    var instances = [];   // tous les lecteurs créés (règle « un seul son à la fois »)

    /** Identifiant d'une vidéo YouTube dans une URL (watch, youtu.be, embed, shorts, live). */
    function youtubeId(url) {
      var m = String(url || '').match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/);
      return m ? m[1] : null;
    }
    function youtubeThumb(id) { return 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg'; }

    /* API IFrame de YouTube : chargée une seule fois, à la première vidéo YouTube. */
    var ytApi = null;
    function loadYouTube() {
      if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
      if (ytApi) return ytApi;
      ytApi = new Promise(function (resolve, reject) {
        var previous = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = function () { if (previous) previous(); resolve(window.YT); };
        var s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        s.async = true;
        s.onerror = function () { ytApi = null; reject(new Error('API YouTube indisponible')); };
        document.head.appendChild(s);
        setTimeout(function () { if (!(window.YT && window.YT.Player)) reject(new Error('API YouTube : délai dépassé')); }, 10000);
      });
      return ytApi;
    }

    /* Deux sources, une seule interface : play, pause, paused, time, duration,
       volume, muted, rate. Les deux émettent les événements des médias natifs
       (play, pause, ended, timeupdate, loadedmetadata, volumechange, ratechange,
       waiting, playing, error) : les commandes ne savent pas d'où vient la vidéo. */
    function nativeMedia(video) {
      return {
        source: 'native',
        play: function () { var p = video.play(); if (p && p.catch) p.catch(function () {}); },
        pause: function () { video.pause(); },
        get paused() { return video.paused || video.ended; },
        get time() { return video.currentTime || 0; },
        set time(t) { video.currentTime = t; },
        get duration() { return video.duration || 0; },
        get volume() { return video.volume; },
        set volume(v) { video.volume = v; },
        get muted() { return video.muted; },
        set muted(m) { video.muted = m; },
        get rate() { return video.playbackRate; },
        set rate(r) { video.playbackRate = r; }
      };
    }

    function youtubeMedia(frame, fire, fail) {
      var slot = document.createElement('div');
      frame.insertBefore(slot, frame.firstChild);
      var player = null, iframe = null, ready = false, queued = null, playing = false, metaSent = false, timer = null, wantPlay = false, rate = 1;

      function tick() {
        fire('timeupdate');
        if (!metaSent && ready && player.getDuration() > 0) { metaSent = true; fire('loadedmetadata'); }
      }
      function setPlaying(on) {
        if (on === playing) return;
        playing = on;
        clearInterval(timer);
        if (on) { timer = setInterval(tick, 250); fire('play'); } else { fire('pause'); }
        tick();
      }
      function onState(e) {
        var s = e.data;   // -1 non démarrée, 0 finie, 1 lecture, 2 pause, 3 chargement, 5 prête
        if (s === 1) {
          // vitesse demandée réappliquée (une nouvelle vidéo repart à 1×)
          if (player.getPlaybackRate() !== rate) player.setPlaybackRate(rate);
          setPlaying(true); fire('playing');
        }
        else if (s === 3) { setPlaying(true); fire('waiting'); }
        else if (s === 2) setPlaying(false);
        else if (s === 0) { setPlaying(false); fire('ended'); }
        else tick();
      }
      function build(id, o) {
        loadYouTube().then(function (YT) {
          var vars = { controls: 0, rel: 0, playsinline: 1, modestbranding: 1, iv_load_policy: 3, disablekb: 1, fs: 0, autoplay: o.autoplay ? 1 : 0 };
          if (/^https?:$/.test(location.protocol)) vars.origin = location.origin;
          player = new YT.Player(slot, {
            host: 'https://www.youtube-nocookie.com',
            videoId: id,
            playerVars: vars,
            events: {
              onReady: function () {
                ready = true;
                iframe = player.getIframe();
                iframe.title = o.title || 'Vidéo';
                fire('volumechange'); fire('ratechange'); tick();
                if (queued) { var q = queued; queued = null; q(); }
                else if (wantPlay) player.playVideo();
              },
              onStateChange: onState,
              onPlaybackRateChange: function () { fire('ratechange'); },
              onError: function () { setPlaying(false); fire('error'); }
            }
          });
        }, function () { fail(id, o); });
      }

      return {
        source: 'youtube',
        load: function (id, o) {
          metaSent = false; wantPlay = !!o.autoplay; setPlaying(false);
          if (iframe) { iframe.hidden = false; iframe.title = o.title || 'Vidéo'; }
          if (!player) { build(id, o); return; }
          var go = function () { if (o.autoplay) player.loadVideoById(id); else player.cueVideoById(id); };
          if (ready) go(); else queued = go;
        },
        hide: function () { wantPlay = false; if (ready) player.stopVideo(); setPlaying(false); if (iframe) iframe.hidden = true; },
        play: function () { wantPlay = true; if (ready) player.playVideo(); },
        pause: function () { wantPlay = false; if (ready) player.pauseVideo(); },
        get paused() { return !playing; },
        get time() { return ready ? player.getCurrentTime() || 0 : 0; },
        set time(t) { if (ready) { player.seekTo(t, true); tick(); } },
        get duration() { return ready ? player.getDuration() || 0 : 0; },
        get volume() { return ready ? player.getVolume() / 100 : 1; },
        set volume(v) { if (ready) { player.setVolume(Math.round(v * 100)); fire('volumechange'); } },
        get muted() { return ready ? player.isMuted() : false; },
        set muted(m) { if (ready) { if (m) player.mute(); else player.unMute(); setTimeout(function () { fire('volumechange'); }, 80); } },
        // YouTube applique la vitesse en différé : on garde la valeur demandée.
        get rate() { return rate; },
        set rate(r) { rate = r; if (ready) player.setPlaybackRate(r); fire('ratechange'); }
      };
    }

    function create(root) {
      if (root.__clVideo) return root.__clVideo;
      var frame = $('.cl-video__frame', root) || root;
      var video = $('video', root);
      if (!video) { video = document.createElement('video'); video.setAttribute('playsinline', ''); frame.insertBefore(video, frame.firstChild); }
      var seek = $('[data-cl-v-seek]', root), vol = $('[data-cl-v-volume]', root);
      var idleTimer = null, embed = null, poster = null, handlers = {};

      function on(ev, fn) { (handlers[ev] = handlers[ev] || []).push(fn); }
      function fire(ev) { (handlers[ev] || []).forEach(function (fn) { fn(); }); }

      var native = nativeMedia(video), yt = null, cur = native;
      ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata', 'volumechange', 'ratechange', 'waiting', 'playing', 'canplay', 'error'].forEach(function (ev) {
        video.addEventListener(ev, function () { if (cur === native) fire(ev); });
      });

      function ctl(name) { return $('[data-cl-v="' + name + '"]', root); }
      function fill(range, ratio) { if (range) range.style.setProperty('--cl-fill', (ratio * 100).toFixed(2) + '%'); }

      function sync() {
        var playing = !cur.paused;
        setPlaying(root, playing);
        var p = ctl('play');
        if (p) { setPlaying(p, playing); p.setAttribute('aria-label', playing ? 'Pause' : 'Lecture'); }
        $$('[data-cl-v="play"]', root).forEach(function (b) { b.setAttribute('aria-label', playing ? 'Pause' : 'Lecture'); });
        var m = ctl('mute');
        if (m) { m.setAttribute('aria-pressed', cur.muted ? 'true' : 'false'); m.setAttribute('aria-label', cur.muted ? 'Activer le son' : 'Couper le son'); }
        var r = ctl('rate');
        if (r) r.textContent = cur.rate + '×';
        if (vol) { vol.value = cur.muted ? 0 : cur.volume; fill(vol, cur.muted ? 0 : cur.volume); }
        if (!playing) wake(true);
      }

      function syncTime() {
        var t = cur.time, dur = cur.duration;
        $$('[data-cl-v-time="current"]', root).forEach(function (el) { el.textContent = formatTime(t); });
        $$('[data-cl-v-time="total"]', root).forEach(function (el) { el.textContent = dur ? formatTime(dur) : '--:--'; });
        if (seek && !seek.__dragging) { seek.max = dur || 100; seek.value = t; fill(seek, dur ? t / dur : 0); }
      }

      function toggle() { if (cur.paused) cur.play(); else cur.pause(); }
      function fullscreen() {
        if (document.fullscreenElement) document.exitFullscreen();
        else if (root.requestFullscreen) root.requestFullscreen();
        else if (cur === native && video.webkitEnterFullscreen) video.webkitEnterFullscreen();
      }

      // Une iframe YouTube ne remonte pas les mouvements de souris : la barre y
      // reste visible tant que le pointeur est sur le lecteur.
      function wake(stay) {
        root.classList.remove('cl-vplayer--idle');
        clearTimeout(idleTimer);
        if (!stay && !cur.paused && cur === native) idleTimer = setTimeout(function () { root.classList.add('cl-vplayer--idle'); }, 2600);
      }

      // Vignette posée sur le lecteur YouTube jusqu'à la première image (et à la fin).
      function showPoster(src) {
        if (!poster) {
          poster = document.createElement('img');
          poster.className = 'cl-vplayer__poster';
          poster.alt = '';
          frame.insertBefore(poster, video.nextSibling);
        }
        poster.src = src;
        poster.hidden = false;
      }
      function hidePoster() { if (poster) poster.hidden = true; }

      // Repli si l'API YouTube ne charge pas : lecteur YouTube intégré, ses propres commandes.
      function fallbackEmbed(id, o) {
        hidePoster();
        if (!embed) {
          embed = document.createElement('iframe');
          embed.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
          embed.setAttribute('allowfullscreen', '');
          frame.appendChild(embed);
        }
        embed.title = o.title || 'Vidéo';
        embed.src = 'https://www.youtube-nocookie.com/embed/' + id + '?rel=0&playsinline=1' + (o.autoplay ? '&autoplay=1' : '');
        root.classList.add('cl-vplayer--embed');
        cur = native;
        sync();
      }
      function removeEmbed() {
        if (embed) { embed.remove(); embed = null; }
        root.classList.remove('cl-vplayer--embed');
      }

      function load(o) {
        o = o || {};
        root.classList.remove('cl-vplayer--error', 'cl-vplayer--buffering');
        var id = o.youtube || youtubeId(o.src);
        if (id) {
          if (!yt) yt = youtubeMedia(frame, function (ev) { if (cur === yt) fire(ev); }, fallbackEmbed);
          cur = yt;
          video.pause(); video.removeAttribute('src'); video.removeAttribute('poster'); video.load(); video.hidden = true;
          removeEmbed();
          root.classList.add('cl-vplayer--youtube');
          showPoster(o.poster || youtubeThumb(id));
          yt.load(id, o);
          sync(); syncTime();
          return;
        }
        if (yt) yt.hide();
        removeEmbed(); hidePoster();
        root.classList.remove('cl-vplayer--youtube');
        cur = native;
        video.hidden = false;
        if (o.poster) video.poster = o.poster; else video.removeAttribute('poster');
        video.src = o.src;
        video.load();
        sync(); syncTime();
        if (o.autoplay) native.play();
      }

      root.addEventListener('click', function (e) {
        var c = e.target.closest('[data-cl-v]');
        if (c) {
          var a = c.getAttribute('data-cl-v');
          if (a === 'play') toggle();
          else if (a === 'mute') { cur.muted = !cur.muted; if (!cur.muted && cur.volume === 0) cur.volume = 1; }
          else if (a === 'rate') { cur.rate = RATES[(RATES.indexOf(cur.rate) + 1) % RATES.length]; sync(); }
          else if (a === 'fullscreen') fullscreen();
          return;
        }
        if (e.target === video || e.target === poster) toggle();
      });
      video.addEventListener('dblclick', fullscreen);

      root.addEventListener('keydown', function (e) {
        if (isTyping(e.target) || e.target.type === 'range' && /Arrow/.test(e.key)) return;
        var k = e.key.toLowerCase();
        if (k === ' ' || k === 'k') { if (e.target.closest('button') && k === ' ') return; e.preventDefault(); toggle(); }
        else if (k === 'f') { e.preventDefault(); fullscreen(); }
        else if (k === 'm') { e.preventDefault(); cur.muted = !cur.muted; }
        else if (k === 'arrowright') { e.preventDefault(); cur.time = Math.min(cur.duration || 0, cur.time + 5); }
        else if (k === 'arrowleft') { e.preventDefault(); cur.time = Math.max(0, cur.time - 5); }
        wake();
      });
      root.addEventListener('mousemove', function () { wake(); });
      root.addEventListener('mouseenter', function () { wake(); });
      root.addEventListener('mouseleave', function () { if (!cur.paused) root.classList.add('cl-vplayer--idle'); });

      if (seek) {
        seek.addEventListener('input', function () { seek.__dragging = true; fill(seek, seek.max ? seek.value / seek.max : 0); });
        seek.addEventListener('change', function () { cur.time = +seek.value; seek.__dragging = false; });
      }
      if (vol) vol.addEventListener('input', function () { cur.volume = +vol.value; cur.muted = +vol.value === 0; });

      ['play', 'pause', 'ended', 'volumechange', 'ratechange'].forEach(function (ev) { on(ev, sync); });
      on('play', function () {
        wake();
        // Le son YouTube ne passe pas par un élément <audio>/<video> : on le signale.
        if (cur === yt) emit('cl:mediaplay', { player: api }, root);
      });
      on('timeupdate', syncTime);
      on('loadedmetadata', syncTime);
      on('playing', function () { if (cur === yt) hidePoster(); });
      on('waiting', function () { root.classList.add('cl-vplayer--buffering'); });
      ['playing', 'canplay', 'pause'].forEach(function (ev) { on(ev, function () { root.classList.remove('cl-vplayer--buffering'); }); });
      on('error', function () { if (cur === yt || video.getAttribute('src')) root.classList.add('cl-vplayer--error'); });
      on('ended', function () {
        if (cur === yt && poster) poster.hidden = false;
        emit('cl:videoended', { player: root }, root);
      });

      var api = {
        load: load, toggle: toggle, fullscreen: fullscreen, on: on,
        play: function () { cur.play(); },
        pause: function () { cur.pause(); },
        get paused() { return cur.paused; },
        get source() { return cur.source; },
        element: video, root: root
      };
      root.__clVideo = api;
      instances.push(api);
      sync(); syncTime();
      return api;
    }

    /** Met en pause tous les lecteurs YouTube, sauf `except`. */
    function pauseYouTube(except) {
      instances.forEach(function (p) { if (p !== except && p.source === 'youtube' && !p.paused) p.pause(); });
    }

    function init() { $$('[data-cl-vplayer]').forEach(create); }
    return {
      init: init,
      get: function (el) { el = resolve(el); return el ? create(el) : null; },
      youtubeId: youtubeId,
      youtubeThumb: youtubeThumb,
      pauseYouTube: pauseYouTube
    };
  })();

  /* ════════════════════════════════════════════════════════════════════
     ClapQR — QR code de partage. Nécessite QRious (cdnjs) chargé avant :
       <script src="https://cdnjs.cloudflare.com/ajax/libs/qrious/4.0.2/qrious.min.js"></script>
     Les couleurs viennent des tokens du thème courant, jamais du code.

       ClapQR.render(container, url)          dessine dans le conteneur
       ClapQR.downloadCard({ url, title, subtitle, brand, filename })
       ClapQR.downloadRaw(url, filename)
       ClapQR.print({ url, title, subtitle, brand })
       ClapQR.share({ url, title }) / ClapQR.copy(url)
     ════════════════════════════════════════════════════════════════════ */

  var QR = (function () {
    function token(name, fallback) {
      var v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      return v || fallback;
    }
    function available() {
      if (window.QRious) return true;
      Toast.show('Génération de QR code indisponible (bibliothèque non chargée).');
      return false;
    }
    function dataURL(url, size) {
      if (!available()) return '';
      return new window.QRious({ value: url, size: size || 600, level: 'H', padding: 0, foreground: token('--surface-invert', '#000000'), background: '#ffffff' }).toDataURL('image/png');
    }
    function slug(s) {
      return String(s || 'qr').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
    function download(href, filename) {
      var a = document.createElement('a');
      a.href = href; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
    }

    function render(container, url) {
      container = resolve(container);
      if (!container || !available()) return;
      var canvas = $('canvas', container) || container.appendChild(document.createElement('canvas'));
      new window.QRious({ element: canvas, value: url, size: 360, level: 'Q', padding: 0, foreground: token('--surface-invert', '#000000'), background: '#ffffff' });
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', 'QR code vers ' + url);
    }

    /** Carte imprimable : bandeau accent, titre, QR, consigne, URL. */
    function card(o) {
      var src = dataURL(o.url, 600);
      if (!src) return Promise.reject();
      var W = 800, H = 960, M = 40, R = 32;
      var c = document.createElement('canvas'); c.width = W; c.height = H;
      var ctx = c.getContext('2d');
      var body = token('--font-body', 'sans-serif'), display = token('--font-heading', 'sans-serif');
      ctx.fillStyle = token('--surface', '#ffffff'); ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = token('--border-subtle', '#dddddd'); ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(M, M, W - 2 * M, H - 2 * M, R); ctx.fill(); ctx.stroke();
      ctx.fillStyle = token('--accent', '#ffd100');
      ctx.beginPath(); ctx.roundRect(M, M, W - 2 * M, 110, [R, R, 0, 0]); ctx.fill();
      ctx.textAlign = 'center';
      ctx.fillStyle = token('--on-accent', '#000000');
      ctx.font = '700 24px ' + body; ctx.fillText((o.brand || 'Clap ! Éditions').toUpperCase(), W / 2, M + 66);
      ctx.fillStyle = token('--primary', '#000000');
      ctx.font = '40px ' + display; ctx.fillText(o.title || '', W / 2, M + 180, W - 4 * M);
      ctx.fillStyle = token('--accent-ink', '#555555');
      ctx.font = '600 20px ' + body; ctx.fillText(o.subtitle || '', W / 2, M + 220, W - 4 * M);
      return new Promise(function (res) {
        var img = new Image();
        img.onload = function () {
          var S = 440, x = (W - S) / 2, y = M + 260;
          ctx.drawImage(img, x, y, S, S);
          ctx.fillStyle = token('--primary', '#000000');
          ctx.font = '700 18px ' + body; ctx.fillText(o.hint || 'Scannez pour ouvrir la ressource', W / 2, y + S + 56);
          ctx.fillStyle = '#6b7280';
          ctx.font = '14px ' + body; ctx.fillText(o.url, W / 2, y + S + 86, W - 4 * M);
          res(c.toDataURL('image/png'));
        };
        img.src = src;
      });
    }

    function downloadCard(o) { return card(o).then(function (png) { download(png, o.filename || 'QR-' + slug(o.title) + '.png'); }); }
    function downloadRaw(url, filename) { var s = dataURL(url, 600); if (s) download(s, filename || 'QRCode.png'); }

    function print(o) {
      card(o).then(function (png) {
        var w = window.open('', '_blank');
        if (!w) { Toast.show('Autorisez les fenêtres pop-up pour imprimer.'); return; }
        w.document.write('<!doctype html><title>' + escapeHTML(o.title) + '</title><style>body{margin:0;display:flex;justify-content:center}img{max-width:100%;height:auto}@page{margin:1cm}</style><img src="' + png + '" onload="setTimeout(function(){print()},100)">');
        w.document.close();
      });
    }

    function copy(url) {
      var done = function () { Toast.show('Lien copié dans le presse-papiers.'); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { Toast.show('Copie impossible : ' + url); });
      else Toast.show(url);
    }

    function share(o) {
      var data = { title: o.title, text: o.text || o.title, url: o.url };
      if (navigator.share && (!navigator.canShare || navigator.canShare(data))) {
        navigator.share(data).catch(function () {});
      } else copy(o.url);
    }

    return { render: render, dataURL: dataURL, downloadCard: downloadCard, downloadRaw: downloadRaw, print: print, share: share, copy: copy };
  })();

  /* ════════════════════════════════════════════════════════════════════
     Un seul son à la fois — quand un <audio> ou une <video> audible démarre,
     les autres se mettent en pause. Une vidéo muette (décor) ne compte pas ;
     data-cl-concurrent exclut un média de la règle. Les iframes (YouTube)
     ne sont pas pilotées.
     ════════════════════════════════════════════════════════════════════ */

  function exclusivePlayback() {
    function pauseNative(except) {
      $$('audio, video').forEach(function (o) {
        if (o !== except && !o.paused && !o.muted && !o.hasAttribute('data-cl-concurrent')) o.pause();
      });
    }
    document.addEventListener('play', function (e) {
      var m = e.target;
      if (!m || m.muted || m.hasAttribute('data-cl-concurrent')) return;
      pauseNative(m);
      Video.pauseYouTube(null);
    }, true);   // « play » ne remonte pas : écoute en capture
    // Une vidéo YouTube démarre (ClapVideo) : les autres sons s'arrêtent.
    document.addEventListener('cl:mediaplay', function (e) {
      pauseNative(null);
      Video.pauseYouTube(e.detail && e.detail.player);
    });
  }

  /* ════════════════════════════════════════════════════════════════════
     ClapMenu — menu plein écran : Échap, piège de focus, défilement
     bloqué, retour du focus sur le bouton.
       <button class="cl-burger" data-cl-menu-toggle="#menu" aria-expanded="false">
       <div class="cl-menu cl-invert" id="menu" data-theme="clap" role="dialog" inert>
     Événements sur le menu : cl:menuopen, cl:menuclose.
     ════════════════════════════════════════════════════════════════════ */

  var Menu = (function () {
    var active = null;   // { menu, button, theme }

    function close() {
      if (!active) return;
      var a = active; active = null;
      a.menu.classList.remove('cl-menu--open');
      a.menu.setAttribute('inert', '');
      a.button.setAttribute('aria-expanded', 'false');
      if (a.theme) a.button.setAttribute('data-theme', a.theme); else a.button.removeAttribute('data-theme');
      document.body.classList.remove('cl-menu-open');
      a.button.focus();
      emit('cl:menuclose', {}, a.menu);
    }

    function open(button) {
      var menu = $(button.getAttribute('data-cl-menu-toggle'));
      if (!menu) return;
      close();
      active = { menu: menu, button: button, theme: button.getAttribute('data-theme') };
      $$('.cl-tile', menu).forEach(function (t, i) { t.style.setProperty('--cl-i', i); });
      menu.removeAttribute('inert');
      menu.classList.add('cl-menu--open');
      button.setAttribute('aria-expanded', 'true');
      button.setAttribute('data-theme', 'defaut');
      document.body.classList.add('cl-menu-open');
      // le menu vient de redevenir visible : focus à l'image suivante
      setTimeout(function () {
        var first = $('[aria-current="page"]', menu) || $('.cl-tile', menu) || $('a, button', menu);
        if (first && active) first.focus();
      }, 50);
      emit('cl:menuopen', {}, menu);
    }

    function init() {
      document.addEventListener('click', function (e) {
        var b = e.target.closest('[data-cl-menu-toggle]');
        if (b) { if (active && active.button === b) close(); else open(b); return; }
        if (active && e.target.closest('a[href]') && active.menu.contains(e.target)) close();
      });
      document.addEventListener('keydown', function (e) {
        if (!active) return;
        if (e.key === 'Escape') { e.preventDefault(); close(); return; }
        if (e.key !== 'Tab') return;
        var items = [active.button].concat($$(FOCUSABLE, active.menu));
        var i = items.indexOf(document.activeElement), n = items.length;
        e.preventDefault();
        items[(i + (e.shiftKey ? n - 1 : 1)) % n].focus();
      });
    }

    return { init: init, close: close, open: function (b) { b = resolve(b); if (b) open(b); } };
  })();

  /* ════════════════════════════════════════════════════════════════════
     ClapVideoMini — la vidéo en cours suit le défilement dans un coin.
       <div class="cl-vdock" data-cl-vmini>
         <div class="cl-vmini cl-invert">
           <div class="cl-video cl-vplayer" data-cl-vplayer>…</div>
           <div class="cl-vmini__bar">… <button data-cl-vmini-close></div>
         </div>
       </div>
     Le lecteur n'est pas déplacé dans le DOM (la lecture ne s'interrompt
     pas, vidéo native comme YouTube) ; il ne suit donc que le défilement de
     la page courante.
     ════════════════════════════════════════════════════════════════════ */

  var VideoMini = (function () {
    function create(dock) {
      var root = $('[data-cl-vplayer]', dock), box = $('.cl-vmini', dock);
      if (!root || !box || !window.IntersectionObserver) return;
      var player = Video.get(root);
      var out = false, started = false;

      function dockBack() {
        dock.classList.remove('cl-vdock--floating', 'cl-vdock--above-player');
        dock.style.minHeight = '';
      }
      function update() {
        var show = out && started && !document.fullscreenElement;
        if (!show) { dockBack(); return; }
        if (!dock.classList.contains('cl-vdock--floating')) {
          dock.style.minHeight = dock.offsetHeight + 'px';   // la page ne saute pas
          dock.classList.add('cl-vdock--floating');
        }
        dock.classList.toggle('cl-vdock--above-player', !!$('.cl-player:not(.cl-player--inline):not([hidden])'));
      }

      player.on('play', function () { started = true; update(); });
      // Un autre son prend la main : la mini-fenêtre se ferme.
      document.addEventListener('play', function (e) {
        if (e.target !== player.element && !e.target.muted) { started = false; update(); }
      }, true);
      document.addEventListener('cl:mediaplay', function (e) {
        if (e.detail && e.detail.player !== player) { started = false; update(); }
      });
      dock.addEventListener('click', function (e) {
        if (!e.target.closest('[data-cl-vmini-close]')) return;
        started = false; player.pause(); update();
      });
      new IntersectionObserver(function (entries) {
        out = !entries[0].isIntersecting;
        update();
      }, { threshold: 0.25 }).observe(dock);
    }

    function init() { $$('[data-cl-vmini]').forEach(create); }
    return { init: init };
  })();

  /* ════════════════════════════════════════════════════════════════════
     ClapReadMore — texte replié sous 600px.
       <div data-cl-readmore class="cl-readmore">
         <div class="cl-readmore__body">…</div>
         <button type="button" class="cl-readmore__toggle" aria-expanded="false">Lire plus</button>
       </div>
     data-label-open / data-label-closed sur le bouton changent les libellés.
     ════════════════════════════════════════════════════════════════════ */

  var ReadMore = (function () {
    function toggle(box, open) {
      var btn = $('.cl-readmore__toggle', box);
      open = typeof open === 'boolean' ? open : !box.classList.contains('cl-readmore--open');
      box.classList.toggle('cl-readmore--open', open);
      if (btn) {
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        btn.textContent = open ? (btn.getAttribute('data-label-open') || 'Lire moins') : (btn.getAttribute('data-label-closed') || 'Lire plus');
      }
    }
    function init() {
      document.addEventListener('click', function (e) {
        var btn = e.target.closest('.cl-readmore__toggle');
        var box = btn && btn.closest('[data-cl-readmore]');
        if (box) { e.preventDefault(); toggle(box); }
      });
    }
    return { init: init, toggle: function (b, o) { b = resolve(b); if (b) toggle(b, o); } };
  })();


  /* ════════════════════════════════════════════════════════════════════
     ClapCarousel — diaporama de l'accueil.
       <section class="cl-carousel" data-cl-carousel aria-roledescription="carrousel" aria-label="À la une">
         <ul class="cl-carousel__track">
           <li class="cl-carousel__slide">…</li>
         </ul>
         <button type="button" class="cl-carousel__nav cl-carousel__nav--prev" data-cl-carousel-prev aria-label="Diapositive précédente">…</button>
         <button type="button" class="cl-carousel__nav cl-carousel__nav--next" data-cl-carousel-next aria-label="Diapositive suivante">…</button>
       </section>
     Le défilement (doigt, trackpad) est natif, aimanté par diapo. Les
     flèches passent d'une diapo à l'autre ; elles disparaissent aux bouts
     et quand il n'y a qu'une diapo. Les diapos hors champ sont inertes
     (ni focus, ni lecture vocale). Pas de défilement automatique.
     ════════════════════════════════════════════════════════════════════ */

  var Carousel = (function () {
    function create(root) {
      var track = $('.cl-carousel__track', root);
      if (!track || root._clCarousel) return;
      var slides = $$('.cl-carousel__slide', track);
      var prev = $('[data-cl-carousel-prev]', root), next = $('[data-cl-carousel-next]', root);
      var index = 0, raf = 0;
      root._clCarousel = true;
      root.classList.toggle('cl-carousel--single', slides.length < 2);
      slides.forEach(function (sl, i) {
        sl.setAttribute('role', 'group');
        sl.setAttribute('aria-roledescription', 'diapositive');
        if (!sl.hasAttribute('aria-label')) sl.setAttribute('aria-label', (i + 1) + ' sur ' + slides.length);
      });
      function current() { return Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / (track.clientWidth || 1)))); }
      function sync() {
        index = current();
        slides.forEach(function (sl, i) {
          var on = i === index;
          sl.inert = !on;
          if (on) sl.removeAttribute('aria-hidden'); else sl.setAttribute('aria-hidden', 'true');
        });
        if (prev) prev.disabled = index <= 0;
        if (next) next.disabled = index >= slides.length - 1;
      }
      function go(i) {
        i = Math.max(0, Math.min(slides.length - 1, i));
        var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
      }
      track.addEventListener('scroll', function () {
        if (raf) return;
        raf = requestAnimationFrame(function () { raf = 0; sync(); });
      }, { passive: true });
      if (prev) prev.addEventListener('click', function () { go(index - 1); });
      if (next) next.addEventListener('click', function () { go(index + 1); });
      root.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(index - 1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); go(index + 1); }
      });
      window.addEventListener('resize', function () { track.scrollLeft = index * track.clientWidth; });
      sync();
      root.clCarousel = { go: go, get index() { return index; } };
    }
    function init() { $$('[data-cl-carousel]').forEach(create); }
    return { init: init, create: function (el) { el = resolve(el); if (el) create(el); } };
  })();

  /* ════════════════════════════════════════════════════════════════════
     ClapCharte — quelle charte pour quel projet ou contenu.
     Lit chartes.json (projets et contenus du flux → nom de charte) :
       ClapCharte.load('…/chartes.json').then(function (map) {
         var nom = ClapCharte.resolve({ slug: 'surhumains', projects: [] }, map);
         ClapCharte.apply(document.documentElement, nom);
       });
     Ordre : contenu (slug), puis projet (id), puis charte par défaut.
     La feuille de la charte doit être chargée (styles.css les charge toutes).
     ════════════════════════════════════════════════════════════════════ */

  var Charte = (function () {
    var cache = {};
    function load(url) {
      url = url || 'chartes.json';
      if (!cache[url]) {
        cache[url] = fetch(url).then(function (r) {
          if (!r.ok) throw new Error('chartes.json : HTTP ' + r.status);
          return r.json();
        });
      }
      return cache[url];
    }
    function nameOf(entry) { return typeof entry === 'string' ? entry : entry && entry.charte; }
    /** item : slug (chaîne), contenu du flux ({ slug, projects }) ou projet ({ id }). */
    function resolveName(item, map) {
      map = map || {};
      var def = map.defaut || 'defaut', contenus = map.contenus || {}, projets = map.projets || {};
      if (!item) return def;
      if (typeof item === 'string') item = { slug: item };
      if (item.slug && contenus[item.slug]) return nameOf(contenus[item.slug]);
      var ids = (item.projects || []).concat(item.project ? [item.project] : [], item.id ? [item.id] : []);
      for (var i = 0; i < ids.length; i++) if (projets[ids[i]]) return nameOf(projets[ids[i]]);
      return def;
    }
    function apply(el, name) {
      el = resolve(el) || document.documentElement;
      if (!name || (name === 'defaut' && el === document.documentElement)) el.removeAttribute('data-theme');
      else el.setAttribute('data-theme', name);
      return name || 'defaut';
    }
    return { load: load, resolve: resolveName, apply: apply };
  })();

  /* ════════════════════════════════════════════════════════════════════
     Exports & initialisation
     ════════════════════════════════════════════════════════════════════ */

  window.ClapLightbox = Lightbox;
  window.ClapModal = Modal;
  window.ClapToast = Toast;
  window.ClapTabs = Tabs;
  window.ClapAudio = Audio;
  window.ClapViewer = Viewer;
  window.ClapFullscreen = Fullscreen;
  window.ClapVideo = Video;
  window.ClapQR = QR;
  window.ClapMenu = Menu;
  window.ClapVideoMini = VideoMini;
  window.ClapReadMore = ReadMore;
  window.ClapCarousel = Carousel;
  window.ClapCharte = Charte;
  window.Clap = {
    lightbox: Lightbox, modal: Modal, toast: Toast, tabs: Tabs, audio: Audio, viewer: Viewer,
    fullscreen: Fullscreen, video: Video, qr: QR, icons: Icons, menu: Menu, videoMini: VideoMini,
    readMore: ReadMore, carousel: Carousel, charte: Charte,
    util: { formatTime: formatTime, escapeHTML: escapeHTML, richText: richText, readJSON: readJSON }
  };

  // Les modules sans données s'initialisent seuls ; ClapAudio et
  // ClapViewer attendent leurs pistes (init explicite, ou JSON inline).
  onReady(function () {
    Icons.inject();
    Lightbox.init();
    Modal.init();
    Tabs.init();
    Fullscreen.init();
    Video.init();
    Menu.init();
    VideoMini.init();
    ReadMore.init();
    Carousel.init();
    exclusivePlayback();
    if ($('[data-cl-tracks]')) Audio.init();
    if ($('[data-cl-viewer]') && Audio.tracks.length) Viewer.init();
  });
})();
