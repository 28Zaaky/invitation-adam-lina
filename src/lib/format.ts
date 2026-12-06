import { wedding } from "../config/wedding";

const toDate = (iso: string) => new Date(`${iso}T12:00:00Z`);

/** « 15:00 » → « 15 h 00 » */
export const formatTime = (hhmm: string) => {
  const [h, m] = hhmm.split(":");
  return `${Number(h)} h ${m}`;
};

/** « 2027-07-18 » → « dimanche 18 juillet 2027 » */
export const formatLongDate = (iso: string) =>
  new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(toDate(iso));

/** « 2027-07-18 » → { day: "18", month: "juillet", year: "2027", weekday: "dimanche" } */
export const dateParts = (iso: string) => {
  const parts = new Intl.DateTimeFormat("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).formatToParts(toDate(iso));
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { day: get("day"), month: get("month"), year: get("year"), weekday: get("weekday") };
};

/** Chiffres romains pour les numéros de page et de chapitre. */
export const roman = (n: number) => {
  const map: [number, string][] = [
    [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"],
  ];
  let out = "";
  for (const [v, s] of map) while (n >= v) { out += s; n -= v; }
  return out;
};

export const coupleNames = `${wedding.couple.partner1} & ${wedding.couple.partner2}`;

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  wedding.venue.mapsQuery,
)}`;

/** Chemin public compatible GitHub Pages (base relative). */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
