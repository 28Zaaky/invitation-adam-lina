/**
 * ─────────────────────────────────────────────────────────────────────────
 *  CONFIGURATION DE L'INVITATION
 *  Toutes les informations modifiables sont ici, et uniquement ici.
 *  Le README explique chaque champ.
 * ─────────────────────────────────────────────────────────────────────────
 */

/* Prénoms : utilisés partout (sceau, livre, faire-part, titres). */
const P1 = "Adam";
const P2 = "Lina";

export const wedding = {
  /**
   * true  → affiche la mention « prototype / photographies de démonstration »
   * false → à passer quand les vraies photos et informations sont en place.
   */
  isDemo: true,

  couple: {
    partner1: P1,
    partner2: P2,
    /** Initiales gravées sur le sceau, la couverture et le monogramme. */
    initials: [P1[0], P2[0]] as [string, string],
  },

  /** Date au format AAAA-MM-JJ. Le jour de la semaine est calculé tout seul. */
  date: "2027-07-18",
  ceremonyTime: "15:00",
  receptionTime: "18:00",

  venue: {
    name: "Château des Lumières",
    city: "Paris",
    country: "France",
    /** Adresse fictive pour le prototype. */
    address: "12 allée des Tilleuls, 75016 Paris",
    /** Texte de la rubrique « Accès ». */
    access:
      "Métro ligne 9, station La Muette. Parking réservé aux invités devant le château.",
    /** Recherche ouverte dans Google Maps par le bouton « Itinéraire ». */
    mapsQuery: "Château des Lumières, 12 allée des Tilleuls, 75016 Paris",
  },

  dressCode: "Élégant et raffiné",

  rsvp: {
    /** Date limite de réponse (AAAA-MM-JJ). Laisser vide pour la masquer. */
    deadline: "2027-05-31",
    /**
     * "demo"              → formulaire de démonstration, rien n'est envoyé.
     * "formspree"         → envoi gratuit via formspree.io (voir README).
     * "google-apps-script"→ envoi gratuit vers une feuille Google Sheets (voir README).
     */
    provider: "demo" as "demo" | "formspree" | "google-apps-script",
    /** URL fournie par Formspree ou par Google Apps Script. */
    endpoint: "",
    maxGuests: 6,
  },

  /* ── Textes du récit ─────────────────────────────────────────────────── */
  texts: {
    envelope: {
      tagline: "Une belle histoire vous attend…",
      hint: "Cliquez sur le sceau pour découvrir notre histoire",
      hintTouch: "Touchez le sceau pour découvrir notre histoire",
    },
    letter: {
      salutation: "Chers amis, chère famille,",
      body: "Avant de vous inviter à écrire avec nous la plus belle page de notre vie, nous voulions vous raconter notre histoire, depuis le tout début.",
      signature: `${P1} & ${P2}`,
      cta: "Ouvrir le livre",
    },
    frontispiece: {
      eyebrow: "Ex libris",
      title: `Le conte d'${P1} & ${P2}`,
      contents: "Table des chapitres",
    },
    onceUpon: {
      title: "Il était une fois…",
      text: "Deux enfants qui ne savaient pas encore que leurs chemins allaient un jour se croiser.",
    },
    childhood: {
      chapter: "L'enfance",
      partner1: "Un petit garçon plein de rêves…",
      partner2: "Une petite fille avec mille histoires à raconter…",
    },
    meeting: {
      chapter: "La rencontre",
      title: "Puis un jour, leurs chemins se sont croisés.",
      text: "Deux regards, un sourire, et sans le savoir, le début d'une magnifique histoire.",
    },
    story: {
      chapter: "Leur histoire",
      title: "Des souvenirs, des voyages, des rires et tant de moments partagés…",
      text: "Chaque instant a écrit une nouvelle page de leur histoire.",
    },
    newChapter: {
      chapter: "Un nouveau chapitre",
      title: "Aujourd'hui, ils ont décidé d'écrire ensemble le plus beau chapitre de leur vie.",
      text: "Et ils seraient heureux de vous avoir à leurs côtés pour célébrer ce moment.",
      turn: "Tournez la page",
    },
    invitation: {
      chapter: "L'invitation",
      lead: "ont la joie de vous inviter à célébrer leur mariage",
      reception: "La cérémonie sera suivie d'une réception à partir de",
      closing: "Nous espérons partager avec vous cette journée inoubliable.",
    },
    practical: {
      title: "Informations pratiques",
      rsvpTitle: "Réponse à l'invitation",
      rsvpCta: "Confirmer ma présence",
    },
  },

  /* ── Photographies ────────────────────────────────────────────────────
   * Fichiers dans public/photos/. Pour mettre les vraies photos, remplacez
   * les fichiers en gardant le même nom, ou changez le chemin ici.
   * `position` règle le cadrage (CSS object-position), ex. "50% 30%".
   */
  photos: {
    partner1Child: {
      src: "photos/adam-enfant.webp",
      alt: `${P1} enfant`,
      position: "50% 35%",
    },
    partner2Child: {
      src: "photos/lina-enfant.webp",
      alt: `${P2} enfant`,
      position: "50% 40%",
    },
    partner1Adult: {
      src: "photos/adam-adulte.webp",
      alt: `Portrait d'${P1}`,
      position: "50% 30%",
    },
    partner2Adult: {
      src: "photos/lina-adulte.webp",
      alt: `Portrait de ${P2}`,
      position: "50% 35%",
    },
    /** Album « Leur histoire » : la première est la grande photo. */
    story: [
      {
        src: "photos/couple-promenade.webp",
        alt: "Le couple de dos sur un chemin, un chien à leurs côtés",
        caption: "Nos promenades du dimanche",
        position: "50% 45%",
      },
      {
        src: "photos/couple-plage.webp",
        alt: "Le couple sur une dune, au bord de la mer",
        caption: "L'été au bord de la mer",
        position: "50% 40%",
      },
      {
        src: "photos/couple-danse.webp",
        alt: "Le couple dansant dans un pré",
        caption: "Ce fou rire",
        position: "50% 55%",
      },
      {
        src: "photos/couple-plage-2.webp",
        alt: "Le couple allongé sur le sable",
        caption: "Ne rien faire, ensemble",
        position: "50% 50%",
      },
    ],
  },

  /** Mention affichée tant que isDemo vaut true. */
  demoNotice:
    "Prototype : les photographies sont des tirages d'archives du domaine public utilisés pour l'illustration, elles ne représentent pas les mariés.",
};

export type Wedding = typeof wedding;
export type PhotoConfig = { src: string; alt: string; position?: string; caption?: string };
