# Journal des versions

Numérotation `majeur.mineur.correctif`. Tant que la version commence par `0.`, un
changement incompatible (classe, token ou attribut renommé ou supprimé) incrémente le
mineur ; tout le reste incrémente le correctif.

## 0.1.0

Première version installable en paquet.

- Tokens, quatre thèmes, composants `.cl-*`, comportements `data-cl-*`, polices.
- Adaptations issues du minisite multi-collection (voir `design.md` § 11).

### Pour un projet qui avait copié les fichiers

- Le remplissage des curseurs du lecteur audio se lit dans `--cl-fill`.
- `--player-h` passe à 132px (116px sous 600px).
