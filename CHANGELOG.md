# Journal des versions

Numérotation `majeur.mineur.correctif`. Tant que la version commence par `0.`, un
changement incompatible (classe, token ou attribut renommé ou supprimé) incrémente le
mineur ; tout le reste incrémente le correctif.

Ce journal est publié tel quel sur la page [Notes de version](https://clap-design-system.web.app/releases) : une entrée
`## X.Y.Z` (suivie, si on veut, de ` — AAAA-MM-JJ`) devient l'ancre `#vX.Y.Z` ; `#vX.Y`
mène au dernier correctif de la version mineure.

## 0.4.2 — 2026-12-16

- **Page série sur mobile**, d'après la maquette « STQ Série Mobile » (sous 600px) :
  bandeau et carte « Prolonge l'aventure » en visuels mobiles composés en hauteur
  (`<picture>`) ; bouton Lecture centré ; présentation repliée sur deux lignes avec
  « Lire la suite » (`.cl-readmore`) ; « 4 épisodes | 34 min » en `--text-1` ; vignettes
  d'épisode plus petites (`--episode-thumb` 5.5 → 3.5rem sous 600px) ; pastilles des
  plateformes à `--icon-btn`, sur une ligne ; carte image `.cl-more__card--image` pleine
  largeur.
- **Diaporama sur mobile**, d'après la maquette « STQ Accueil Mobile » (sous 600px) :
  visuel mobile en hauteur (`<picture>`) et bouton Lecture posé dessus, entre accroche et
  illustration (`--slide-action-x-mobile` / `-y-mobile`, 50 % / 45 % par défaut, réglables
  par diapo) ; flèches centrées sur le visuel.
- Visuels démo `assets/series/conjugarium-bandeau-mobile.png`,
  `conjugarium-prolonge-mobile.png` et `surhumains-diapo-mobile.png` (découpés dans la
  maquette, 1x).

## 0.4.1 — 2026-12-15

- **Diaporama** : le bouton Lecture `.cl-carousel__action` ne saute plus au survol. Il est
  centré par la propriété `translate`, que le `scale` du survol de `.cl-btn` ne remplace
  plus : le bouton grossit sur place.

## 0.4.0 — 2026-12-15

- **Lecteur flottant supprimé** (changement incompatible) : la pilule d'accent fixe
  au-dessus du contenu disparaît. Le lecteur ancré `.cl-player--dock` devient le lecteur de
  toutes les pages : `podcast.html`, `minisite.html` et `musee.html` y passent (vignette,
  nom de l'œuvre, piste, lien « Texte » / « Voir » ; plus de volume). Un `.cl-player` sans
  variante est désormais une pilule dans le flux (comme `.cl-player--inline`, conservé pour
  `embed.html`).
- Token `--player-max` supprimé ; `--player-h` vaut `--dock-h` (spacer, toast, mini-vidéo).
- **Un seul séparateur : les arches** (changement incompatible). `--shape-drips`,
  `--shape-clouds`, `--shape-flames` et `--shape-blobs` sont supprimés ; toutes les chartes
  (dragee, lagon, agrume, iris comprises) prennent `--shape-arches`, `--divider-ratio` 4.47,
  `--wave-h` 80px / `--wave-h-mobile` 42px, posés dans le socle de `tokens.css`. Les thèmes
  ne déclarent plus de séparateur. Une charte maison qui référençait une forme supprimée
  doit retirer sa déclaration.
- Styleguides : la section « Lecteur » (`#player`, `#lecteur-ancre` ; `#lecteur-flottant`
  y mène encore) montre le lecteur ancré.

## 0.3.1 — 2026-12-15

- **Lecteur ancré** `.cl-player--dock` aligné sur la maquette STQ : barre de progression
  épaisse posée sur le bord haut (accent éclairci sur rail d'accent assombri, sans curseur
  visible hors focus clavier), lecteur plus haut, vignette, titre, sous-titre et temps plus
  grands, sous-titre en blanc, pas d'égaliseur. Temps sur deux chiffres (« 03:35/04:00 »)
  avec `data-cl-time-pad`.
- Tokens `--dock-bar`, `--dock-thumb` ; `--dock-h` 76 → 104px (72px sous 600px),
  `--dock-play` 56 → 60px.
- Icônes pleines `prev-solid`, `next-solid`, `pause-wide` (sprite).

## 0.3.0 — 2026-12-15

Adaptations 2026-12b (maquettes STQ : accueil, série, à propos, visuels de blocs).

- **« Collection » devient « série »** (changement incompatible) : `--collection` →
  `--serie`, `--on-collection(-muted|-track)` → `--on-serie(-muted|-track)`,
  `.cl-section-collection` → `.cl-section-serie` ; `layouts/collection.html` →
  `layouts/serie.html` (`/layouts/collection` redirige) ; ancres `#page-serie`,
  `#tuiles-de-serie` (les anciennes y mènent encore). `.cl-footer--collection` est supprimé
  (pied de page clair `.cl-footer--site`).
- **Tuile de série** `.cl-tile--serie` (remplace `.cl-tile--arch`, supprimée) : rectangle
  portrait à la couleur de la série ; visuel fourni entier (texte incrusté, `alt` complet) ou
  texte centré à l'encre `--on-serie` ; grille `.cl-tile-grid--catalog` à 4 par rangée.
  Tokens `--tile-min`, `--tile-ratio`.
- **Diaporama** `.cl-carousel` + module `ClapCarousel` (`data-cl-carousel`) : défilement
  aimanté, flèches en HTML, ← / →, diapos hors champ inertes, sans lecture automatique ;
  bouton Lecture `.cl-btn--play` posé sur le visuel.
- **Bandeau de série** optionnel `.cl-serie-banner` : le haut du visuel est découpé à la
  forme de séparateur de la charte (masque), sans vague ni couleur à accorder.
- **Page série** : `.cl-serie`, rangée d'intro `.cl-serie-intro`, liste d'épisodes
  `.cl-playlist--episodes` (`.cl-row__media`, `.cl-row__overlay`, token `--episode-thumb`),
  carte image `.cl-more__card--image`, titre discret `.cl-section-title--sm`.
- **Page à propos** (`layouts/apropos.html`) : équipe sur la bande de série, portraits
  5 / 6 à cadre `--portrait-frame`, `.cl-portrait__body`.
- **Navigation du site** : « Nos séries | À propos | Clap ! Éditions » (séparateur « | »)
  dans tous les layouts ; accueil sans à propos ni équipe (une seule bande noire).
- **Lecteur ancré** à trois zones : `.cl-player__now`, `.cl-player__controls` (précédente,
  lecture sur disque d'accent, suivante), `.cl-player__clock` ; token `--dock-play`.
- Visuels fournis dans `assets/series/` (démo).
- **Notes de version** : page `/releases` (`releases.html`, hors design system) qui publie ce
  journal, une ancre par version (`/releases#v0.3.0`, `#v0.3` pour le dernier correctif) ;
  lien dans la barre du design system et sur la page des versions.

## 0.2.3

- Charte par défaut : séparateur **arches** redessiné d'après les maquettes — arches ovales,
  sommets et creux à niveaux variables, motif de quatre arches (SVG 670×150,
  `--divider-ratio` 4.47) ; arches 25 % plus fréquentes (~89px chacune) ; `--wave-h`
  110 → 80px, `--wave-h-mobile` 56 → 42px.
- Styleguides : la section « Layouts » est séparée en deux listes, **layouts principaux**
  (Catalogue, Fiche de collection, Minisite d'œuvre, Page projet) et **layouts secondaires**.
- **Site versionné** : chaque étiquette `vX.Y` est publiée à `/vX.Y` (`/v0.1`, `/v0.2`) ; la
  racine liste les versions ; les anciennes adresses sans numéro redirigent vers la
  dernière. `npm run build` / `npm run deploy` (`scripts/build-site.mjs`) ; `firebase deploy`
  direct refusé. Numéro de version dans la barre du design system.
- `npm run dev -- --dir dist` : aperçu du site versionné ; le serveur local comprend les
  motifs `:nom` / `:nom*` de `firebase.json`.

## 0.2.2

- **Lecteur vidéo et playlist vidéo sur YouTube** : `ClapVideo` pilote une vidéo YouTube par
  l'API IFrame (`youtube-nocookie.com`) avec les mêmes commandes qu'une vidéo auto-hébergée
  (lecture, temps, volume, vitesse, plein écran, fin de vidéo → suivante, mini-fenêtre,
  « un seul son à la fois »). Les deux sources se mélangent dans une même playlist ; repli
  sur le lecteur YouTube intégré si l'API ne charge pas. Nouvelle API : `.play()`, `.pause()`,
  `.paused`, `.source`, `.on()`, `ClapVideo.youtubeId()`, `.youtubeThumb()` ; événement
  `cl:mediaplay`.
- Layout `layouts/video-youtube.html` : les dix karaokés d'Affabulapolis (playlist YouTube).
- Boutons du lecteur vidéo agrandis : `--vplayer-big` (96px), `--vplayer-play` (52px), autres
  boutons à `--icon-btn` (44px).

## 0.2.1

- **Cartes de renvoi** `.cl-more` sorties de la fiche de collection : composant autonome
  (section `#cartes-de-renvoi` des styleguides, `design.md` § 3). Grille `auto-fill` (1 à n
  cartes, `--more-min` 300px), fond `--surface-raised` sur la page et blanc (`--tile-cap`) dans une
  bande inversée ou de collection. Rendu de la fiche de collection inchangé.
- Libellé des cartes en `--accent-ink-raised` (nouveau rôle du socle : l'encre d'accent des
  fonds clairs, conservée dans une zone inversée) : lisible aussi sur la bande claire d'iris
  (1,6:1 → 10,7:1).

## 0.2.0

Adaptations 2026-12 : site du studio et chartes abstraites. Voir `design.md` § 9 et § 11.

- **Charte par défaut refaite** d'après les maquettes : noir `#1A1A1B`, violet `#A08FF9`,
  Lexend partout, titres de section en capitales, séparateur en arches. Une page sans
  `data-theme` change donc d'aspect.
- Chartes renommées : `defaut` (alias `clap`), `dragee` (`conjugarium`), `lagon`
  (`surhumains`), `agrume` (`observatoire`), `iris` (`commentsaiton`). Les anciens noms et
  fichiers restent des alias ; le rendu des chartes historiques est inchangé (vérifié token
  par token contre `v1`).
- Variantes de la charte par défaut : `ocean`, `braise`, `menthe`, `bonbon` (maquette
  « produit »), `soleil`. Nouveau rôle `--collection` (et `--on-collection*`).
- `chartes.json` (projet / contenu du flux → charte), page `/chartes` pour l'éditer,
  `ClapCharte` pour la résoudre.
- Composants : `.cl-header--site`, `.cl-nav`, `.cl-burger--inline`, `.cl-tile--arch`,
  `.cl-team`, `.cl-section-collection`, `.cl-product`, `.cl-btn--listen`,
  `.cl-playlist--simple`, `.cl-readmore`, `.cl-testimonial`, `.cl-platforms`, `.cl-social`,
  `.cl-more`, `.cl-rule`, `.cl-footer--collection`, `.cl-player--dock`.
- `ClapAudio` : `subtitle` / `image` des pistes, reprise de position (`data-cl-resume`).
  `ClapReadMore`. Icônes de marques.
- Layouts `catalogue.html` et `collection.html`.
- Styleguides servis au nom de leur charte : `/defaut`, `/bonbon` (nouveau), `/dragee`, `/lagon`, `/agrume`, `/iris`
  (fichiers renommés) ; les anciennes adresses redirigent en 301. Chaque sous-partie a son
  ancre (`/lagon#page-protegee`). `npm run dev` : serveur local avec les URL propres.

- Charte `dragee` : Simply Olive (police de démonstration, non licenciée pour le web)
  retirée ; titres en Avenir Heavy comme lagon, agrume et iris. Fichier
  `assets/fonts/simply-olive.woff2` supprimé.

- Séparateurs : `--divider-repeat`, `--divider-repeat-mobile` et `--divider-repeat-card`
  remplacés par `--divider-ratio` (largeur d'un motif ÷ hauteur). La forme garde ses
  proportions partout ; sur mobile et dans les cartes, certaines chartes changent donc
  légèrement de densité (agrume et lagon sur mobile surtout).
- Styleguides : ancres lisibles sur chaque section (`#site-du-studio`, `#bande-inversee`…),
  en plus des ancres courtes.

- Barre de navigation du design system en composant unique (`styleguide/nav.js`) : sur
  les styleguides, les layouts et `/chartes` ; compacte sur mobile.

- Entête du site (`.cl-header--site`, menu `#menu-site`) sur tous les layouts, à la place de
  l'ancien entête (logo rond + tagline) et de la barre `.cl-topbar` de la playlist vidéo ;
  section « Entête » (`#entete`) dans les styleguides. Logo mobile ramené à la taille de la
  maquette (`--logo-h-mobile` 4rem).

### Pour un projet qui utilisait le thème par défaut

- Il passe en noir / violet. Pour garder l'ancien rendu navy / jaune, rester en `v0.1.0`.
- `themes/conjugarium.css` & co. fonctionnent toujours ; préférer les nouveaux noms.
- Une charte maison qui déclarait `--divider-repeat` doit passer à `--divider-ratio`.

## 0.1.0

Première version installable en paquet.

- Tokens, quatre thèmes, composants `.cl-*`, comportements `data-cl-*`, polices.
- Adaptations issues du minisite multi-collection (voir `design.md` § 11).

### Pour un projet qui avait copié les fichiers

- Le remplissage des curseurs du lecteur audio se lit dans `--cl-fill`.
- `--player-h` passe à 132px (116px sous 600px).
