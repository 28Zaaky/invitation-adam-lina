/**
 * ─────────────────────────────────────────────────────────────────────────
 *  CONFIGURATION DE L'INVITATION
 *  Toutes les informations modifiables sont ici, et uniquement ici.
 *  Le README explique chaque champ.
 * ─────────────────────────────────────────────────────────────────────────
 */

/* Prénoms : utilisés partout (sceau, livre, faire-part, titres). */
const P1 = "Chahinez";
const P2 = "Chadi";

export const wedding = {
  /**
   * true  → affiche la mention « photographie de démonstration »
   * false → à passer quand la vraie photo est en place.
   */
  isDemo: false,

  couple: {
    partner1: P1,
    partner2: P2,
    /** Initiales gravées sur le sceau, la couverture et le monogramme. */
    initials: [P1[0], P2[0]] as [string, string],
  },

  /** Date au format AAAA-MM-JJ. Le jour de la semaine est calculé tout seul. */
  date: "2027-04-01",

  /** Les deux moments de la journée, dans l'ordre du faire-part. */
  ceremony: {
    label: "Mairie",
    place: "Mairie de Vaux-sur-Seine",
    time: "12:00",
  },
  reception: {
    label: "Réception",
    place: "Jardin d'Alya",
    time: "18:00",
  },

  rsvp: {
    /**
     * Où partent les confirmations de présence :
     * "google-apps-script" → une ligne par famille dans une feuille Google Sheets (recommandé, voir README).
     * "formspree"          → par e-mail via formspree.io (voir README).
     * "demo"               → rien n'est envoyé.
     * Tant que `endpoint` est vide, le formulaire l'indique clairement et n'envoie rien.
     */
    provider: "google-apps-script" as "demo" | "formspree" | "google-apps-script",
    /** URL de l'application Web Google Apps Script (ou du formulaire Formspree). */
    endpoint: "",
    /** Nombre maximum de personnes par famille. */
    maxGuests: 12,
  },

  /* ── Textes ───────────────────────────────────────────────────────────── */
  texts: {
    envelope: {
      tagline: "Une belle histoire vous attend…",
      hint: "Cliquez sur le sceau pour découvrir notre histoire",
      hintTouch: "Touchez le sceau pour découvrir notre histoire",
    },
    letter: {
      salutation: "Chers famille et amis,",
      body: "Un joli moment se prépare… Nous avons hâte de le partager avec vous.",
      signature: `${P1} & ${P2}`,
      cta: "Ouvrir le livre",
    },
    contents: {
      title: "Sommaire",
      turn: "Tournez la page",
    },
    childhood: {
      chapter: "Notre histoire",
      title: "Il était une fois…",
      continues: "Et l'histoire continue…",
      text: "Suivez-nous pour écrire la suite, à l'occasion de notre mariage.",
    },
    rsvp: {
      title: "Confirmation de présence",
      intro:
        "Nous vous remercions de confirmer votre présence en remplissant le formulaire ci-dessous. Merci d'indiquer le nombre ainsi que les prénoms exacts de chaque personne présente par famille, afin de nous faciliter au mieux l'organisation.",
      family: "Nom de famille",
      count: "Nombre de personnes présentes",
      person: "Personne",
      personPlaceholder: "Prénom et nom",
      submit: "Confirmer notre présence",
      thanks: "Merci ! Votre réponse a bien été transmise.",
    },
    invitation: {
      chapter: "Le faire-part",
      lead: "ont la joie de vous convier à leur mariage",
      rsvpCta: "Confirmer ma présence",
      pdf: "Invitation en PDF",
    },
  },

  /* ── Photographie ─────────────────────────────────────────────────────
   * Fichier dans public/photos/. Pour mettre la vraie photo, remplacez
   * enfance.webp en gardant le même nom, ou changez le chemin ici.
   * `position` règle le cadrage (CSS object-position), ex. "50% 30%".
   */
  photos: {
    childhood: {
      src: "photos/enfance.webp",
      alt: `${P2} et ${P1} enfants`,
      position: "50% 30%",
    },
  },

  /** Mention affichée tant que isDemo vaut true. */
  demoNotice: "Prototype : la photographie est une image de démonstration.",
};

export type Wedding = typeof wedding;
export type PhotoConfig = { src: string; alt: string; position?: string; caption?: string };
