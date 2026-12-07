import { motion } from "framer-motion";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { wedding } from "../config/wedding";
import { coupleNames } from "../lib/format";
import { rsvpIsLive, submitRsvp, type RsvpAnswer, type RsvpResult } from "../lib/rsvp";
import { Divider } from "./Ornaments";

type Props = { open: boolean; onClose: () => void };

export function RsvpDialog({ open, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [attending, setAttending] = useState<"oui" | "non">("oui");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<(RsvpResult & { name: string }) | null>(null);
  const live = rsvpIsLive();
  const ids = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      setResult(null);
      d.showModal();
    }
    if (!open && d.open) d.close();
  }, [open]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const answer: RsvpAnswer = {
      name: String(data.get("name") ?? "").trim(),
      attending,
      guests: Number(data.get("guests") ?? 1),
      message: String(data.get("message") ?? "").trim(),
    };
    setSending(true);
    const res = await submitRsvp(answer);
    setSending(false);
    setResult({ ...res, name: answer.name });
  };

  return (
    <dialog
      ref={ref}
      className="rsvp-dialog"
      aria-labelledby={`${ids}-title`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      {/* la boîte de dialogue défile elle-même : rien n'est coupé, même clavier ouvert */}
      <div className="rsvp-scrim flex min-h-full items-center justify-center" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <motion.div
          className="paper relative w-full max-w-[520px] px-5 py-8 shadow-[0_30px_80px_-20px_rgb(50_45_25/0.55)] sm:px-10"
          initial={{ opacity: 0, y: 24, rotate: -0.6 }}
          animate={open ? { opacity: 1, y: 0, rotate: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div aria-hidden className="pointer-events-none absolute inset-3 border border-[var(--color-gold)]/60" />
          <button
            type="button"
            onClick={onClose}
            className="absolute right-1 top-1 z-10 flex h-11 w-11 items-center justify-center text-2xl text-[var(--page-muted)] hover:text-[var(--page-ink)]"
            aria-label="Fermer"
          >
            ×
          </button>

          <header className="relative text-center">
            <p className="t-caps m-0 text-[0.72rem] text-[var(--page-muted)]">Carton réponse</p>
            <h2
              id={`${ids}-title`}
              className="m-0 mt-1 font-script font-normal leading-tight text-[var(--color-khaki-deep)]"
              style={{ fontSize: "clamp(1.9rem, 10vw, 2.6rem)" }}
            >
              {coupleNames}
            </h2>
            <Divider className="mx-auto mt-2 w-40 text-[var(--color-gold)]" />
          </header>

          {!live && (
            <p className="relative mx-auto mt-5 max-w-[40ch] border border-dashed border-[var(--color-gold)] px-4 py-3 text-center text-[0.92rem] italic text-[var(--page-muted)]">
              Formulaire de démonstration : aucune réponse n'est envoyée ni enregistrée pour le moment.
            </p>
          )}

          {result ? (
            <div className="relative mt-8 text-center text-[var(--page-ink)]" role="status">
              {result.status === "sent" && (
                <p className="text-lg">
                  Merci{result.name ? ` ${result.name}` : ""}, votre réponse a bien été transmise à {coupleNames}.
                </p>
              )}
              {result.status === "demo" && (
                <p className="text-lg">
                  Merci{result.name ? ` ${result.name}` : ""}. Ceci est une démonstration : votre réponse <strong>n'a pas été envoyée</strong>. Une fois le
                  formulaire relié à un service, elle parviendra directement aux mariés.
                </p>
              )}
              {result.status === "error" && (
                <p className="text-lg">
                  L'envoi n'a pas abouti ({result.message}). Vérifiez votre connexion puis réessayez.
                </p>
              )}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
                {result.status === "error" && (
                  <button type="button" className="btn-line text-[var(--page-ink)]" onClick={() => setResult(null)}>
                    Réessayer
                  </button>
                )}
                <button type="button" className="btn-ink" onClick={onClose}>
                  Revenir au livre
                </button>
              </div>
            </div>
          ) : (
            <form className="relative mt-6 grid gap-5 text-[var(--page-ink)]" onSubmit={onSubmit}>
              <div className="field">
                <label htmlFor={`${ids}-name`}>Nom et prénom</label>
                <input id={`${ids}-name`} name="name" type="text" required autoComplete="name" />
              </div>

              <fieldset className="field m-0 min-w-0 border-0 p-0">
                <legend>Serez-vous des nôtres ?</legend>
                <div className="mt-1 grid gap-2">
                  {(
                    [
                      ["oui", "Avec joie, je serai présent·e"],
                      ["non", "À regret, je ne pourrai pas venir"],
                    ] as const
                  ).map(([value, label]) => (
                    <label
                      key={value}
                      className="flex min-h-11 cursor-pointer items-center gap-3 py-1 text-[1.02rem] leading-snug normal-case tracking-normal text-[var(--page-ink)]"
                      style={{ fontFamily: "var(--font-body)", fontWeight: 400, letterSpacing: 0, marginBottom: 0 }}
                    >
                      <input
                        type="radio"
                        name="attending"
                        value={value}
                        checked={attending === value}
                        onChange={() => setAttending(value)}
                        className="h-5 w-5 shrink-0 accent-[var(--color-khaki-deep)]"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>

              {attending === "oui" && (
                <div className="field">
                  <label htmlFor={`${ids}-guests`}>Nombre de personnes</label>
                  <input
                    id={`${ids}-guests`}
                    name="guests"
                    type="number"
                    min={1}
                    max={wedding.rsvp.maxGuests}
                    defaultValue={1}
                    inputMode="numeric"
                    required
                  />
                </div>
              )}

              <div className="field">
                <label htmlFor={`${ids}-message`}>Un mot pour les mariés (facultatif)</label>
                <textarea id={`${ids}-message`} name="message" rows={3} />
              </div>

              <div className="mt-2 flex justify-center">
                <button type="submit" className="btn-ink w-full sm:w-auto" disabled={sending}>
                  {sending ? "Envoi…" : live ? "Envoyer ma réponse" : "Essayer la démonstration"}
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </dialog>
  );
}
