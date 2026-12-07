import { wedding } from "../config/wedding";

const toDate = (iso: string) => new Date(`${iso}T12:00:00Z`);

/** « 15:00 » → « 15 h 00 » */
export const formatTime = (hhmm: string) => {
  const [h, m] = hhmm.split(":");
  return `${Number(h)} h ${m}`;
};

/** « 2027-04-01 » → { day: "1", month: "avril", year: "2027", weekday: "jeudi" } */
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

/** Chemin public compatible GitHub Pages (base relative). */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
