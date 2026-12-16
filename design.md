# Clap ! Studio — Design System

Le design system du studio de création **Clap !** fournit des **composants** et des
**layouts** (pages complètes) pour produire les supports de consultation et de communication
des projets : minisites d'œuvres, pages de pack pédagogique, landing pages, lecteurs de
podcast, parcours sonores de musée, playlists vidéo… Un même univers vit sur plusieurs
supports (conte audio, album, vidéos karaoké, affiches mémo, quiz) : le système garantit
qu'ils se reconnaissent entre eux.

Il est pensé pour être utilisé **par des outils d'IA** autant que par des humains : ce
document est la référence que l'IA lit avant de produire une page, et à laquelle elle se
conforme. Voir aussi `CLAUDE.md`.

Le système est **thémable** : une **charte** (thème) redéfinit des couleurs, des polices et la
forme des séparateurs sans qu'aucun composant ne change. Les chartes portent des noms
abstraits : `defaut` (site du studio, et tout projet sans charte propre) et ses variantes
`ocean`, `braise`, `menthe`, `bonbon`, `soleil` ; `dragee`, `lagon`, `agrume`, `iris`, créées
pour Conjugarium, Surhumains, L'Observatoire des Mots et Comment sait-on ?. `chartes.json`
relie chaque projet ou contenu du flux à sa charte. Voir § 9.

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `design.md` | Ce document : principes, tokens, composants, comportements, layouts, règles d'usage |
| `CLAUDE.md` | Consignes pour l'IA qui produit un support à partir du système |
| `tokens.css` | Variables CSS — **source de vérité** des valeurs de design, thème Clap ! Studio par défaut |
| `themes/*.css` | Une charte par fichier (`dragee`, `lagon`, `agrume`, `iris`) — ne redéfinit que les rôles. Les anciens noms (`conjugarium.css`…) ne sont plus que des alias (`@import`) |
| `chartes.json` | Correspondance projet / contenu du flux → charte (§ 9) ; s'édite sur `chartes.html` |
| `components.css` | Composants préfixés `.cl-`, dépend de `tokens.css` |
| `components.js` | Comportements (audio, vidéo, mini-fenêtre, menu, modale, visionneuse, lightbox, QR, onglets…), zéro dépendance |
| `layouts/` | Pages complètes prêtes à dupliquer : `catalogue.html`, `serie.html`, `apropos.html`, `podcast.html`, `minisite.html`, `musee.html`, `video.html`, `video-youtube.html`, `projet.html`, `embed.html` |
| `package.json` · `styles.css` · `CHANGELOG.md` | Paquet `@clap-studio/design-system` : version, point d'entrée CSS, journal |
| `scripts/` | Vérification du paquet (`npm test`) — **hors** design system |
| `embed.js` | À charger sur le site hôte : ajuste la hauteur du lecteur intégré en iframe |
| `index.html` | Styleguide de la charte par défaut — sert `/defaut` |
| `bonbon.html` · `dragee.html` · `lagon.html` · `agrume.html` · `iris.html` | Styleguide de chaque charte (`/<charte>`), avec ses propres meta de partage |
| `styleguide/` · `chartes.html` · `releases.html` | Chrome des pages de styleguide, outil d'édition de `chartes.json`, notes de version (lit `CHANGELOG.md`) — **hors** design system |
| `assets/fonts/` | `avenir-heavy.woff2` |
| `assets/` | `clap-logo-studio.png` (logo du site, découpé dans les maquettes en attendant un SVG), `clap-logo.png`, pochettes `conjugarium-cover.jpg` / `surhumains-cover.jpg` / `commentsaiton-cover.jpg`, planches SVG de démo ; `series/` : visuels fournis par le graphisme pour le site du studio (tuiles, bandeau, diapo, carte « Prolonge l'aventure », texte incrusté) |

## Démarrage

```html
<html lang="fr" data-theme="dragee">   <!-- omettre data-theme pour la charte par défaut -->
<head>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Lexend:wght@300;400;500;600;700&family=Gaegu:wght@700&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="./tokens.css" />
  <link rel="stylesheet" href="./themes/dragee.css" />        <!-- 1. tokens, 2. charte -->
  <link rel="stylesheet" href="./components.css" />           <!-- 3. composants -->
</head>
<body>
  …
  <script src="./components.js"></script>                      <!-- en fin de body -->
</body>
```

Le thème s'active par `data-theme="…"` sur `<html>` ou sur n'importe quel conteneur, pour
n'habiller qu'une partie de la page. Charger plusieurs thèmes ne coûte rien : seul celui
que nomme `data-theme` s'applique.

**Le plus rapide est de partir d'un layout** (§ 6) : copier la page la plus proche du
besoin, remplacer le bloc de données JSON et les textes, ajuster les chemins `../`.

### Dans un projet avec bundler (Vite, React…)

Le système s'installe comme un paquet, **sans copier les fichiers**, à une version fixée par
une étiquette git :

```sh
npm install "git+ssh://git@github.com/ol-mainro/studio-design-system.git#v0.1.0"
```

```ts
// main.tsx — tout le système (tous les thèmes)
import '@clap-studio/design-system/styles.css';

// ou à la carte, dans cet ordre : tokens, thèmes, composants
import '@clap-studio/design-system/tokens.css';
import '@clap-studio/design-system/themes/dragee.css';
import '@clap-studio/design-system/components.css';
```

Les polices suivent : le bundler résout les chemins des `@font-face`, rien à copier dans
`public/`. `design.md` est livré avec le paquet
(`node_modules/@clap-studio/design-system/design.md`).

- `import '@clap-studio/design-system/components.js'` est facultatif. Il s'initialise au
  chargement et s'accroche au DOM présent à ce moment : dans une application qui rend ses
  vues ensuite (React), il sert surtout de référence de comportement.
- `components.css` commence par une remise à zéro (`margin`, `padding`) hors `@layer` :
  elle l'emporte sur les utilitaires Tailwind de même propriété.
- Ne jamais modifier les fichiers installés : un correctif se fait dans ce dépôt, puis une
  nouvelle version.

### Publier une version

1. Monter `version` dans `package.json` et ajouter l'entrée dans `CHANGELOG.md` (`## X.Y.Z —
   AAAA-MM-JJ` : elle devient l'ancre `#vX.Y.Z` de la page `/releases`).
2. `npm test` (cohérence du paquet).
3. Commit, puis étiquette annotée : `git tag -a vX.Y.Z` (paquet) et, pour publier le site,
   `git tag -a vX.Y` (une par version mineure ; le message de l'étiquette s'affiche sur la
   page des versions). Pour mettre à jour une version déjà publiée : `git tag -fa vX.Y`.
4. `git push --follow-tags` (et `git push -f origin vX.Y` pour une étiquette déplacée).
5. `npm run deploy` : construit le site versionné (`dist/`) et le publie.

### Site versionné

Chaque étiquette `vX.Y` est publiée telle quelle à son adresse :
<https://clap-design-system.web.app/v0.1>, <https://clap-design-system.web.app/v0.2>… La
racine <https://clap-design-system.web.app> liste les versions, la plus récente en tête. Les
anciennes adresses sans numéro (`/defaut`, `/lagon`, `/layouts/…`, `/embed.js`, `/tokens.css`…)
redirigent vers la dernière version : les liens partagés et les lecteurs intégrés chez des
tiers continuent de marcher. Dans la barre du design system, le numéro de version ramène à
la liste.

- `npm run build` : construit `dist/` (une copie `git archive` par étiquette, chemins
  absolus préfixés, routes de `firebase.json` de chaque version préfixées, page des versions,
  `dist/firebase.json`). Aperçu : `npm run dev -- --dir dist`.
- `npm run deploy` : build puis `firebase deploy` de `dist/`. **Ne pas lancer
  `firebase deploy` à la racine** : il publierait le dépôt sans versions (il est refusé).
- Le `firebase.json` de la racine décrit les routes **d'une** version (celle du dépôt) ; il
  sert à `npm run dev` et est repris, préfixé, par chaque version publiée.

### Le styleguide publié

Les adresses ci-dessous sont celles d'une version : préfixer par `/vX.Y`
(<https://clap-design-system.web.app/v0.2/defaut>) ; sans préfixe, la dernière version.

Un fichier HTML **par thème** — pas une page qui bascule par script. Les métadonnées de
partage (titre, description, Open Graph, Twitter Card) doivent être dans le HTML statique :
les robots qui génèrent les aperçus de lien ne l'exécutent pas.

| URL | Fichier | Thème |
|---|---|---|
| <https://clap-design-system.web.app/defaut> | `index.html` | `defaut` |
| <https://clap-design-system.web.app/bonbon> | `bonbon.html` | `bonbon` (maquette « produit ») |
| <https://clap-design-system.web.app/dragee> | `dragee.html` | `dragee` (Conjugarium) |
| <https://clap-design-system.web.app/lagon> | `lagon.html` | `lagon` (Surhumains) |
| <https://clap-design-system.web.app/agrume> | `agrume.html` | `agrume` (Observatoire des Mots) |
| <https://clap-design-system.web.app/iris> | `iris.html` | `iris` (Comment sait-on ?) |
| <https://clap-design-system.web.app/layouts/catalogue> | `layouts/catalogue.html` | défaut (`?theme=` pour comparer) |
| <https://clap-design-system.web.app/layouts/serie> | `layouts/serie.html` | défaut (`/layouts/collection` y redirige) |
| <https://clap-design-system.web.app/layouts/apropos> | `layouts/apropos.html` | défaut |
| <https://clap-design-system.web.app/chartes> | `chartes.html` | outil : correspondance projets → chartes |
| <https://clap-design-system.web.app/releases> | `releases.html` | notes de version, ancre `#vX.Y.Z` (ou `#vX.Y`) par version |
| <https://clap-design-system.web.app/layouts/podcast> | `layouts/podcast.html` | Surhumains (`?theme=` pour comparer) |
| <https://clap-design-system.web.app/layouts/minisite> | `layouts/minisite.html` | Surhumains |
| <https://clap-design-system.web.app/layouts/musee> | `layouts/musee.html` | Conjugarium |
| <https://clap-design-system.web.app/layouts/video> | `layouts/video.html` | Conjugarium |
| <https://clap-design-system.web.app/layouts/video-youtube> | `layouts/video-youtube.html` | braise (vidéos YouTube) |
| <https://clap-design-system.web.app/layouts/projet> | `layouts/projet.html` | Surhumains |
| <https://clap-design-system.web.app/layouts/embed> | `layouts/embed.html` | Surhumains |

Dans une version, `/vX.Y` redirige vers son styleguide par défaut (`/v0.2/defaut`) ; la racine du site liste les versions. Les anciennes adresses (`/clap`, `/conjugarium`,
`/surhumains`, `/observatoire`, `/commentsaiton`) redirigent en 301 vers leur charte. Chaque chemin est servi par un *rewrite* Firebase
vers son fichier ; la variante à barre oblique finale est redirigée en 301 vers la version
sans barre, sans quoi les chemins relatifs ne résoudraient plus.

Les six styleguides partagent le même corps : leur `<head>` diffère (thème, meta de
partage) et certaines notes sont adaptées au thème. Le chrome commun vit dans
`styleguide/styleguide.css` et `styleguide/styleguide.js`. **Une modification structurelle
du corps se répercute dans les six fichiers** — il n'y a pas de génération automatique.

**Barre de navigation (entête du design system).** Source unique : `styleguide/nav.js`
(+ `nav.css`, chargée par le script). Une ligne juste après `<body>` la pose sur les
styleguides (`./styleguide/nav.js`), les layouts (`../styleguide/nav.js`, sauf
`embed.html`, servi en iframe) et `/chartes`. Sur un styleguide (`<html data-page>`) : liens
vers les sections de la page, sélecteur de chartes vers `/<charte>`. Sur un layout : nom
du layout, liens vers les sections du styleguide de la charte affichée, sélecteur qui
rejoue le layout en `?theme=<charte>`. L'ancre est gardée au changement de charte. Pour
ajouter une section ou une charte au menu : la liste `SECTIONS` ou `CHARTES` de `nav.js`,
rien d'autre.

**Ancres.** Chaque section (`#site-du-studio`, `#bande-inversee`, `#separateurs-de-section`… ;
les ancres courtes historiques `#site`, `#invert`, `#wave` restent valables) et chaque sous-partie
(`h3.sg-h3` : `#galerie`, `#selecteur`, `#page-publique`, `#page-protegee`,
`#page-serie`, `#tuiles-de-serie`, `#cartes-de-renvoi`… ; les anciennes `#fiche-de-collection` et `#tuiles-en-arche` y mènent encore) a un `id` stable, tiré de son titre, écrit en dur dans le HTML :
`/lagon#page-protegee` ouvre directement la partie. **L'adresse suit la lecture** : en
défilant, l'ancre devient la section ou sous-partie sous la barre (sans entrée d'historique),
et le sélecteur de charte la garde : changer de charte rouvre la page au même endroit.
Un nouveau `h3.sg-h3` reçoit son `id` (titre en minuscules, sans accents, mots reliés par
des tirets) et son lien `a.sg-anchor`, dans les six fichiers.

**En local** : `npm run dev` (`scripts/serve.mjs`, sans dépendance) sert le dépôt sur
<http://127.0.0.1:5000> avec les redirections et réécritures de `firebase.json` (URL propres
`/defaut`, `/chartes`, `/layouts/serie`…) et sans cache.

Sans serveur, ouvrir `index.html` fonctionne aussi : en `file://`, le sélecteur de thème
pointe vers les fichiers voisins. Les layouts, eux, chargent leurs médias depuis le réseau.

---

## 1. Principes

**Deux registres, un seul système.** Le studio parle aux enfants et aux familles d'un côté,
aux enseignants de l'autre. Couleurs, espacements et composants ne changent pas entre les
deux ; seule la typo de titre bascule (`--font-heading` ↔ `--font-display`), et la page
protégée abandonne l'alternance de fonds pour une surface inversée pleine.

**L'accent est un signal, pas une décoration.** `--accent` marque ce qui est cliquable ou
en cours de lecture. Une zone visible ne contient qu'un seul bouton d'accent plein.
L'accent n'est jamais fond de texte long — exception : le pied de page, bloc court et
volontairement tranché. En **texte** sur fond clair, c'est
`--accent-ink` qui prend le relais (§ 2).

**Le système est clair ; le sombre est une rupture.** Le fond principal est blanc ou très
pâle. `--primary` est une couleur de **contenu** (titres, texte, boutons pleins), pas un
fond. La surface sombre n'apparaît que sur **une** bande par page, `.cl-section-invert`,
pour le moment fort : la playlist, le parcours. Deux bandes sombres et la rupture ne rompt
plus rien. Le site du studio s'y tient aussi : à l'accueil, diaporama et tuiles partagent
la même bande noire ; l'équipe vit sur la page à propos, sur la bande de couleur.

**La couleur de série n'est pas l'accent.** `--serie` colore une série : sa tuile à
l'accueil quand elle n'a pas de visuel, son bandeau sans visuel, la bande de l'équipe
(`.cl-section-serie`). L'accent reste réservé à
ce qui s'actionne (écoute, lecture, liens). Dans la charte par défaut les deux valent le
même violet ; les variantes ne changent que `--serie`.

**Une zone inversée ne duplique aucun composant.** `.cl-section-invert` (ou `.cl-invert`)
redéclare la rampe de texte, les bordures et les voiles pour tout son sous-arbre : les
composants à l'intérieur sont exactement les mêmes. Il n'existe aucune variante sombre.

**Les séparateurs sont la signature.** Chaque changement de couleur de fond passe par un
`.cl-wave`, y compris avant le pied de page. Jamais de bord droit entre deux sections. La
forme appartient au thème.

**Le HTML décrit, le script anime.** Les composants sont des classes `.cl-*` ; leurs
comportements s'accrochent à des attributs `data-cl-*`. Les contenus variables (pistes,
chapitres, vidéos) sont un bloc JSON dans la page. Aucune couleur, aucun texte d'interface
n'est fabriqué par le script.

**Ne pas compter à la place du lecteur.** Sauf demande explicite, ne pas afficher le nombre
d'éléments d'une liste (tuiles, menus, badges, titres de section : pas de « 11 pistes ») :
information jugée inutile. La position dans une série (« Piste 2 sur 7 ») reste permise.

**Typographie française.** Dans les titres, accroches et textes, une espace insécable
(`&nbsp;`) précède `?` `!` `:` `;` et `»`, et suit `«` : un signe ne passe jamais seul à la
ligne.

**Mobile = un seul point de rupture.** `@media (max-width: 600px)`. Les rangées passent en
colonne et se centrent, les détails secondaires (`.cl-row__desc`, `.cl-player__side`)
disparaissent plutôt que de se tasser. Seul complément admis : `min-width: 601px` pour
agrandir un texte au-dessus de ce même point.

**Le retour au survol est toujours le même.** Un `scale` léger (1.02 à 1.1 selon la taille)
plus un éclaircissement. Pas de changement de teinte, pas d'ombre animée.

---

## 2. Tokens

Toutes les valeurs sont dans `tokens.css`. **Ne jamais écrire une couleur, un rayon, une
taille ou un z-index en dur** dans un composant ou une page.

Les tokens sont en **trois couches** :

1. **Primitives** — `--clap-navy`, `--cjg-pink`, `--shm-mint`, `--obs-orange`… Les
   couleurs brutes d'une marque. Aucun composant ne les lit.
2. **Rôles nommés** — `--primary`, `--surface`, `--accent`, `--accent-ink`… C'est ce
   qu'un thème déclare, avec **trois triplets RGB** : `--_ink-rgb` (encre),
   `--_accent-rgb` (accent), `--_shadow-rgb` (ombres, souvent = encre).
3. **Dérivés** — rampe de texte, bordures, voiles, déclinaisons d'accent, ombres. Calculés
   dans `tokens.css` § 2 ter à partir des triplets, sur `:root` **et** sur tout
   `[data-theme]`. Un thème ne les redéclare jamais — exception : un thème dont le texte
   sur accent est **blanc** redéclare `--on-accent-muted` / `-faint` / `-track` en blanc
   translucide (Observatoire, Comment sait-on ?), la dérivation depuis l'encre étant
   illisible.

Le **socle** (`tokens.css` § 2, sur `:root` et tout `[data-theme]`) porte les valeurs
communes ; la **charte par défaut** (§ 2 bis) ne s'applique qu'à une page sans `data-theme`
et aux sous-arbres `data-theme="defaut"` (alias `"clap"`) ou d'une de ses variantes. Une
charte posée sur un sous-arbre (tuile, menu) repart donc du socle, jamais de la charte de la
page.

Rôles ajoutés pour le site du studio (valeur du socle entre parenthèses) : `--serie`
(`--accent`), `--on-serie` (`--on-accent`), `--on-serie-muted`,
`--on-serie-track`, `--tile-ink` texte des tuiles du menu de projet (`--on-serie` ;
blanc dans la charte par défaut), `--tile-cap` fond clair des cartes de renvoi sur une bande
de couleur,
`--title-transform` casse des titres de section (`none` ; capitales dans la charte par
défaut), `--accent-on-invert` accent en texte dans une zone inversée, `--on-primary-invert`,
`--accent-ink-raised` (accent en texte sur une carte blanche, même posée dans une zone
inversée : `.cl-more__card`).

Réglages qu'un thème peut surcharger : `--heading-scale` (1, appliqué aux
petits titres en police de titre), `--on-surface-alt` (texte sur la seconde bande claire, `--primary`).

### Couleur principale et surfaces

| Token | defaut | dragee (Conjugarium) | lagon (Surhumains) | agrume (Observatoire) | iris (Comment sait-on ?) | Usage |
|---|---|---|---|---|---|---|
| `--primary` | `#1A1A1B` | `#0E172A` | `#3333CB` | `#33236B` | `#1E0E36` | **Titres, texte, boutons pleins.** Pas un fond. |
| `--on-primary` | `#FFFFFF` | `#EFEEFA` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | Posé sur `--primary` |
| `--surface` | `#FFFFFF` | `#EFEEFA` | `#F9F9F9` | `#FAF8FC` | `#FAFAFA` | **Fond principal** |
| `--surface-raised` | `#F5F5F7` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | `#FFFFFF` | Cartes, playlist, pills, modales |
| `--surface-sunken` | `#EFEFF2` | `#FFFFFF` | `#EFEFF4` | `#F0ECF5` | `#F1F0FA` | Champs de saisie |
| `--surface-alt` | `#A08FF9` | `#C9C8FB` | `#9EEFDF` | `#F4B0CF` | `#C9C8FB` | Seconde bande claire (`.cl-section-light--alt`) |
| `--surface-invert` | `#1A1A1B` | `#0E172A` | `#2626A8` | `#271A54` | `#C9C8FB` | La bande de rupture, une par page |

### Accent

| Token | defaut | dragee | lagon | agrume | iris | Usage |
|---|---|---|---|---|---|---|
| `--accent` | `#A08FF9` | `#F4B0CF` | `#F98FA5` | `#EA571B` | `#511F91` | Aplats : boutons, badges, état actif, lecteur |
| `--accent-ink` | `#2309AA` | `#A62A60` | `#B0234A` | `#B53F0E` | `#511F91` | **Accent en texte, sur fond clair** |
| `--on-accent` | `#1A1A1B` | `#0E172A` | `#14144B` | `#FFFFFF` | `#FFFFFF` | Texte et icônes posés SUR l'accent |
| `--serie` | `#A08FF9` | = accent | = accent | = accent | = accent | Tuile sans visuel, bandeau sans visuel, bande de l'équipe |

Dérivés : `--accent-soft` (fond de rangée active, suit aussi l'accent du thème en zone inversée), `--accent-ring` (halo de focus),
`--accent-glow` (ombre portée), `--accent-faint` (bordure au survol), `--on-accent-muted` /
`--on-accent-faint` (texte secondaire sur l'accent), `--on-accent-track` (rail de curseur
posé sur l'accent).

> **Pourquoi `--accent-ink`.** Un accent de marque clair plafonne autour de 1,5:1 sur un
> fond clair, là où AA demande 4,5:1. L'accent est donc réservé aux **aplats**, où
> `--on-accent` porte la lisibilité ; dès qu'il devient **texte** sur fond clair, on passe à
> `--accent-ink`, assombri jusqu'à franchir AA. Dans une zone inversée, `--accent-ink`
> redevient `--accent`, lisible tel quel sur le sombre.

### Couleurs d'état

`--danger` `#D92D20` (erreurs de formulaire, action destructive au survol) · `--success`
`#067647` + `--success-bg` / `--success-border` (badge de confirmation). Dans une zone
inversée : `#F87171` et `#34D399`.

### Texte

Le texte s'atténue par opacité de l'encre. **Quatre paliers, pas davantage**, calés sur des
seuils de contraste mesurés.

| Token | Contraste | Usage |
|---|---|---|
| `--text-1` | ~16:1 | Titres, titres de piste, libellés forts (= `--primary`) |
| `--text-2` | ~10:1 | Corps de texte, descriptions |
| `--text-3` | **4,5:1** | Tags, légendes, description de piste — plancher AA |
| `--text-4` | **3:1** | Numéros de piste, icônes de champ — **information redondante uniquement** |

Ils basculent en bloc dans une zone inversée : un composant demande `--text-2`, il obtient
le bon quel que soit le fond.

### Bordures, voiles, médias

`--border-subtle` bordure de carte et de champ · `--border-hairline` filet entre rangées ·
`--border-strong` contour des boutons secondaires · `--overlay-hover` survol de rangée ·
`--chip-bg` / `--chip-border` fond des tags. Relatifs à la surface courante, ils basculent
dans une zone inversée.

Posés **sur une image ou une vidéo** : `--scrim` (voile de survol), `--scrim-strong` (fond de
modale, dégradé de contrôles vidéo), `--scrim-chip` (pastille sur image), `--on-media` /
`--on-media-soft` / `--on-media-track` (texte, pastille et rail clairs sur média).

### Typographie

| Token | defaut | dragee | lagon / agrume / iris | Usage |
|---|---|---|---|---|
| `--font-body` | Lexend | Lexend | Lexend | Corps, boutons, champs. **Jamais remplacée** : lisible pour les lecteurs débutants. |
| `--font-heading` | Lexend 600 | Avenir Heavy | Avenir Heavy | Titres des pages publiques (registre enfant) |
| `--font-display` | Lexend 600 | Avenir Heavy | Avenir Heavy | Titres pro, titres de carte, bannières |
| `--heading-weight` | 600 | 800 | 800 | Graisse des titres en `--font-display` |

Tailles : `--fs-2xs` .68 · `--fs-xs` .72 · `--fs-sm` .8 · `--fs-ui` .875 · `--fs-base` .95 ·
`--fs-md` 1 · `--fs-lg` 1.2 · `--fs-xl` 1.4 rem · `--fs-title-board` 2 (1.6 sous 600px) ·
`--fs-title-card` (grande carte, fluide). Titres fluides : `--fs-title-fun`,
`--fs-title-pro`, `--fs-title-section`, redéfinissables par un thème.

Interlignes : `--lh-tight` 1.25 (titres de carte) · `--lh-normal` 1.5 · `--lh-relaxed` 1.7
(descriptions, récits) · `--lh-loose` 1.8 (texte long).

### Espacement

Échelle en rem, multiples de 0.25 : `--sp-1` .25 → `--sp-16` 4rem (1, 2, 3, 4, 5, 6, 8, 10,
12, 14, 16). Padding de carte `--sp-6 --sp-8`, de rangée `--sp-4 --sp-5`, gap de hero
`--sp-10`, haut de section `--sp-12`.

### Rayons

`--r-xs` 4px (tags) · `--r-sm` 5px · `--r-md` 14px (champs) · `--r-lg` 16px (playlist) ·
`--r-xl` 20px (cartes, pochettes) · `--r-2xl` 24px (modales, vidéo) · `--r-pill` 50px
(boutons, badges, lecteur) · `--r-round` 50 % (boutons icône).

**Règle** : plus la surface est grande, plus le rayon est doux. Tout objet interactif et
compact est en pill.

### Ombres

`--shadow-card` cartes · `--shadow-modal` modales · `--shadow-cover` pochette ·
`--shadow-player` toast, lecteur posé sur un média · `--shadow-float` bouton posé sur un média ·
`--shadow-media` vidéo, image agrandie · `--shadow-accent` halo sous les surfaces d'accent ·
`--ring-focus` halo de focus.

### Tailles fixes, empilement, transitions

`--num-size` 32px (pastille numéro) · `--icon-btn` 44px (cible tactile minimale) ·
`--z-wave` 2 · `--z-player` 100 · `--z-modal` 500 · `--z-toast` 600 · `--t-fast` 0.15s ·
`--t-base` 0.2s.

### Layout

`--content-max` 820px (colonne principale) · `--wide-max` 1100px (grilles de chapitres,
pages vidéo) · `--prose-max` 620px (texte long) · `--card-max` 520px ·
`--player-h` = `--dock-h` (place réservée sous le lecteur ancré : spacer, toast) · `--vplayer-big` / `--vplayer-play` (boutons du lecteur vidéo : 96 / 52px, 72 / 48 sous 600px) · `--dock-h` 104 / 72px (lecteur ancré), `--dock-bar` 10 / 8px (sa barre de progression), `--dock-thumb` 64 / 48px (sa vignette) · `--logo-h` /
`--logo-h-mobile` (logo de l'entête) · `--tile-max` 20rem (tuile, portrait, carte en colonne
sous 600px) · `--tile-min` 14rem et `--tile-ratio` 7 / 11 (tuile de série : 4 par rangée
sur 1100px, portrait des visuels 291 × 458) · `--episode-thumb` 9.5rem, 3.5 sous 600px
(vignette d'épisode) · `--dock-play` 60/48px (lecture du lecteur ancré) · `--player-btn` 72/64px · `--player-track`
14px · `--player-thumb` 34px · `--wave-h` / `--wave-h-mobile` (80/42px, communs à toutes les
chartes).

---

## 3. Composants

Tous préfixés `.cl-`. Les styleguides montrent chacun en contexte ; les layouts (§ 6) les
montrent en situation réelle.

### Structure de page

`.cl-page` colonne pleine hauteur · `.cl-section` section sur le fond courant ·
`.cl-section--end` ajoute le padding bas quand une vague suit · `.cl-section-invert` la bande
de rupture (`.cl-section-dark` : alias déprécié) · `.cl-section-light` section de texte ·
`.cl-section-light--alt` seconde bande claire (`--surface-alt`) · `.cl-container` colonne
820px · `.cl-container--wide` colonne 1100px · `.cl-prose` colonne 620px centrée ·
`.cl-player-spacer.cl-player-spacer--dock` en fin de page dès qu'un lecteur ancré est monté.

### Entête, barre supérieure, pied de page

**`.cl-header.cl-header--site` est l'entête de toutes les pages** (layouts compris, sauf
`embed.html`) : voir « Site du studio » ci-dessous et la section « Entête » des styleguides
(`#entete`). Le menu associé porte l'id `#menu-site`. Historique, à ne plus employer :
`.cl-header` seul (logo rond + tagline, `.cl-tagline__accent`) et la barre d'application
`.cl-topbar`. `.cl-topbar` (> `.cl-topbar__inner` > `.cl-topbar__brand` + actions)
barre collante pour les pages d'application : retour, marque. `.cl-footer` bloc d'accent :
`.cl-footer__tagline`, `.cl-footer__link`, `.cl-footer__legal` ; `.cl-footer--site` pied de
page clair du site du studio (voir plus bas).

### Séparateurs — `.cl-wave`

La **forme** est unique : des **arches**, communes à toutes les chartes (`--divider-shape`,
appliquée en `mask-image`) ; les
**couleurs** se posent par instance :

```html
<!-- --wave-from = section qui précède, --wave-to = section qui suit -->
<div class="cl-wave" style="--wave-from: var(--surface); --wave-to: var(--surface-invert)"></div>
```

Seule forme livrée : `--shape-arches` (arches ovales à hauteurs et creux variables ; un
motif = quatre arches, SVG de 670 unités). Les anciennes formes (coulures, nuages, flammes,
gouttes) sont retirées depuis 0.4.0 ; **une charte ne redéclare ni `--divider-shape`, ni
`--divider-ratio`, ni `--wave-h`**. Le SVG est calé sur
son bord bas, sans couleur propre, avec une **marge vide au-dessus de son point le plus haut**
(~2 % de la hauteur : le masque déborde d'1px vers le haut, un sommet collé au bord serait
aplati). **La forme n'est jamais étirée** : la largeur d'*un*
motif vaut la hauteur réelle du séparateur × `--divider-ratio` (4.47). Un
séparateur plus bas (mobile `--wave-h-mobile`, tuile 34px, carte 44px) garde donc les mêmes
proportions, à plus petite échelle ; l'espacement ne dépend pas de la largeur d'écran.
`.cl-wave` ne se tasse pas dans une colonne flex (`flex-shrink: 0`). Le masque déborde d'1px pour éviter tout filet ;
`.cl-wave--overlap` fait en plus chevaucher la section précédente (bloc de hauteur
fractionnaire : à poser sous une bande dont la hauteur dépend du texte).
La même forme sert aussi de **masque** : le bandeau de série découpe le haut de son visuel
en arches (voir « Site du studio »), sans élément `.cl-wave`.

### Titres et texte

`.cl-title-fun` (`--font-heading`) page publique · `.cl-title-pro` (`--font-display`) page
protégée · `.cl-section-title` titre de section, avec `.cl-section-title__accent` ·
`.cl-text` paragraphe long · `.cl-desc` description · `.cl-meta` surtitre en accent,
majuscules espacées.

### Boutons

| Classe | Usage |
|---|---|
| `.cl-btn` | Action principale, accent plein, pill. **Une seule par zone visible.** |
| `.cl-btn--lg` | Variante bannière |
| `.cl-btn--primary` | Action sobre, en `--primary` plein |
| `.cl-btn--soft` | Action secondaire claire (retour, raccourci, partage) |
| `.cl-btn--block` | Pleine largeur, dans un formulaire |
| `.cl-btn--ghost` | Action destructive ; passe en `--danger` au survol |
| `.cl-icon-btn` | Rond 44px en accent — lecture / pause |
| `.cl-icon-btn--outline` | Rond 40px contour — téléchargement, texte |

Tout bouton `:disabled` passe à 30 % d'opacité.

### Badges, pastilles

`.cl-badge` en accent, majuscules — type d'œuvre · `.cl-badge--ghost` translucide —
qualificatif secondaire · `.cl-badge--success` confirmation · `.cl-chip` pastille courte
(groupe, durée), `.cl-chip--accent` en accent doux.

### Cartes et bannières

`.cl-card` sur `--surface-raised`. `.cl-card--accent` : bordure d'accent, **une seule par
page**. `.cl-card--auth` carte d'authentification centrée. `.cl-banner` (avec `.cl-card`) :
`.cl-banner__left` > `.cl-banner__icon` + `.cl-banner__title` / `.cl-banner__subtitle`, action
à droite ; passe en colonne sous 600px.

### Hero projet

`.cl-hero` = pochette 180px (`.cl-hero__cover`) + `.cl-hero__info` : `.cl-hero__badges`
(ligne de badges), titre, description, `.cl-hero__actions` (boutons), `.cl-hero__note`
(mention discrète sous les boutons : extraits, version de démo). Sous 600px : colonne
centrée. `.cl-hero__headline` : accroche sous le titre, en police de base.

`.cl-hero--stage` : variante **scène**, centrée — `.cl-hero__stage` (480px) contient
`.cl-hero__halo` (copie floutée du visuel, `alt=""`, `aria-hidden`) puis un grand
`.cl-hero__cover` carré. `.cl-backlink` > `a.cl-backlink__pill` (icône `arrow-left`) :
retour à la page du projet, au-dessus du hero.

### Citation

`.cl-quote` (sur un `<figure>`) : `.cl-quote__label` pastille, `.cl-quote__text`
(`<blockquote>`), `.cl-quote__source`. À poser dans une `.cl-section-light--alt`.

`.cl-quote--story` : variante **récit**, pour un texte de plusieurs paragraphes (synopsis en
questions, adresse au lecteur). `.cl-quote__mark` (icône `quote` en accent) remplace la
pastille ; le `<blockquote>` contient des `<p>` : le premier sert d'accroche, le dernier de
chute ; un filet d'accent clôt le bloc. Une seule par page. La bande qui la porte respire
davantage ; `--quote-mark` recolore guillemet et filet (le Conjugarium passe à
`--accent-ink` sur la pervenche).

### Formulaires, filtres, onglets

`.cl-form` > `.cl-field` (> `.cl-field__icon` + `.cl-input`) · `.cl-error` · `.cl-search` +
`.cl-search__input` · `.cl-select`. Focus : bordure `--accent` + `--ring-focus`.

`.cl-controls` barre qui wrappe : pastilles à gauche, action à droite. `.cl-pills` >
`.cl-pill` / `.cl-pill--active`. Avec `data-cl-tabs`, les pastilles deviennent des onglets
(§ 4).

### Playlist audio

`.cl-playlist` (`<ul>`, coins `--r-lg`, rangées collées) > `.cl-row` :
`.cl-row__num` (numéro, ou égaliseur en lecture) · `.cl-row__thumb` (vignette facultative) ·
`.cl-row__info` (> `.cl-row__titleline` = `.cl-row__title` + `.cl-row__tag`, puis
`.cl-row__desc` masquée sous 600px) · `.cl-row__actions`. `.cl-row--active` signale la
lecture sur **trois** canaux : fond `--accent-soft`, numéro et titre en `--accent-ink`.
Au-dessus de 600px, titres en `--fs-lg`.

### État vide — `.cl-empty`

Icône, `.cl-empty__title` (« Les épisodes arrivent bientôt »), `.cl-empty__text`. Dans une
`.cl-playlist` ou une section, pour tout contenu pas encore publié.

### Lecteur audio

Deux formes, sur un socle `.cl-player` commun :

- **Lecteur ancré** `.cl-player.cl-player--dock.cl-invert` : le lecteur de **toutes les
  pages**, collé en bas, pleine largeur (détail dans « Site du studio », § 3). Une page
  qui n'a pas d'image par piste pose une vignette fixe (`img.cl-player__thumb` avec `src`)
  et le nom de l'œuvre en `.cl-player__title` ; `.cl-player__subtitle[data-cl-now="title"]`
  reçoit la piste. Un `.cl-player__link` (« Texte », « Voir ») suit le titre, masqué sous
  600px. Pas de volume : celui de l'appareil fait foi.
- **Lecteur dans le flux** `.cl-player.cl-player--inline` : pilule d'accent posée dans la
  page (encart, lecteur intégrable `embed.html`). `.cl-player__inner` > `.cl-player__play`
  (rond `--player-btn`) · `.cl-player__meta` (> `.cl-player__titleline` = `.cl-player__title`
  + `.cl-eq` ; puis `.cl-player__progress` = temps / `.cl-range` / temps) ·
  `.cl-player__side` (`.cl-player__iconbtn` précédent / suivant). Sous 600px : rayon
  `--r-2xl`, précédent / suivant compacts.

Le **lecteur flottant** (pilule d'accent fixe au-dessus du contenu) est **supprimé** depuis
la 0.4.0 : un `.cl-player` sans variante est désormais une pilule dans le flux.

**Pensé pour des enfants** : grandes cibles, zone tactile plus haute que la piste. Le
remplissage suit `--cl-fill` (posé par `ClapAudio` ; sans lui, le poser à la main). Le
lecteur vidéo garde ses curseurs fins.

### États de lecture

`components.js` pose `data-playing="true|false"` sur tout ce qui dépend de la lecture.
- Un bouton contient **les deux icônes** (`.cl-ico--play` et `.cl-ico--pause`) et/ou les deux
  libellés (`.cl-when-paused` et `.cl-when-playing`) : le CSS montre le bon.
- `.cl-eq` (égaliseur à 4 barres) s'anime sous un ancêtre `data-playing="true"` — remplace
  l'ancien `♫` + `.cl-pulse` (supprimé). Animation coupée si `prefers-reduced-motion`.
- Un bouton à bascule (muet) contient `.cl-when-unpressed` et `.cl-when-pressed`, et suit
  `aria-pressed`.

### Chapitres (parcours, exposition)

`.cl-chapters` grille (`minmax(240px, 1fr)`) > `.cl-chapter` : `.cl-chapter__thumb` (16:10,
avec `.cl-chapter__num`), `.cl-chapter__play` (rond, en haut à droite), `.cl-chapter__body`
(> `.cl-chapter__title` + `.cl-chapter__desc` sur 2 lignes). `.cl-chapter--active` : bordure
et halo d'accent.

### Modale

`.cl-modal` (plein écran, fond `--scrim-strong`) > `.cl-modal__backdrop` +
`.cl-modal__dialog` (`--accent` : bordure d'accent ; `--wide` : 1040px, hauteur fixe) >
`.cl-modal__header` (`.cl-modal__heading`, `.cl-modal__close`) · `.cl-modal__body`
(`.cl-modal__title`) · `.cl-modal__footer` (`.cl-modal__nav`). Ouverte : `.cl-modal--open`.

### Visionneuse de chapitre

Dans une `.cl-modal__dialog--wide.cl-viewer` : `.cl-viewer__split` = `.cl-viewer__stage`
(média `.cl-viewer__media`, image ou vidéo muette en boucle, flèches `.cl-media-nav--prev`
/ `--next`) + `.cl-viewer__story` (`.cl-viewer__head` > `.cl-viewer__title` +
`.cl-viewer__subtitle`, puis `.cl-viewer__text`). Pied : `.cl-stepper` (points,
`.cl-stepper__dot--active`), bouton d'écoute, `.cl-viewer__hint`. Sous 600px : empilé.

### Vidéo

- `.cl-vgallery` > `.cl-vcard` : `.cl-vcard__body` (> `.cl-vcard__thumb` 16:9 avec
  `__overlay` / `__play` / `__duration`, puis `.cl-vcard__info` = `__eyebrow`, `__title`,
  `__sub`) + `.cl-vcard__cta`. `__play` est vide (`aria-hidden`), le triangle est
  dessiné en CSS. Sous 600px : vignette pleine largeur, texte et CTA dessous.
- `.cl-video` > `.cl-video__frame` (16:9) : lecteur simple (`<video controls>` ou iframe).
- `.cl-vplayer` (avec `.cl-video`) : contrôles intégrés — `.cl-vplayer__big` (lecture
  centrale), `.cl-vplayer__bar` (dégradé, `.cl-vplayer__btn`, `.cl-vplayer__time`,
  `.cl-range--media`), `.cl-vplayer__spinner`, `.cl-vplayer__error`. États :
  `--idle` (barre masquée), `--buffering`, `--error`, `--youtube` (source YouTube),
  `--embed` (repli : lecteur YouTube intégré, ses propres commandes).
  **Deux sources, mêmes commandes** : vidéo auto-hébergée (fichier) ou vidéo YouTube (lien
  `youtube.com` / `youtu.be`), pilotée par l'API IFrame de YouTube (domaine
  `youtube-nocookie.com`, chargée à la première vidéo YouTube). Lecture, temps, volume,
  vitesse, plein écran, fin de vidéo, mini-fenêtre et « un seul son à la fois » marchent à
  l'identique ; une même playlist peut mélanger les deux. Avant la première image, la
  vignette `.cl-vplayer__poster` couvre le lecteur YouTube. **Grandes cibles** : bouton
  central `--vplayer-big` (96px, 72 sous 600px), lecture / pause de la barre sur l'accent
  `--vplayer-play` (52px, 48), autres boutons `--icon-btn` (44px).
- `.cl-vdock[data-cl-vmini]` > `.cl-vmini.cl-invert` > lecteur + `.cl-vmini__bar`
  (`.cl-vmini__title` = `span` + `small`, `.cl-vmini__close[data-cl-vmini-close]`) :
  **mini-fenêtre** qui suit le défilement en bas à droite (au-dessus du lecteur audio),
  sans volume ni vitesse.
- `.cl-vswitcher` > `.cl-vchip` (`__num`, `__info`, `__title`, `__status`) /
  `.cl-vchip--active`.
- `.cl-track-nav` (> `.cl-track-nav__btn`, `--center`, `.cl-track-nav__label`) :
  précédente · liste · suivante.

### Fiche mémo, QR code, fil d'Ariane, toast

- `.cl-memo` (avec `.cl-card`) : `.cl-memo__head` (> `__icon` + `__title`), `__intro`,
  `__grid` de `__box` (`--accent`) contenant `__label`, `__list` (repères en chasse fixe),
  `__example`, `__tip`.
- `.cl-qr` (avec `.cl-card`) : `.cl-qr__code` (fond blanc imposé : un QR se scanne sur
  blanc) + `.cl-qr__info` (`__url`, `__actions`).
- `.cl-breadcrumb` (liens, `[aria-current]`) · `.cl-pagehead` (> `__row`, `__sub`) en-tête de
  page média.
- `.cl-toast` notification éphémère (`--show`), au-dessus du lecteur ancré.

### Planches de BD & illustrations

- **Grille** : `.cl-board-gallery` > `.cl-board-card` (vignette 3:4 `__thumb`, `__overlay`
  + `__zoom` au survol, `__badge`, `__body` = `__eyebrow` / `__title` / `__desc`).
- **Liste** : `.cl-board-list` > `.cl-board-row` (`__num`, `__thumb`, `__info`, `__tag`,
  `__cta`).
- Titres de carte et de visionneuse en `--fs-title-board`, sur plusieurs lignes. Une
  carte peut être un `<button type="button">`.
- `.cl-board-gallery--mixed` : pages simples (A4) et doubles (`.cl-board-card--wide`) en
  rangée justifiée de même hauteur ; empilées sous 600px.
- **Lightbox** `.cl-lightbox` : ouverte au clic sur une carte ou une rangée, navigation
  groupée, Échap / ← / →, focus piégé puis rendu au déclencheur (§ 4).

### Catalogue : tuiles et menu

- `.cl-tile-grid` > `a.cl-tile[data-theme]` : `.cl-tile__art` (`.cl-tile__img`,
  `.cl-tile__live` « En écoute » + `.cl-eq`), `.cl-wave.cl-tile__wave`, `.cl-tile__body`
  (`__meta`, `__title`, `__topic`, `__arrow`). **Chaque tuile porte le thème de sa
  série** : charger tous les thèmes concernés. `.cl-tile--current` + `aria-current`.
- `button.cl-burger[data-cl-menu-toggle="#menu"]` (fixe, en haut à droite ; icônes et
  libellés `.cl-when-closed` / `.cl-when-open` ; libellé masqué sous 600px).
- `.cl-menu.cl-invert[data-theme="clap"]` (`role="dialog"`, `aria-modal`, `inert` au
  départ) > `.cl-menu__inner` > `__head` (`__brand` + `small`), `.cl-tile-grid`, `__foot`
  (bouton Accueil, `__ext`). Plein écran aux couleurs Clap ! Studio, titres en police de
  base, tuiles en ligne sous 600px.

### Contenus d'un projet

- `ol.cl-pcard-list` > `li` > `a.cl-pcard` : `.cl-wave.cl-pcard__wave` puis
  `.cl-pcard__body` (`__meta` avec `__num`, `__title`, `__hook`, `__cta` — « Écouter »,
  « Regarder », « Feuilleter »). Une carte sur deux sur `--surface-alt`.
  `.cl-pcard--soon` (sur un `div`) + `__soon` : pas encore disponible. Le `__cta` est une
  partie de la carte-lien, pas un second bouton d'accent.
- Variante compacte pour les listes longues : `.cl-pcard-list--compact` > `a.cl-ccard`
  (`__thumb`, `__body` = `__kind` / `__title` / `__hook` sur 2 lignes, `__go`) ;
  `.cl-ccard--soon` + `__soon`.

### Cartes de renvoi — `.cl-more`

Renvoyer vers d'autres supports d'une œuvre (karaokés, extras à imprimer, application,
livre), une page projet ou un site externe. Composant autonome : page série,
page projet, fin de page de podcast ou de vidéo, bande inversée…

```html
<ul class="cl-more">
  <li><a class="cl-more__card" href="…"><img class="cl-more__img" src="…" alt="" />
    <span class="cl-more__label">Les extras à imprimer</span></a></li>
  <li><a class="cl-more__card cl-more__card--outline" href="https://clapeditions.fr">
    <span class="cl-more__label">Découvre tous les supports de la série</span>
    <svg class="cl-ico cl-more__arrow" aria-hidden="true"><use href="#cl-i-arrow-right"/></svg></a></li>
</ul>
```

- `a.cl-more__card` : visuel `.cl-more__img` (carré, `contain` : pochette, planche,
  illustration ; facultatif) + libellé `.cl-more__label`. Libellé court et explicite : c'est
  le nom accessible du lien.
- `.cl-more__card--outline` : contour et flèche `.cl-more__arrow`, sans visuel. Une seule,
  en dernier : le renvoi le plus large (souvent clapeditions.fr, `target="_blank"`).
- Grille `repeat(auto-fill, minmax(--more-min, 1fr))` : 1 à n cartes, 3 par rangée dans
  `.cl-container--wide`, 2 dans `.cl-container` (`--more-min` 300px, réglable par instance),
  une colonne sous 600px ; une carte seule garde sa largeur.
- Fond : `--surface-raised` sur la page ; `--tile-cap` (blanc) dans `.cl-invert`,
  `.cl-section-invert` et `.cl-section-serie`. Texte en `--accent-ink` (`--surface-invert` sur carte blanche en zone inversée). Une carte peut
  vivre seule hors de `ul.cl-more`.
- `.cl-more__card--image` : le visuel fourni **est** la carte (texte et flèche incrustés) ;
  son `alt` reprend ce texte et sert de nom au lien. Elle prend toute la rangée. Sous 600px
  un visuel large devient illisible : prévoir un visuel mobile (`<picture>`).
- Ce ne sont pas des boutons d'accent : elles cohabitent avec le `.cl-btn` de la zone.

### Site du studio — accueil, pages série, à propos

D'après les maquettes 2026-12 et 2026-12b. Voir `layouts/catalogue.html`, `layouts/serie.html`
et `layouts/apropos.html`. **Visuels à texte incrusté** (tuile, bandeau, diapo, carte
« Prolonge l'aventure ») : le graphisme les livre finis ; leur `alt` reprend **tout** leur
texte (c'est le nom accessible du lien ou du titre). Le texte ne se corrige que dans le
fichier graphique.

- **Entête** `.cl-header--site` : `a.cl-logo` (> `img`), `nav.cl-nav` > `ul.cl-nav__list` >
  `a.cl-nav__link` (`aria-current="page"`), séparés par « | » (décoratif, hors lecture
  vocale). Liens : Nos séries, À propos, Clap ! Éditions (externe, `target="_blank"` +
  « (nouvel onglet) » en `.cl-sr-only`). Sous 600px la navigation disparaît au profit de
  `button.cl-burger.cl-burger--inline` (icône seule, dans l'entête), qui ouvre une
  `.cl-menu` contenant `nav.cl-menu__nav`.
- **Diaporama** `section.cl-carousel[data-cl-carousel]` (`aria-roledescription`, `aria-label`)
  > `ul.cl-carousel__track` > `li.cl-carousel__slide` : `img.cl-carousel__img` (visuel fourni,
  texte dans le tiers gauche) + `button.cl-btn.cl-btn--primary.cl-btn--play.cl-carousel__action`
  (« Lecture », `data-cl-play` = piste du flux ; position `--slide-action-x` / `-y`, 28 % /
  83 % par défaut). Flèches `button.cl-carousel__nav--prev|--next` (`data-cl-carousel-prev|next`),
  cachées aux bouts et s'il n'y a qu'une diapo. En tête de la bande noire de l'accueil, bord
  à bord. Pas de défilement automatique. Sous 600px : visuel mobile en hauteur
  (`<picture>` + `<source media="(max-width: 600px)">`), bouton posé dessus entre accroche et
  illustration (`--slide-action-x-mobile` / `-y-mobile`, 50 % / 45 % par défaut).
- **Tuile de série** `a.cl-tile.cl-tile--serie[data-theme]` dans `.cl-tile-grid--catalog`
  (`auto-fill` de `--tile-min` : 4 par rangée sur 1100px ; 1 sous 600px). Rectangle portrait
  (`--tile-ratio`) à la couleur de la série. Avec visuel : `img.cl-tile__img` couvre la tuile,
  `alt` = nom, matière et accroche. Sans visuel : `.cl-tile__body` centré (`.cl-tile__title`,
  `.cl-tile__meta`, `.cl-tile__topic`) à l'encre `--on-serie`, sur la couleur que donne
  `data-theme` (`chartes.json`). Titre de section de l'accueil aligné à gauche.
- **Bandeau de série** (optionnel) `header.cl-serie-banner` > `h1.cl-serie-banner__heading`
  > `img.cl-serie-banner__img` (visuel pleine largeur, `alt` = logo et accroche). Le haut du
  titre est masqué à la forme de séparateur (`--divider-shape`, hauteur
  `--wave-h`) : le visuel apparaît dans les arches, la page autour, sans vague ni couleur à
  accorder. Le bas touche la bande noire sans vague : le visuel fait la limite
  (exception à la règle des vagues). Sous 600px, un visuel mobile composé en hauteur
  (logo, accroche, personnage) via `<picture><source media="(max-width: 600px)">`. Sans visuel : vague vers `--serie`, puis
  `.cl-serie-banner__text` > `h1.cl-serie-banner__title` + `p.cl-serie-banner__tagline`.
- **Page série** : sous le bandeau, `.cl-section-invert` > `.cl-serie` (colonne
  `--wide-max`, blocs empilés) :
  - `.cl-serie-intro` : `button.cl-btn.cl-btn--play[data-cl-play-all]` (pastille d'accent
    « Lecture », seul bouton d'accent plein de la zone, libellés `.cl-when-paused` /
    `.cl-when-playing`) + `.cl-serie-intro__text` (présentation, `p.cl-serie-intro__meta`
    « 4 épisodes | 34 min ») ; filet dessous. Présentation dans un `.cl-readmore`
    (`data-label-closed="Lire la suite"`) : sous 600px, Lecture centré, texte replié sur
    deux lignes, « Lire la suite » au bout de la seconde ;
  - `ul.cl-playlist.cl-playlist--episodes` > `li.cl-row[data-cl-track]` :
    `span.cl-row__media` (`img.cl-row__thumb` + `.cl-row__overlay` : icône lecture et `.cl-eq`),
    `.cl-row__info` (`.cl-row__title` « Ep. 1 | … », `p.cl-row__desc` sur trois lignes, deux
    sous 600px). Survol et focus : rangée relevée, ▶ sur la vignette. En cours : titre
    d'accent, égaliseur sur la vignette (animé pendant la lecture). Traits d'union
    insécables (`&#8209;`) dans « -ER », « -DRE »… ;
  - `.cl-platforms` pleine largeur (pastilles `.cl-social--lg` ramenées à `--icon-btn`
    sous 600px : les cinq tiennent sur une ligne) ;
  - « Prolonge l'aventure… » : `h2.cl-section-title.cl-section-title--sm` + `.cl-more` avec
    une `.cl-more__card--image` (visuel mobile en hauteur sous 600px, pleine largeur).
- **Titre discret** `.cl-section-title--sm` : police de texte, `--fs-xl`, capitales de la
  charte. Pour les titres de bloc d'une page dense (page série, à propos).
- **Bouton de lecture** `.cl-btn--play` : pastille en capitales, icône lecture / pause.
  Accent par défaut ; `+ .cl-btn--primary` sur un visuel (pastille blanche en zone inversée).
- **Équipe** (page à propos) `ul.cl-team` > `li.cl-portrait` : `.cl-portrait__img` (noir et
  blanc, portrait 5 / 6, cadre `--portrait-frame`, inclinaison alternée),
  `.cl-portrait__body` > `.cl-portrait__name` + `.cl-portrait__bio`. Sur `.cl-section-serie`,
  cadre et nom passent à l'encre de la bande (maquette : cadre noir sur violet).
- **Bande de série** `.cl-section-serie` : fond `--serie`, texte `--on-serie`. Bande de
  l'équipe, bandeau sans visuel. `hr.cl-rule` : filet dans une même bande.
- **Pied de page** `.cl-footer.cl-footer--site`, après une vague vers `--surface` : fond
  clair, `ul.cl-social` puis `a.cl-footer__link` (e-mail) en ligne, à gauche ; centré et
  e-mail au-dessus sous 600px. `.cl-footer__legal` sur sa propre ligne.
- **Plateformes** `.cl-platforms` (encadré, `.cl-platforms__title`) > `ul.cl-social`
  (`.cl-social--lg`) > `a.cl-social__link[aria-label]` : pastilles rondes `--primary`,
  icônes de marques du sprite. `.cl-social` sert aussi au pied de page.
- **Lecteur ancré** `.cl-player.cl-player--dock.cl-invert` (maquette STQ) : barre noire
  pleine largeur collée en bas (`--dock-h`). Progression : barre épaisse `--dock-bar` posée
  sur le bord haut, partie lue à l'accent éclairci, rail à l'accent assombri, sans curseur
  visible (il apparaît au focus clavier) ; zone tactile de 32px qui déborde au-dessus. Trois
  zones : `.cl-player__now` (`img.cl-player__thumb[data-cl-now="image"]` `--dock-thumb`,
  titre de la série `[data-cl-now="subtitle"]` en gras, épisode
  `.cl-player__subtitle[data-cl-now="title"]`, tous deux en blanc ; pas d'égaliseur, la
  rangée active de la liste le porte), `.cl-player__controls` au centre (précédente
  `#cl-i-prev-solid`, `.cl-player__play` sur disque d'accent `--dock-play` avec
  `#cl-i-play` / `#cl-i-pause-wide`, suivante `#cl-i-next-solid`), `p.cl-player__clock[data-cl-time-pad]`
  à droite (`[data-cl-time="current"]/[data-cl-time="total"]`, minutes sur deux chiffres :
  « 03:35/04:00 »). Sous 600px : piste et lecture seulement. `.cl-player-spacer--dock` en
  fin de page. Avec `data-cl-resume` : reprise (§ 4).
- **Fiche produit** (toujours disponible, plus employée par les layouts) :
  `article.cl-product` > deux `.cl-product__col` (pochette, `.cl-btn--listen`,
  `.cl-playlist--simple` ; titre, `.cl-product__story` avec `.cl-readmore` et
  `.cl-testimonial`, `.cl-platforms`), fondues sous 600px.

### Lecteur intégrable

`.cl-embed.cl-invert` : `__head` (`__cover`, `__info`, `__title`), `.cl-player--inline`,
`__list` (playlist défilante), `__brand`. `.cl-embed--single` : lecteur seul. Corps de page
`.cl-embed-body` (fond transparent). Voir `layouts/embed.html`.

---

## 4. Comportements — `components.js`

Un seul script, zéro dépendance (sauf QRious pour `ClapQR`). Chaque module est exposé sur
`window` (`ClapAudio`…) et sous `window.Clap`. Les modules sans données s'initialisent seuls
au `DOMContentLoaded` ; un script de page qui lit leur état doit donc le lire **à l'usage**,
pas au chargement.

| Module | Déclencheurs | API |
|---|---|---|
| Icônes | `<svg class="cl-ico"><use href="#cl-i-play"/></svg>` | sprite injecté ; `Clap.icons.names` |
| `ClapAudio` | `<script type="application/json" data-cl-tracks>`, `[data-cl-track="i"]`, `[data-cl-play="i"]`, `[data-cl-play-all]`, `[data-cl-action="toggle\|prev\|next\|mute"]`, `[data-cl-seek]`, `[data-cl-volume]`, `[data-cl-time="current\|total"]` (minutes sur deux chiffres sous `[data-cl-time-pad]`), `[data-cl-now="title"]` | `init({tracks})`, `play(i)`, `pause()`, `toggle(i)`, `next()`, `prev()`, `index`, `tracks`, `isPlaying()` ; événements `cl:trackchange`, `cl:play`, `cl:pause` |
| `ClapViewer` | `.cl-modal[data-cl-viewer]`, `[data-cl-viewer-open="i"]` (vide = piste courante), `[data-cl-viewer-img\|video\|title\|subtitle\|text\|badge\|prev\|next\|dots\|play]`, `data-cl-viewer-autoplay` | `open(i)` ; suit `ClapAudio` ; ← / →, balayage ≥ 50px |
| `ClapModal` | `.cl-modal`, `[data-cl-modal-open="#id"]`, `[data-cl-modal-close]` | `open(el)`, `close(el)` ; Échap, focus piégé et rendu ; `cl:modalopen` / `cl:modalclose` |
| `ClapTabs` | `[data-cl-tabs]` > `[data-cl-tab="#panneau"]` | `select(btn)` ; masque les autres panneaux (`hidden`) |
| `ClapFullscreen` | `[data-cl-fullscreen]` (`data-label-on/off` facultatifs) | `toggle()` ; `body.cl-kiosk` pendant le plein écran |
| `ClapVideo` | `[data-cl-vplayer]` (avec ou sans `<video>`), `[data-cl-v="play\|mute\|rate\|fullscreen"]`, `[data-cl-v-seek]`, `[data-cl-v-volume]`, `[data-cl-v-time]` | `ClapVideo.get(el)` → `.load({src \| youtube, poster, title, autoplay})`, `.play()`, `.pause()`, `.toggle()`, `.paused`, `.source` (`native` \| `youtube`), `.on(événement, fn)` ; `ClapVideo.youtubeId(url)`, `.youtubeThumb(id)` ; Espace/K, F, M, ← / → ±5 s ; `cl:videoended` ; `cl:mediaplay` (une vidéo YouTube démarre) |
| `ClapMenu` | `[data-cl-menu-toggle="#id"]` + `.cl-menu` | `open(bouton)`, `close()` ; Échap, focus piégé et rendu ; `cl:menuopen` / `cl:menuclose` |
| `ClapVideoMini` | `[data-cl-vmini]` autour d'un `ClapVideo`, `[data-cl-vmini-close]` | automatique : flotte quand le lecteur sort de l'écran pendant la lecture |
| `ClapQR` | — (charger QRious : `cdnjs…/qrious/4.0.2/qrious.min.js`) | `render(el, url)`, `downloadCard({url, title, subtitle, brand})`, `downloadRaw(url)`, `print(o)`, `share(o)`, `copy(url)` — couleurs lues dans les tokens |
| `ClapToast` | `.cl-toast` (créé au besoin) | `show(message, ms)` |
| `ClapReadMore` | `[data-cl-readmore]` > `.cl-readmore__toggle` (`data-label-open/closed` facultatifs) | `toggle(el, open?)` |
| `ClapCarousel` | `[data-cl-carousel]` > `.cl-carousel__track` > `.cl-carousel__slide`, `[data-cl-carousel-prev\|next]` | `create(el)` ; `el.clCarousel.go(i)`, `.index` ; ← / → dans le diaporama ; diapos hors champ inertes ; pas de lecture automatique |
| `ClapCharte` | `chartes.json` | `load(url)` → promesse de la correspondance ; `resolve(contenu \| projet \| slug, map)` → nom de charte ; `apply(el, nom)` pose `data-theme` (le retire pour `defaut` sur `<html>`) |
| `ClapLightbox` | `.cl-board-gallery`, `.cl-board-list`, `[data-cl-gallery]`, `[data-cl-lightbox]`, `data-src` / `data-title` / `data-caption` / `data-credit` | `open(el \| {src, title…})`, `close()`, `next()`, `prev()` |

**`ClapAudio`, compléments.** Une piste peut porter `subtitle` et `image`, affichés par
`[data-cl-now="subtitle"]` et `img[data-cl-now="image"]`. **Reprise de position** : avec
`data-cl-resume` sur un élément de la page (ou `init({ resume: true })`), la piste en cours,
son titre, sa vignette et sa position sont mémorisés (`localStorage`, clé `cl-audio-resume`)
dès qu'une lecture a eu lieu ; la page suivante qui porte aussi `data-cl-resume` les
recharge, **en pause** : un clic relance (pas de lecture continue d'une page à l'autre, ce
qui demanderait une application monopage). Une piste reprise qui n'est pas dans la liste de
la page s'y ajoute hors playlist : « suivante » et « tout écouter » ouvrent alors la première
piste de la page. La fin de la dernière piste efface la reprise.

Utilitaires : `Clap.util.formatTime(s, pad)`, `Clap.util.richText(texte)` (paragraphes,
`**gras**`, `*italique*`, échappé), `Clap.util.readJSON(sélecteur)`.

**Un seul son à la fois** : quand un `<audio>` ou une `<video>` audible démarre, les autres
se mettent en pause (et la mini-fenêtre vidéo se ferme). Les médias muets ne comptent pas ;
`data-cl-concurrent` exclut un média ; les iframes (YouTube) ne sont pas pilotées. La
mini-fenêtre ne suit que le défilement de la page courante : suivre d'une page à l'autre
demande une application monopage.

Clavier global : **Espace** lecture / pause audio (hors champ, bouton et lecteur vidéo).

---

## 5. Gabarits de page

### Page publique

```html
<div class="cl-page">
  <header class="cl-header cl-header--site">…</header>   <!-- + .cl-menu#menu-site -->
  <div class="cl-wave" style="--wave-from: var(--surface); --wave-to: var(--surface-invert)"></div>
  <main class="cl-section-invert">
    <div class="cl-container">
      <div class="cl-hero">…</div>
      <ul class="cl-playlist">…</ul>
    </div>
  </main>
  <div class="cl-wave" style="--wave-from: var(--surface-invert); --wave-to: var(--surface)"></div>
  <section class="cl-section-light"><div class="cl-prose">…</div></section>
  <div class="cl-wave" style="--wave-from: var(--surface); --wave-to: var(--accent)"></div>
  <footer class="cl-footer">…</footer>
  <div class="cl-player-spacer cl-player-spacer--dock"></div>
</div>
<div class="cl-player cl-player--dock cl-invert">…</div>
```

### Page protégée (pack, ressources)

Surface inversée pleine, sans entête ni pied de page, sans lien sortant. Titres en
`.cl-title-pro`. Ordre canonique : hero → carte accentuée (téléchargement global) → cartes
de ressources → contrôles → playlist. La porte d'accès affiche `.cl-card--auth` seule.

```html
<div class="cl-page cl-section-invert">
  <div class="cl-container">
    <div class="cl-hero">…</div>
    <div class="cl-card cl-card--accent cl-banner">…</div>
    <div class="cl-card">…</div>
    <div class="cl-controls">…</div>
    <ul class="cl-playlist">…</ul>
  </div>
  <div class="cl-player-spacer"></div>
</div>
```

---

## 6. Layouts

Dix pages complètes dans `layouts/`, chacune issue d'un prototype ou d'une maquette réels et
réécrite avec les seuls composants du système. Elles chargent `../tokens.css`, les quatre
chartes de `themes/`, `../components.css` et `../components.js` ; `?theme=<charte>` (nom
abstrait ou ancien alias ; `defaut` retire l'attribut) les rejoue dans une autre charte. Les médias sont des URLs distantes (Firebase Storage).

**Pour créer un support : copier le layout le plus proche, remplacer le bloc JSON, les
textes et les meta de partage, puis retirer ce qui ne sert pas.**

Les styleguides les présentent en deux listes : les **layouts principaux** (Catalogue, Page
série, À propos, Minisite d'œuvre, Page projet, dans cet ordre) puis les **layouts
secondaires** (tous les autres).

### `catalogue.html` — accueil du site du studio (charte par défaut)

D'après la maquette « STQ Accueil » (2026-12b). Entête du site (logo, Nos séries | À propos |
Clap ! Éditions, burger sous 600px) → vague → bande noire `#series` : diaporama
`.cl-carousel` bord à bord (une diapo par série à la une, bouton Lecture `data-cl-play`),
puis « Nos séries pour apprendre en famille » (`.cl-tile-grid--catalog`, une tuile de série
par série, avec ou sans visuel, chacune dans la charte que lui donne `chartes.json`) → vague
→ pied de page clair `.cl-footer--site`. Lecteur ancré avec reprise. Données : une piste par
diapo (première piste de la série).

### `serie.html` — page série (charte par défaut)

D'après les maquettes « STQ Série » et « STQ Série Mobile » (2026-12b) ; remplace `collection.html`
(`/layouts/collection` redirige ici). Entête du site → bandeau de série **optionnel**
(`.cl-serie-banner`, haut du visuel découpé en arches ; sans visuel : vague + titre et
accroche) → bande
noire `.cl-section-invert` > `.cl-serie` (intro + Lecture, épisodes `.cl-playlist--episodes`,
plateformes, « Prolonge l'aventure » en `.cl-more__card--image`) → vague → `.cl-footer--site`.
Lecteur ancré avec reprise. Données : une piste par épisode (`title` « Ep. n | … »,
`subtitle` = nom de la série, `image` = vignette).

```json
[{ "title": "Ep. 1 | Bienvenue au Conjugarium", "subtitle": "Bienvenue au Conjugarium", "image": "https://…webp", "src": "https://…mp3" }]
```

### `apropos.html` — à propos du studio (charte par défaut)

D'après la maquette « STQ À propos » (2026-12b). Entête du site → vague → bande noire :
titre d'accent `.cl-section-title--sm` et présentation → vague → bande de série
`.cl-section-serie` : l'équipe (`.cl-team`, portraits à cadre noir) → vague → pied de page
clair. Lecteur ancré avec reprise. Les portraits sont des emplacements à remplacer par les
photos.

### `podcast.html` — lecteur de podcast (thème Surhumains)

Header → vague → bande inversée (`.cl-hero` avec « Tout écouter » / « Mode lecture »,
`.cl-playlist` dont chaque rangée a lecture, texte, téléchargement) → vague → prose
« À propos » → vague → citation `.cl-section-light--alt` → vague → footer. Lecteur
ancré avec lien « Texte ». Modale « Mode lecture » : texte de la piste, écoute, précédente /
suivante (petit script de page).

```json
[{ "title": "Introduction", "src": "https://…mp3", "text": "Paragraphe 1\n\nParagraphe 2" }]
```

### `minisite.html` — minisite d'œuvre (thème Surhumains)

D'après le minisite Surhumains (`surhumains-projet.web.app`). Version épurée du lecteur de
podcast, pour présenter une œuvre plutôt que la parcourir : header → vague → bande inversée
(`.cl-hero--stage` avec accroche, un seul bouton « Tout écouter » et `.cl-hero__note`, `.cl-playlist` réduite
au numéro, au titre et à la lecture) → vague → prose « À propos » → vague → récit
`.cl-quote--story` sur `.cl-section-light--alt` → vague → footer. Lecteur ancré sans lien
texte. Aucun script de page.

```json
[{ "title": "Introduction", "src": "https://…mp3" }]
```

### `musee.html` — parcours sonore de musée (thème Conjugarium)

Header → vague → bande inversée large (bannière « Écouter tout le parcours », onglets
Galerie / Liste + bouton « Mode borne », `.cl-chapters` ou `.cl-playlist` avec vignettes) →
vague → prose → vague → footer. Lecteur ancré avec lien « Voir » et l'image de chaque chapitre. Visionneuse de chapitre
(`data-cl-viewer-autoplay` : ouvrir un chapitre le fait jouer). Aucun script de page.

```json
[{ "title": "Accroche", "subtitle": "…", "badge": "Chapitre 01",
   "src": "https://…mp3", "image": "https://…jpg", "video": null, "text": "…" }]
```

### `video.html` — playlist vidéo (thème Conjugarium)

Entête du site → **catalogue** (`.cl-pagehead`, `.cl-vgallery`) ou **lecteur** (fil
d'Ariane, `.cl-pagehead`, `.cl-vplayer` dans sa mini-fenêtre `.cl-vdock`, `.cl-track-nav`, `.cl-vswitcher`, `.cl-memo`,
`.cl-qr`), routés par l'ancre (`#track-N`) → vague → footer. Fin de vidéo → suivante. Le QR
pointe vers l'ancre de la vidéo.

```json
[{ "id": "track-1", "title": "Les verbes en -ER", "short": "1. Mme Javel (-ER)",
   "character": "Madame Javel", "group": "1er groupe au présent", "duration": "3:45",
   "src": "https://…mp4", "poster": "https://…jpg", "description": "…",
   "memo": { "rule": "…", "endings": ["je -e", "…"], "example": "…", "tip": "…" } }]
```

> Dans les données de démo, les pistes 4 à 7 réutilisent les vidéos 1 à 3 en attendant
> les montages définitifs.

### `video-youtube.html` — playlist vidéo YouTube (charte braise)

La même page que `video.html` (même structure, même script), sur les dix karaokés
d'Affabulapolis publiés sur YouTube (playlist `PLHD_Y3fBZeqE`) : `src` est un lien YouTube,
`poster` la vignette YouTube (`i.ytimg.com/vi/<id>/maxresdefault.jpg`). Les vidéos YouTube et
les fichiers se mélangent dans une même liste. Fiche mémo : la table de multiplication.

```json
[{ "id": "table-1", "title": "Marre des devoirs", "short": "Table de 1", "group": "Table de 1",
   "duration": "1:39", "src": "https://www.youtube.com/watch?v=mmvLGfkGFF8",
   "poster": "https://i.ytimg.com/vi/mmvLGfkGFF8/maxresdefault.jpg", "description": "…",
   "memo": { "rule": "La table de 1", "endings": ["1 × 1 = 1", "…"], "example": "…", "tip": "…" } }]
```

### `projet.html` — page projet (thème Surhumains)

D'après `studio-multi-collection-app.web.app`. Menu (`.cl-burger` + `.cl-menu`) → header →
vague → bande inversée (`.cl-hero--stage`, `.cl-pcard-list`) → vague → galerie
`.cl-board-gallery--mixed` → vague → footer. Aucun script de page.

### `embed.html` — lecteur intégrable

Page destinée à une `<iframe>` sur un site client : visuel, titre, lecteur, pistes.
`?piste=n` n'affiche que le lecteur de la n-ième piste ; `?theme=` choisit la charte. Sur
le site hôte :

```html
<iframe data-clap-embed src="https://…/embed.html" style="width:100%;height:520px;border:0"
        allow="autoplay" title="Lecteur audio Clap !"></iframe>
<script src="https://clap-design-system.web.app/embed.js" async></script>
```

```json
[{ "title": "Introduction", "src": "https://…mp3" }]
```

---

## 7. Icônes

Sprite SVG injecté par `components.js` (trait 2px, style Lucide), utilisable partout :

```html
<svg class="cl-ico" aria-hidden="true"><use href="#cl-i-play"/></svg>
```

`play` `pause` `pause-wide` `prev` `next` `prev-solid` `next-solid` `volume` `mute` `book` `download` `close` `chevron-left`
`chevron-right` `arrow-left` `arrow-right` `image` `expand` `list` `quote` `menu` `home`
`sparkles` `check` `qr`
`share` `copy` `printer` `music` `headphones` ; marques (glyphe seul, à poser dans une
pastille `.cl-social__link`) : `youtube` `facebook` `instagram` `spotify` `deezer`
`apple-music` `amazon`. Pour en ajouter une, l'ajouter à `Icons` dans
`components.js` (viewBox 24). Pas de glyphes Unicode (▶ ❚❚ ♫) comme icônes : leur rendu
dépend de la police.

---

## 8. Accessibilité — points à tenir

- **Contrastes.** `--text-3` est au plancher AA (4,5:1) ; `--text-4` (3:1) est réservé à
  l'information redondante.
- **Accent en texte.** Jamais `--accent` comme couleur de texte sur fond clair :
  `--accent-ink`.
- **Boutons icône.** Toujours un `aria-label` ; `components.js` le met à jour (Lecture /
  Pause, Couper / Activer le son).
- **Modales.** Focus déplacé à l'ouverture, piégé (Tab / Maj+Tab), rendu au déclencheur à
  la fermeture ; Échap ferme ; défilement de la page bloqué.
- **Onglets.** `role="tablist"` / `role="tab"` / `role="tabpanel"`, `aria-selected` tenu à
  jour.
- **Clavier.** Rangées de playlist focusables (Entrée / Espace) ; visionneuse ← / → ;
  vidéo Espace/K, F, M, ← / →.
- **Mouvement.** `prefers-reduced-motion` fige l'égaliseur et rend le défilement du diaporama immédiat.
- **Cible tactile.** Boutons icône 40 à 44px (`--icon-btn`).
- **État de lecture.** Triple signal (fond + numéro + titre) : ne dépend pas de la seule
  couleur.
- **Visuels à texte incrusté** (tuile, bandeau, diapo, carte image) : l'`alt` reprend tout
  le texte du visuel ; jamais `alt=""` sur un visuel qui porte le seul nom d'un lien ou le
  `<h1>`. Ce texte, figé dans l'image, ne grossit pas avec le zoom du texte : réserver le
  procédé aux blocs d'appel, garder présentations et épisodes en HTML.
- **Diaporama.** Flèches en vrais boutons, ← / →, diapos hors champ inertes, aucune lecture
  automatique.

---

## 9. Chartes (thèmes)

Une charte ne touche **ni les composants, ni les classes** : elle déclare ses rôles nommés
et ses trois triplets RGB. Les chartes portent des **noms abstraits** : un projet en choisit
une, plusieurs projets peuvent partager la même. Les styleguides `/defaut`, `/bonbon`,
`/dragee`, `/lagon`, `/agrume`, `/iris` rejouent toute la documentation dans chaque charte (les
anciennes URL redirigent).

| Charte | Fichier | Alias historique | Créée pour |
|---|---|---|---|
| `defaut` | `tokens.css` § 2 bis | `clap` | le site du studio ; tout projet sans charte propre |
| `ocean` `braise` `menthe` `bonbon` `soleil` | `tokens.css` § 2 bis | — | variantes de `defaut` : seule `--serie` change (bleu, rouge, turquoise, rose, jaune) ; `bonbon` = maquette « produit » |
| `dragee` | `themes/dragee.css` | `conjugarium` | Conjugarium |
| `lagon` | `themes/lagon.css` | `surhumains` | Surhumains |
| `agrume` | `themes/agrume.css` | `observatoire` | L'Observatoire des Mots |
| `iris` | `themes/iris.css` | `commentsaiton` | Comment sait-on ? |

Les alias restent valables partout (`data-theme`, `?theme=`, `themes/<ancien>.css`).

### Charte par défaut

D'après les maquettes 2026-12 du site du studio. Fond blanc, noir `#1A1A1B` pour le contenu
et les bandes de rupture, violet `#A08FF9` pour l'accent, la seconde bande claire et la
couleur de série ; `--accent-ink` `#2309AA` (12,4:1 sur blanc, 4,6:1 sur le violet) ;
texte sur violet en noir (6,5:1). Lexend partout, titres de section en capitales
(`--title-transform`). Séparateur **arches** (`--divider-ratio` 4.47, `--wave-h` 80px, `--wave-h-mobile` 42px).
Logo `assets/clap-logo-studio.png`. Le texte blanc des tuiles (2,7:1 sur le violet) suit les
maquettes : grand texte gras.

### Correspondance projets → chartes — `chartes.json`

```json
{ "defaut": "defaut",
  "chartes":  { "lagon": { "label": "Lagon", "fichier": "themes/lagon.css", "alias": "surhumains" } },
  "projets":  { "<id de projet du flux>": { "charte": "dragee", "titre": "Conjugarium" } },
  "contenus": { "<slug de contenu>": { "charte": "lagon", "titre": "Surhumains" } } }
```

Clés : les `id` de `/v1/projects` et les `slug` de `/v1/contents` de l'API du flux
(`api`). Résolution (`ClapCharte.resolve`) : le contenu par son slug, puis le premier de ses
`projects` qui a une charte, puis `defaut`. Un contenu sans projet (Surhumains,
L'Observatoire, Comment sait-on ?) se règle donc par son slug. **Édition** : page
`/chartes` (`chartes.html`), qui liste projets et contenus de l'API, propose les chartes et
télécharge le fichier à déposer à la racine puis livrer (nouvelle version). `npm test`
vérifie que chaque charte citée existe.

### Conjugarium — charte `dragee`

Dérivé de `clapeditions.fr/bienvenueauconjugarium-audio`. Respiration lavande
(`#EFEEFA`), registre du conte illustré, titres en Avenir Heavy (Simply Olive, police de
démonstration non licenciée, a été retirée en 0.2.0), rose pochette `#F4B0CF` en accent,
`--accent-ink` `#A62A60`, pervenche `#C9C8FB` en `--surface-alt`.

### Surhumains — charte `lagon`

Dérivé de `clapeditions.fr/surhumains`. Registre documentaire : titres et corps sans
écriture manuscrite (Avenir Heavy), bleu électrique `#3333CB` en `--primary` (8,1:1 sur le
fond), bleu profond `#2626A8` pour la bande inversée, rose corail `#F98FA5` en accent
(`--accent-ink` `#B0234A`, 6,3:1), menthe `#9EEFDF` en `--surface-alt`.

### L'Observatoire des Mots — charte `agrume`

Podcast de grammaire en docu-fiction. Violet foncé `#33236B` pour l'autorité, orange vif
`#EA571B` pour les interactions (`--on-accent` blanc, `--accent-ink` `#B53F0E`, 5,8:1), rose
`#F4B0CF` en `--surface-alt`. Avenir Heavy.

### Comment sait-on ? — charte `iris`

Dérivé de `clapeditions.fr/commentsaiton` : série de podcasts documentaires pour les 8-11
ans. Deux couleurs : pervenche `#C9C8FB` en `--surface-alt`, violet `#511F91` en accent
(blanc dessus, 10,7:1 ; assez sombre pour servir aussi de `--accent-ink`, 10,3:1 sur le fond
et 6,7:1 sur la pervenche). Encre violette `#1E0E36` en `--primary`, fond `#FAFAFA`, Avenir Heavy.

**Bande forte claire** : sur le site, le moment fort est une bande pervenche à texte foncé,
bordée de séparateurs pervenche. `--surface-invert` vaut donc `#C9C8FB`, et le thème redéclare,
sous `[data-theme="commentsaiton"] .cl-section-invert`, les rôles que § 2 bis passe en blanc :
rampe de texte en encre (paliers 0,78 / 0,68 / 0,55, recalés sur la pervenche), bordures,
voiles, `--primary`, `--accent-ink`, couleurs d'état. Cartes blanches dans la bande, accent
violet inchangé. Seuls des rôles sont redéclarés : c'est le patron à suivre pour tout thème
dont la bande de rupture est claire. `--surface-alt` vaut aussi `#C9C8FB` : ne pas poser
une bande `--alt` contiguë à la bande forte.

### Écrire un nouveau thème

Créer `themes/<nom-abstrait>.css` (un nom de matière ou de couleur, pas un nom de projet),
puis relier le ou les projets dans `chartes.json` :

```css
:root { /* primitives : couleurs brutes, préfixe propre au projet */ --mp-ink: #…; }

:root[data-theme="mon-projet"],
[data-theme="mon-projet"] {
  --_ink-rgb: R, G, B;       /* → rampe de texte, bordures, voiles */
  --_accent-rgb: R, G, B;    /* → accent-soft / ring / glow / faint */
  --_shadow-rgb: R, G, B;    /* → ombres et voiles de média */

  --primary: #…;  --primary-hover: #…;  --on-primary: #…;
  --surface: #…;  --surface-raised: #…;  --surface-sunken: #…;  --surface-alt: #…;
  --surface-invert: #…;  --surface-invert-raised: #…;
  --accent: #…;   --accent-hover: #…;   --accent-ink: #…;  --on-accent: #…;

  --font-heading: '…';  --font-display: '…';  --heading-weight: 800;
  --heading-lh: 1;  --heading-ls: normal;

  /* séparateur : arches communes, rien à déclarer */
}
```

Une charte qui ne change que la couleur de série s'écrit plutôt comme variante de
`defaut` dans `tokens.css` § 2 bis (ajouter son nom aux sélecteurs du bloc, puis
`[data-theme="…"] { --serie: …; }`).

Puis : la charte dans `chartes.json` (`chartes`), un styleguide `<nom>.html` servi en `/<nom>` (copie d'un existant, meta de partage statiques),
ses routes dans `firebase.json`, un lien dans le sélecteur de thème des styleguides et des
layouts (et son `<link>` dans chaque layout), une colonne dans les tableaux du § 2.

Vérifications avant de le déclarer fini :

1. `--on-accent` sur `--accent` ≥ 4,5:1 (texte des boutons).
2. `--accent-ink` sur `--surface` et `--surface-alt` ≥ 4,5:1.
3. `--primary` sur `--surface` ≥ 7:1 (titres et texte).
4. `--accent` sur `--surface` ≥ 3:1 (état actif, bordures).

---

## 10. Licence des polices

| Police | Statut | Portée |
|---|---|---|
| **Lexend** | SIL Open Font License | Libre, y compris commercial. Google Fonts. |
| **Gaegu** | SIL Open Font License | Libre, y compris commercial. Google Fonts. |
| **Avenir Heavy** | Licence propriétaire | Fichier local. Vérifier que la licence du studio couvre le webfont. |


---

## 11. Historique

- **2026-09-18** — Extraction depuis `conjugarium-minisite/` ; couche sémantique ;
  séparateurs en `mask-image` ; `--accent-ink` ; renversement en clair (le navy devient
  `--primary`, une seule bande inversée) ; rampe de texte ramenée à quatre paliers ;
  `/conjugarium` devient un fichier HTML distinct pour ses meta de partage.
- **2026-09-30** — Thèmes Surhumains et Observatoire ; dérivations par triplets RGB ;
  galerie vidéo, planches de BD et lightbox.
- **2026-10-15** — Remise en cohérence et layouts média :
  - dérivations rapatriées dans `tokens.css` (suppression de `themes/_base.css`, qui
    laissait les tokens dérivés invalides sur `/clap`) ; `--surface-alt` ; plus aucune
    valeur en dur dans `components.css` ; suppression des alias de compatibilité et des
    copies figées `clap/` et `conjugarium/` ;
  - composants média (`.cl-modal`, `.cl-viewer`, `.cl-chapters`, `.cl-vplayer`,
    `.cl-memo`, `.cl-qr`…) et `components.js` étendu (audio, vidéo, visionneuse, onglets,
    QR, sprite d'icônes) ;
  - `layouts/podcast.html`, `layouts/musee.html`, `layouts/video.html`, d'après les
    prototypes Surhumains, Germain l'Auxerrois et Karaoké du Conjugarium.
- **2026-10-20** — Thème Comment sait-on ? (`themes/commentsaiton.css`, styleguide
  `/commentsaiton`) ; forme `--shape-blobs` relevée sur `clapeditions.fr/commentsaiton` ;
  premier thème à bande de rupture claire
  (pervenche, rôles redéclarés dans la zone inversée).
- **2026-10-20** — Layout `layouts/minisite.html` (minisite d'œuvre, d'après le minisite
  Surhumains) ; variante `.cl-quote--story` + `.cl-quote__mark`, icône `quote`,
  `.cl-hero__note`.
- **2026-11-27** — Adaptations 2026-12 (v0.2.0) : charte par défaut refaite d'après les
  maquettes du site du studio (noir, violet, Lexend, arches) ; chartes renommées en noms
  abstraits (`defaut`, `dragee`, `lagon`, `agrume`, `iris`, alias conservés) + variantes ;
  rôle `--serie` ; `chartes.json` et page `/chartes` ; composants du site (entête,
  tuile en arche, équipe, fiche, bouton d'écoute, playlist simple, plateformes, autres
  supports, lecteur ancré) ; reprise de position audio ; « Lire plus » ; icônes de marques ;
  layouts `catalogue.html` et `collection.html`.
- **2026-12-15** — Adaptations 2026-12b (v0.3.0) : « collection » devient « série »
  (`--serie`, `.cl-section-serie`, `layouts/serie.html`) ; visuels à texte incrusté
  (`assets/series/`) ; tuile de série (remplace la tuile en arche), diaporama et
  `ClapCarousel`, bandeau de série découpé en arches, page série (intro, épisodes,
  carte image), page à propos, pied de page clair, navigation « | », lecteur ancré à trois
  zones ; layouts `serie.html` et `apropos.html`.
- **2026-11-27** — Retour des adaptations du minisite multi-collection : correctifs
  (`--accent-soft` en zone inversée, texte sur accent blanc, filet des vagues) ; lecteur à
  grandes cibles et `--inline` ; hero scène, tuiles, menu plein écran, cartes de contenu,
  retour au projet, état vide, mini-fenêtre vidéo, galerie mixte, lecteur intégrable ;
  « un seul son à la fois » ; layouts `projet.html` et `embed.html` ; règles sans compteurs
  et espaces insécables.
