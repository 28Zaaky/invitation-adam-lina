import { wedding } from "../config/wedding";

/** Adresse de l'API ; en développement, VITE_RSVP_API permet de viser un serveur local. */
export const API = (import.meta.env.VITE_RSVP_API as string | undefined) ?? wedding.rsvp.endpoint;

/** Réponse d'une famille : qui sera présent, nom par nom. */
export type RsvpAnswer = {
  family: string;
  guests: string[];
  /** Champ invisible : rempli uniquement par les robots. */
  trap?: string;
};

export type RsvpResult = { status: "demo" } | { status: "sent" } | { status: "error"; message: string };

export const rsvpIsLive = () => API.trim() !== "";

/** Appel JSON à l'API, avec un message d'erreur lisible. */
export async function call<T>(action: string, init: { body?: unknown; token?: string } = {}): Promise<T> {
  const res = await fetch(`${API}?action=${action}`, {
    method: init.body === undefined ? "GET" : "POST",
    headers: {
      ...(init.body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(init.token ? { "X-Admin-Token": init.token } : {}),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new ApiError(res.status, data.error ?? `Erreur ${res.status}`);
  return data;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/**
 * Envoi de la réponse. Rien n'est envoyé tant que l'API n'est pas configurée :
 * on ne prétend jamais avoir enregistré une réponse.
 */
export async function submitRsvp(answer: RsvpAnswer): Promise<RsvpResult> {
  if (!rsvpIsLive()) return { status: "demo" };
  try {
    await call("rsvp", { body: { famille: answer.family, personnes: answer.guests, site: answer.trap ?? "" } });
    return { status: "sent" };
  } catch (e) {
    // fetch échoue sans réponse (hors ligne, serveur injoignable) : message lisible
    const message = e instanceof ApiError ? e.message : "connexion impossible";
    return { status: "error", message };
  }
}
