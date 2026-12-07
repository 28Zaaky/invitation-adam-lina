import { wedding } from "../config/wedding";

/** Réponse d'une famille : qui sera présent, nom par nom. */
export type RsvpAnswer = {
  family: string;
  guests: string[];
};

export type RsvpResult = { status: "demo" } | { status: "sent" } | { status: "error"; message: string };

export const rsvpIsLive = () => wedding.rsvp.provider !== "demo" && wedding.rsvp.endpoint.trim() !== "";

/**
 * Envoi de la réponse. Aucun service n'est appelé tant que rien n'est configuré :
 * on ne prétend jamais avoir enregistré une réponse.
 */
export async function submitRsvp(answer: RsvpAnswer): Promise<RsvpResult> {
  if (!rsvpIsLive()) return { status: "demo" };

  const { provider, endpoint } = wedding.rsvp;
  const payload = {
    famille: answer.family,
    nombre: String(answer.guests.length),
    personnes: answer.guests.join("\n"),
  };

  try {
    if (provider === "formspree") {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Réponse ${res.status}`);
      return { status: "sent" };
    }

    // Google Apps Script : le service ne renvoie pas d'en-têtes CORS,
    // la requête part en mode "no-cors" (réponse illisible mais bien reçue).
    await fetch(endpoint, { method: "POST", mode: "no-cors", body: new URLSearchParams(payload) });
    return { status: "sent" };
  } catch (e) {
    return { status: "error", message: e instanceof Error ? e.message : "Erreur réseau" };
  }
}
