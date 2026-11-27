/*!
 * Clap ! Éditions — lecteur audio intégrable
 * À charger sur la page hôte : ajuste la hauteur des
 * <iframe data-clap-embed="<id>"> à leur contenu (layouts/embed.html).
 * Facultatif : sans ce script, l'iframe garde sa hauteur d'origine.
 */
(function () {
  if (window.__clapEmbed) return;
  window.__clapEmbed = true;

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (!d || d.type !== 'clap-embed:height' || typeof d.height !== 'number') return;
    var frames = document.querySelectorAll('iframe[data-clap-embed]');
    // Seule l'iframe qui a envoyé le message est redimensionnée.
    for (var i = 0; i < frames.length; i++) {
      if (frames[i].contentWindow === e.source) {
        frames[i].style.height = Math.ceil(d.height) + 'px';
        return;
      }
    }
  });
})();
