# Invitation de mariage interactive

Un mini-site qui se découvre comme un ancien livre de contes : l'invité brise le sceau d'une
enveloppe, lit une lettre, puis feuillette le livre de votre histoire jusqu'au faire-part.

**Déroulé** : enveloppe et sceau de cire → lettre d'accueil qui se déplie → couverture du livre
(initiales et prénoms) → *Il était une fois…* avec la photo d'enfance des mariés → le faire-part.

Le site est entièrement statique : pas de serveur, pas de base de données, pas d'abonnement.
Il se publie gratuitement sur GitHub Pages.

---

## Sommaire

1. [Voir le site sur votre ordinateur](#1-voir-le-site-sur-votre-ordinateur)
2. [Modifier les textes et les informations](#2-modifier-les-textes-et-les-informations)
3. [Remplacer les photographies](#3-remplacer-les-photographies)
4. [Publier gratuitement sur GitHub Pages](#4-publier-gratuitement-sur-github-pages)
5. [Navigation et accessibilité](#5-navigation-et-accessibilité)
6. [Structure du projet](#6-structure-du-projet)

---

## 1. Voir le site sur votre ordinateur

Une seule installation est nécessaire : **Node.js** (version 20.19 ou plus récente), à
télécharger sur [nodejs.org](https://nodejs.org) (bouton « LTS »).

Ouvrez ensuite un terminal dans le dossier du projet et tapez :

```bash
npm install      # une seule fois : installe les outils
npm run dev      # lance le site
```

Le terminal affiche une adresse du type `http://localhost:5173` : ouvrez-la dans votre
navigateur. Chaque modification enregistrée s'affiche immédiatement.

Pour vérifier la version finale (celle qui sera publiée) :

```bash
npm run build    # fabrique le site dans le dossier dist/
npm run preview  # l'affiche comme en ligne
```

---

## 2. Modifier les textes et les informations

**Tout se trouve dans un seul fichier : [`src/config/wedding.ts`](src/config/wedding.ts).**
Aucun autre fichier n'est à toucher pour changer les informations du mariage.

| Ce que vous voulez changer | Où, dans `wedding.ts` |
|---|---|
| Les prénoms | `const P1 = "Chahinez";` et `const P2 = "Chadi";` tout en haut. Ils sont repris partout : sceau, couverture, monogramme, faire-part. |
| La date | `date: "2027-04-01"` (format année-mois-jour). Le jour de la semaine est calculé automatiquement. |
| La mairie | bloc `ceremony` : intitulé, lieu et heure (`"12:00"` s'affiche « 12 h 00 »). |
| La réception | bloc `reception` : intitulé, lieu et heure. |
| Tous les textes | bloc `texts` : enveloppe, lettre, page « Il était une fois », faire-part. |

Gardez les guillemets autour des textes. Pour une apostrophe à l'intérieur d'un texte,
écrivez-la simplement (`"Aujourd'hui"`), elle ne pose pas de problème.

Quand les vraies informations et photos sont en place, passez **`isDemo: false`** : la mention
« photographie de démonstration » disparaît.

Le titre de l'onglet et l'aperçu du lien (WhatsApp, SMS…) sont dans [`index.html`](index.html) :
les prénoms y sont aussi écrits.

---

## 3. Remplacer les photographies

La photo est dans le dossier **`public/photos/`**. Le visuel actuel est un tirage d'archives
libre de droits (voir `public/photos/CREDITS.md`) : **il ne représente pas les mariés**.

La méthode la plus simple : **remplacez le fichier par votre photo, en gardant exactement
le même nom.**

| Fichier | Où il apparaît | Format conseillé |
|---|---|---|
| `enfance.webp` | Page « Il était une fois… », vous deux enfants | portrait (vertical, 4:5) |

Conseils :

- **Formats acceptés** : `.webp`, `.jpg` ou `.png`. Si vous utilisez un `.jpg`, changez aussi
  l'extension dans `src/config/wedding.ts` (ex. `src: "photos/enfance.jpg"`).
- **Taille** : environ 1 000 pixels sur le plus grand côté suffit. Des photos de plusieurs
  mégaoctets ralentiraient l'ouverture sur téléphone (vous pouvez les réduire gratuitement sur
  [squoosh.app](https://squoosh.app)).
- **Cadrage** : si un visage est coupé, ajustez `position` dans `wedding.ts`. Le premier nombre
  déplace l'image horizontalement, le second verticalement : `"50% 20%"` montre davantage le
  haut de la photo.
- **Teinte** : les photos de démonstration ont reçu un traitement sépia. Vos photos en couleur
  s'affichent telles quelles. Pour leur donner le même aspect « tirage ancien » :
  nommez votre fichier comme dans le tableau (en `.jpg` ou `.png`), placez-les dans un dossier,
  puis lancez `npm run photos -- chemin/du/dossier` (nécessite Python et Pillow). Les versions
  teintées sont écrites dans `public/photos/` en `.webp`.
- Si une photo est introuvable, le livre affiche un médaillon « Photographie à venir » à la place,
  jamais une image cassée.

---

## 4. Publier gratuitement sur GitHub Pages

Le projet contient déjà tout le nécessaire (`.github/workflows/deploy.yml`) : à chaque
modification envoyée sur GitHub, le site est reconstruit et republié automatiquement.

### Première publication

1. Créez un compte gratuit sur [github.com](https://github.com).
2. Créez un nouveau dépôt (**New repository**), par exemple `notre-mariage`.
   Laissez-le **Public** (GitHub Pages gratuit l'exige) et ne cochez rien d'autre.
3. Envoyez le projet dans ce dépôt. Le plus simple sans ligne de commande :
   [GitHub Desktop](https://desktop.github.com) → *File → Add local repository* → choisissez ce
   dossier → *Publish repository*. En ligne de commande :

   ```bash
   git init
   git add .
   git commit -m "Invitation de mariage"
   git branch -M main
   git remote add origin https://github.com/VOTRE-COMPTE/notre-mariage.git
   git push -u origin main
   ```

4. Sur GitHub, dans le dépôt : **Settings → Pages → Build and deployment → Source :
   « GitHub Actions »**.
5. Onglet **Actions** : la publication « Publier l'invitation » démarre (deux minutes environ).
   Si elle avait démarré avant l'étape 4, cliquez dessus puis sur **Re-run all jobs**.
6. Votre invitation est en ligne à l'adresse :
   **`https://VOTRE-COMPTE.github.io/notre-mariage/`** — c'est ce lien que vous envoyez aux invités.

### Publication sans GitHub Actions

Si GitHub Actions n'est pas disponible sur le compte, publiez directement le site construit
sur la branche `gh-pages` : `bash scripts/publish.sh`, puis dans **Settings → Pages**, choisissez
**Deploy from a branch → gh-pages / (root)**. C'est la méthode utilisée pour la version en ligne actuelle.

### Mettre à jour

Modifiez les fichiers, puis envoyez les changements (GitHub Desktop : *Commit* puis *Push*,
ou `git add . && git commit -m "…" && git push`). Le site se met à jour tout seul en quelques minutes.

### Bon à savoir

- Le site utilise des chemins relatifs : il fonctionne quel que soit le nom du dépôt, et aussi
  avec un nom de domaine personnalisé (Settings → Pages → Custom domain).
- Le dossier `node_modules/` et le dossier `dist/` ne doivent pas être envoyés (ils sont déjà
  exclus par le fichier `.gitignore`).
- L'invitation demande aux moteurs de recherche de ne pas l'indexer (`noindex`) : seules les
  personnes qui ont le lien la trouvent. Le dépôt GitHub, lui, est public : n'y mettez pas
  d'information que vous ne voulez pas voir publiée.

---

## 5. Navigation et accessibilité

- **Tourner la page** (téléphone) : glissement horizontal du doigt, toucher le bord de la page,
  flèches sous le livre, ou touches ← → du clavier. Sur ordinateur, les deux pages tiennent sur
  une seule double page : le livre s'ouvre et tout est visible.
- **Passer l'introduction** : le lien « Accéder directement à l'invitation » sous l'enveloppe
  ouvre le livre directement sur le faire-part.
- **Animations réduites** : si l'appareil demande moins d'animations (réglage d'accessibilité
  du système), les pages changent sans mouvement et les textes s'affichent immédiatement.
- Les textes restent de vrais textes (lisibles par les lecteurs d'écran) et les boutons sont
  utilisables au clavier.
- Pas de musique : aucun son ne se lance automatiquement.

**Affichage** : sur ordinateur et tablette en paysage, le livre s'ouvre en double page ; sur
téléphone et tablette en portrait, il présente une page à la fois, adaptée à la taille de l'écran.

---

## 6. Structure du projet

```
index.html                  titre de l'onglet, aperçu du lien
public/photos/              les photographies (à remplacer)
src/config/wedding.ts       ★ toutes les informations modifiables
src/scenes/EnvelopeScene.tsx   enveloppe, sceau, lettre
src/scenes/book/            le livre
  pages.tsx                 contenu et mise en page des 2 pages
  Book.tsx                  reliure, couverture, rotation des feuilles en 3D
  useBookEngine.ts          mécanique (page courante, animation)
  BookScene.tsx             navigation, clavier, glissement
src/components/             éléments réutilisables : photo, sceau, ornements,
                            apparitions de texte, particules
src/lib/                    formatage des dates, mise en page du livre
src/styles/index.css        couleurs, polices, matières (papier, toile de couverture)
src/assets/textures/        textures générées (papier, toile, grain du fond)
scripts/                    préparation des photos et des textures (Python)
.github/workflows/          publication automatique sur GitHub Pages
```

**Technologies** : React, TypeScript, Vite, Tailwind CSS, Framer Motion. Polices Cormorant
Garamond, EB Garamond et Pinyon Script, intégrées au site (aucun appel à un service externe).

**Couleurs** : définies une seule fois en haut de `src/styles/index.css` : beige clair et crème
en couleurs principales, vert kaki doux en secondaire, doré discret pour les ornements.
