# Invitation de mariage interactive

Un mini-site qui se découvre comme un ancien livre de contes : l'invité brise le sceau d'une
enveloppe, lit une lettre, puis feuillette le livre de votre histoire jusqu'au faire-part.

**Déroulé** : enveloppe et sceau de cire → lettre d'accueil qui se déplie → couverture du livre
(initiales et prénoms) → sommaire → *Il était une fois…* avec la photo d'enfance des mariés → le faire-part,
suivi du carton réponse.

Il est publié sur l'hébergement IONOS, avec une petite API PHP pour les réponses.

---

## Sommaire

1. [Voir le site sur votre ordinateur](#1-voir-le-site-sur-votre-ordinateur)
2. [Modifier les textes et les informations](#2-modifier-les-textes-et-les-informations)
3. [Remplacer les photographies](#3-remplacer-les-photographies)
4. [Recevoir les réponses des invités](#4-recevoir-les-réponses-des-invités)
5. [Publier](#5-publier)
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

Les réponses sont enregistrées dans une base de données (SQLite) sur l'hébergement IONOS, par la
petite API `server/api.php`, publiée avec le site (voir section 5). La base et la configuration
sont dans le dossier `chahinez-chadi-data` du serveur : hors du site public, jamais écrasées par
une publication.

Protections : piège à robots, limite de 10 envois par heure et par connexion, longueurs et nombre
de personnes contrôlés, adresses IP jamais stockées en clair.

### Espace des mariés

**`https://chahinez-chadi.invitation.trendandly.com/#admin`** (page invisible pour les invités).

- Connexion par mot de passe (session de 12 heures, 8 essais par quart d'heure).
  Le mot de passe est dans `.admin/ADMIN.txt` (sur cet ordinateur seulement, jamais envoyé sur GitHub).
- Totaux : familles, personnes, dernière réponse.
- Vue **par famille** (chaque famille et ses membres, signalement des familles qui ont répondu
  deux fois, suppression d'une réponse) et vue **tous les invités** (liste alphabétique).
- Recherche par famille ou par invité, **export Excel** (une ligne par invité).

```bash
py scripts/deploy.py password   # nouveau mot de passe admin, écrit dans .admin/ADMIN.txt
py scripts/deploy.py backup     # copie de la base dans .admin/backups/
```

### Tester en local

```bash
RSVP_DATA=server/.data php -S 127.0.0.1:8099 -t server   # avec un server/.data/config.php de test
VITE_RSVP_API=http://127.0.0.1:8099/api.php npm run dev
```

## 5. Publier

### Adresse définitive : IONOS

**`https://chahinez-chadi.invitation.trendandly.com`** : le site et l'API des réponses, dans le
dossier `chahinez-chadi` de l'hébergement.

```bash
npm run build
py scripts/deploy.py deploy     # envoie dist/ + server/ dans chahinez-chadi (bascule sans coupure)
py scripts/deploy.py check      # état des dossiers sur le serveur
```

Le script ne touche que les dossiers `chahinez-chadi*` (serveur partagé avec d'autres sites).
`init` a déjà été lancé : il refuse de recommencer pour ne jamais effacer les réponses.

Une seule fois, dans le panneau IONOS : créer le sous-domaine
`chahinez-chadi.invitation.trendandly.com`, le relier au dossier **`/chahinez-chadi`** et activer
son certificat SSL. Vérification : `https://chahinez-chadi.invitation.trendandly.com/api.php`
répond `{"error":"Action inconnue."}`.

### Copie temporaire : GitHub Pages

`bash scripts/publish.sh` publie une copie sur https://28zaaky.github.io/invitation-chahinez-chadi/
(sans PHP : les réponses partent vers l'API IONOS, autorisée pour cette origine).

### Bon à savoir

- L'invitation demande aux moteurs de recherche de ne pas l'indexer (`noindex`) : seules les
  personnes qui ont le lien la trouvent.
- Le dossier `node_modules/`, `dist/`, `.admin/` (mot de passe, sauvegardes) et `server/.data/`
  ne sont jamais envoyés sur GitHub (`.gitignore`).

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
scripts/                    photos, textures, PDF et publication sur IONOS (Python)
server/                     API PHP des confirmations et .htaccess (IONOS)
src/admin/                  espace des mariés (#admin)
```

**Technologies** : React, TypeScript, Vite, Tailwind CSS, Framer Motion. Polices Cormorant
Garamond, EB Garamond et Pinyon Script, intégrées au site (aucun appel à un service externe).

**Couleurs** : définies une seule fois en haut de `src/styles/index.css` : beige clair et crème
en couleurs principales, vert kaki doux en secondaire, doré discret pour les ornements.
