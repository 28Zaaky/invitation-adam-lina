import { useId, useState, type FormEvent } from "react";
import { wedding } from "../config/wedding";
import { rsvpIsLive, submitRsvp, type RsvpResult } from "../lib/rsvp";
import { Divider } from "./Ornaments";

const T = wedding.texts.rsvp;
const MAX = wedding.rsvp.maxGuests;

/**
 * Carton réponse intégré au faire-part : une famille indique qui sera présent, nom par nom.
 * Aucune animation de transformation ici : la page vit dans le livre incliné en 3D (ordinateur).
 */
export function RsvpForm() {
  const ids = useId();
  const live = rsvpIsLive();
  const [family, setFamily] = useState("");
  const [trap, setTrap] = useState("");
  const [guests, setGuests] = useState<string[]>([""]);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<RsvpResult | null>(null);

  const setCount = (n: number) => {
    const count = Math.min(Math.max(n, 1), MAX);
    setGuests((g) => (count > g.length ? [...g, ...Array(count - g.length).fill("")] : g.slice(0, count)));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSending(true);
    const res = await submitRsvp({ family: family.trim(), guests: guests.map((g) => g.trim()), trap });
    setSending(false);
    setResult(res);
  };

  return (
    <section id="carton-reponse" data-rsvp aria-labelledby={`${ids}-title`} className="rsvp-card relative px-[8%] pb-[8%] pt-[4%] text-left">
      <div className="flex flex-col items-center text-center">
        <Divider className="w-[34%] text-[var(--color-gold)]" />
        <h2 id={`${ids}-title`} className="t-caps m-0 mt-[1.2em] text-[length:max(12px,min(3cqi,2.1cqh))] text-[var(--color-khaki-deep)]">
          {T.title}
        </h2>
        <p className="t-body-s m-0 mt-[0.8em] max-w-[40ch] italic text-[var(--page-muted)]">{T.intro}</p>
      </div>

      {!live && (
        <p className="rsvp-note mt-[1.2em]">
          Formulaire pas encore relié : aucune réponse n'est envoyée ni enregistrée pour le moment.
        </p>
      )}

      {result && result.status !== "error" ? (
        <div className="mt-[1.6em] text-center" role="status">
          <p className="m-0 font-script text-[length:max(24px,min(7cqi,5cqh))] leading-tight text-[var(--color-khaki-deep)]">
            Merci{family.trim() ? `, famille ${family.trim()}` : ""}
          </p>
          <p className="t-body-s m-0 mt-[0.5em]">
            {result.status === "sent"
              ? T.thanks
              : "Formulaire non relié : cette réponse n'a pas été envoyée."}
          </p>
          <ul className="t-body-s m-0 mt-[0.8em] list-none p-0 italic text-[var(--page-muted)]">
            {guests.map((g, i) => (
              <li key={i}>{g}</li>
            ))}
          </ul>
          <button type="button" className="btn-line mt-[1em] text-[var(--color-khaki-deep)]" onClick={() => setResult(null)}>
            Modifier la réponse
          </button>
        </div>
      ) : (
        <form className="rsvp-form mt-[1.4em] grid gap-[1.1em]" onSubmit={onSubmit} data-no-flip>
          {/* piège à robots : invisible pour les invités */}
          <input
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            autoComplete="off"
            name="site"
            value={trap}
            onChange={(e) => setTrap(e.target.value)}
          />
          <div className="field">
            <label htmlFor={`${ids}-family`}>{T.family}</label>
            <input
              id={`${ids}-family`}
              type="text"
              required
              autoComplete="family-name"
              value={family}
              onChange={(e) => setFamily(e.target.value)}
            />
          </div>

          <div className="field">
            <span className="field-label" id={`${ids}-count`}>
              {T.count}
            </span>
            <div className="stepper" role="group" aria-labelledby={`${ids}-count`}>
              <button type="button" onClick={() => setCount(guests.length - 1)} disabled={guests.length <= 1} aria-label="Une personne de moins">
                −
              </button>
              <output aria-live="polite">{guests.length}</output>
              <button type="button" onClick={() => setCount(guests.length + 1)} disabled={guests.length >= MAX} aria-label="Une personne de plus">
                +
              </button>
            </div>
          </div>

          <ol className="m-0 grid list-none gap-[0.7em] p-0">
            {guests.map((g, i) => (
              <li key={i} className="field guest-row">
                <label htmlFor={`${ids}-g${i}`}>
                  {T.person} {i + 1}
                </label>
                <input
                  id={`${ids}-g${i}`}
                  type="text"
                  required
                  autoComplete="off"
                  placeholder={T.personPlaceholder}
                  value={g}
                  onChange={(e) => setGuests((all) => all.map((v, k) => (k === i ? e.target.value : v)))}
                />
              </li>
            ))}
          </ol>

          {result?.status === "error" && (
            <p className="rsvp-note m-0" role="alert">
              L'envoi n'a pas abouti ({result.message}). Vérifiez votre connexion puis réessayez.
            </p>
          )}

          <div className="mt-[0.4em] flex justify-center">
            <button type="submit" className="btn-ink btn-compact" disabled={sending}>
              {sending ? "Envoi…" : T.submit}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
