# Portfolio Alix Pauline – version Frutiger Aero

Remplace tous les anciens fichiers par ceux-ci, et ajoute les 4 images `fond-*.webp` dans le même dossier.

## Ce qui a changé
- **style.css** : réécrit (verre dépoli, titres serif, tuiles d'icônes, mode sombre). Mêmes noms de classes qu'avant.
- **Fonds** (images Gemini de Mattéo, WebP 1440 px, 160 à 350 Ko) :
  - `fond-ville.webp` : accueil, projets
  - `fond-riviere.webp` : parcours, certifications
  - `fond-colline.webp` : compétences
  - `fond-fenetre.webp` : contact
  - Le choix et le cadrage se règlent en haut de `style.css` (`--bg` et `--fy` par page). Un voile bleu léger garde les titres lisibles ; en mode sombre, le fond est assombri.
- **6 pages HTML** : seuls le `<nav>` (icônes + pastille « AP » + bouton clair/sombre), le lien des polices et une ligne de script dans le `<head>` changent. Aucun texte modifié.
- **fx.js** : ajout du bouton clair/sombre. Sur Compétences, la scène ne repeint plus le ciel, l'herbe et les collines (la photo les remplace) : il reste soleil, arc-en-ciel, bulles et scintillements. Mettre `PAINT = true` dans `meadow()` pour revenir à l'ancien dessin. Les 5 autres ambiances sont inchangées.
- **contact.js** : inchangé.

## Sources (toutes gratuites)
- Polices : DM Serif Display et Nunito Sans, Google Fonts, licence SIL Open Font License.
- Icônes de la nav, des titres et des accès rapides : tracées à la main en SVG pour ce site.
- Logos des langages (page Compétences) : Devicon v2.16.0, licence MIT (déjà présent avant).
- Fonds : images générées par Mattéo avec Gemini (Google), agrandies de 848 à 1440 px de large.

## Choix faits sans confirmation
- Mode clair par défaut ; le choix sombre est mémorisé dans le navigateur (localStorage).
- Le logo Windows de la maquette est remplacé par une bulle « AP ».
- Pas de skyline de ville comme dans la maquette : décor uniquement nature.
- Photo : cadre arrondi incliné ; sans `photo.jpg`, il affiche « AP » sur le paysage.
- Projets : vignette décorative (morceau du fond) en haut de chaque carte, à remplacer plus tard par une capture du projet.
- `fond-colline.webp` ressemble beaucoup à la colline « Bliss » de Windows XP (photo de Microsoft). Pour l'éviter, remplacer `fond-colline` par `fond-ville` dans la ligne `meadow` de `style.css`.
