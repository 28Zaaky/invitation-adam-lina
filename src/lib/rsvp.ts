import { wedding } from "../config/wedding";

export type RsvpAnswer = {
  name: string;
  attending: "oui" | "non";
  guests: number;
  message: string;
};

export type RsvpResult = { status: "demo" } | { status: "sent" } | { status: "error"; message: string };

export const rsvpIsLive = () => wedding.rsvp.provider !== "demo" && wedding.rsvp.endpoint.trim() !== "";

/**
 * Envoi de la réponse. Aucun service n'est appelé en mode démonstration :
 * on ne prétend jamais avoir enregistré une réponse.
 */
export async function submitRsvp(answer: RsvpAnswer): Promise<RsvpResult> {
  if (!rsvpIsLive()) return { status: "demo" };

  const { provider, endpoint } = wedding.rsvp;
  const payload = {
    nom: answer.name,
    presence: answer.attending === "oui" ? "Présent" : "Absent",
    personnes: answer.attending === "oui" ? answer.guests : 0,
    message: answer.message,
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
    await fetch(endpoint, {
      method: "POST",
      mode: "no-cors",
      body: new URLSearchParams(Object.entries(payload).map(([k, v]) => [k, String(v)])),
    });
    return { status: "sent" };
  } catch (e) {
    return {
      status: "error",
      message: e instanceof Error ? e.message : "Erreur réseau",
    };
  }
}
