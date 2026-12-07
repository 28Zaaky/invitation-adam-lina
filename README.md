# Invitation de mariage interactive

Un mini-site qui se découvre comme un ancien livre de contes : l'invité brise le sceau d'une
enveloppe, lit une lettre, puis feuillette le livre de votre histoire jusqu'au faire-part.

**Déroulé** : enveloppe et sceau de cire → lettre d'accueil qui se déplie → couverture du livre
(initiales et prénoms) → sommaire → *Il était une fois…* avec la photo d'enfance des mariés → le faire-part,
suivi du carton réponse.

Le site est entièrement statique : pas de serveur, pas de base de données, pas d'abonnement.
Il se publie gratuitement sur GitHub Pages.

---

## Sommaire

1. [Voir le site sur votre ordinateur](#1-voir-le-site-sur-votre-ordinateur)
2. [Modifier les textes et les informations](#2-modifier-les-textes-et-les-informations)
3. [Remplacer les photographies](#3-remplacer-les-photographies)
4. [Recevoir les réponses des invités](#4-recevoir-les-réponses-des-invités)
5. [Publier gratuitement sur GitHub Pages](#5-publier-gratuitement-sur-github-pages)
6. [Navigation et accessibilité](#6-navigation-et-accessibilité)
7. [Structure du projet](#7-structure-du-projet)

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
| Tous les textes | bloc `texts` : enveloppe, lettre, sommaire, page « Il était une fois », faire-part. |

**Version PDF** : le bouton « Invitation en PDF » (faire-part et sommaire) ouvre `public/invitation.pdf`
(format A5, deux pages : faire-part puis photo). Il est fabriqué à partir de `wedding.ts` et de la
photo : après toute modification, relancez `npm run pdf` (nécessite Python, `reportlab`,
`fonttools` et `brotli`).

Gardez les guillemets autour des textes. Pour une apostrophe à l'intérieur d'un texte,
écrivez-la simplement (`"Aujourd'hui"`), elle ne pose pas de problème.

Quand les vraies informations et photos sont en place, passez **`isDemo: false`** : la mention
« photographie de démonstration » disparaît.

Le titre de l'onglet et l'aperçu du lien (WhatsApp, SMS…) sont dans [`index.html`](index.html) :
les prénoms y sont aussi écrits.

---

## 3. Remplacer les photographies

La photo est dans le dossier **`public/photos/`**. Pour la changer, **remplacez le fichier
en gardant exactement le même nom.**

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
- **Teinte** : une photo en couleur s'affiche telle quelle. Pour un aspect « tirage ancien »
  (sépia), placez-la dans un dossier sous le nom du tableau puis lancez
  `npm run photos -- chemin/du/dossier` (nécessite Python et Pillow).
- Si une photo est introuvable, le livre affiche un médaillon « Photographie à venir » à la place,
  jamais une image cassée.

---

## 4. Recevoir les réponses des invités

Sous le faire-part (dernière page), chaque famille remplit le **carton réponse** : nom de famille,
nombre de personnes présentes, puis le prénom et le nom de chacune. Le bouton « Confirmer ma
présence » du faire-part descend directement jusqu'au formulaire.

### Où vont les réponses

Dans une base de données (SQLite) sur l'hébergement IONOS, via une petite API PHP :

| Élément | Emplacement |
|---|---|
| API | `server/api.php` → dossier `mariage-cc` du serveur, servi par **mariage.trendandly.com** |
| Base et configuration | dossier `mariage-cc-data` du serveur (hors web, jamais écrasé par un déploiement) |
| Adresse appelée par le site | `rsvp.endpoint` dans `src/config/wedding.ts` |

Protections : piège à robots, limite de 10 envois par heure et par connexion, longueurs et nombre
de personnes contrôlés, adresses IP jamais stockées en clair.

### Espace des mariés

**`https://28zaaky.github.io/invitation-chahinez-chadi/#admin`** (page invisible pour les invités).

- Connexion par mot de passe (session de 12 heures, 8 essais par quart d'heure).
- Totaux : familles, personnes, dernière réponse.
- Vue **par famille** (chaque famille et ses membres, signalement des familles qui ont répondu
  deux fois, suppression d'une réponse) et vue **tous les invités** (liste alphabétique).
- Recherche par famille ou par invité, **export Excel** (une ligne par invité).

### Commandes (depuis ce dossier)

```bash
py scripts/deploy-api.py check      # état des dossiers sur le serveur
py scripts/deploy-api.py deploy     # après une modification de server/api.php
py scripts/deploy-api.py password   # nouveau mot de passe admin, écrit dans .admin/ADMIN.txt
py scripts/deploy-api.py backup     # copie de la base dans .admin/backups/
```

`init` a déjà été lancé (il refuse de recommencer pour ne jamais effacer les réponses).

### Sous-domaine (une seule fois, dans le panneau IONOS)

Domaines & SSL → trendandly.com → **Créer un sous-domaine** `mariage`, puis le relier au
dossier **`/mariage-cc`** et activer le certificat SSL. Vérification :
`https://mariage.trendandly.com/api.php` doit répondre `{"error":"Action inconnue."}`.

### Tester en local

```bash
RSVP_DATA=server/.data php -S 127.0.0.1:8099 -t server   # avec un server/.data/config.php de test
VITE_RSVP_API=http://127.0.0.1:8099/api.php npm run dev
```

## 5. Publier gratuitement sur GitHub Pages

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

## 6. Navigation et accessibilité

- **Tourner les pages** : flèches sous le livre, clic sur la page (ordinateur), glissement
  horizontal du doigt ou toucher le bord de la page (téléphone), touches ← → du clavier.
- **Aller à une page** : le sommaire, ou les petits traits sous le livre.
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

## 7. Structure du projet

```
index.html                  titre de l'onglet, aperçu du lien
public/photos/              les photographies (à remplacer)
src/config/wedding.ts       ★ toutes les informations modifiables
src/scenes/EnvelopeScene.tsx   enveloppe, sceau, lettre
src/scenes/book/            le livre
  pages.tsx                 contenu et mise en page des 3 pages
  Book.tsx                  reliure, couverture, rotation des feuilles en 3D
  useBookEngine.ts          mécanique (page courante, animation)
  BookScene.tsx             navigation, clavier, glissement
src/components/             éléments réutilisables : photo, sceau, ornements,
                            apparitions de texte, particules
src/lib/                    formatage des dates, mise en page du livre
src/styles/index.css        couleurs, polices, matières (papier, toile de couverture)
src/assets/textures/        textures générées (papier, toile, grain du fond)
scripts/                    photos, textures, PDF et déploiement de l'API (Python)
server/                     API PHP des confirmations (IONOS)
src/admin/                  espace des mariés (#admin)
.github/workflows/          publication automatique sur GitHub Pages
```

**Technologies** : React, TypeScript, Vite, Tailwind CSS, Framer Motion. Polices Cormorant
Garamond, EB Garamond et Pinyon Script, intégrées au site (aucun appel à un service externe).

**Couleurs** : définies une seule fois en haut de `src/styles/index.css` : beige clair et crème
en couleurs principales, vert kaki doux en secondaire, doré discret pour les ornements.
