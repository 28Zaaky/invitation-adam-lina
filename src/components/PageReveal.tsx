import { createContext, Fragment, useContext, type ReactNode } from "react";
import { motion, useReducedMotion, type Transition } from "framer-motion";

/**
 * État d'apparition d'une page du livre.
 * - play   : la page est la page courante → ses éléments s'animent.
 * - instant: page déjà lue ou face d'une feuille en mouvement → rendu final direct.
 * - after  : attente supplémentaire en secondes (page de droite d'une double page,
 *            qui s'écrit après celle de gauche).
 */
type RevealState = { play: boolean; instant: boolean; after?: number };

/**
 * Rythme global des apparitions sur les pages du livre.
 * Les délais et durées écrits dans les pages sont multipliés par ces facteurs :
 * baisser les valeurs accélère tout, les monter ralentit tout.
 */
export const PACE = { delay: 0.45, duration: 1.15 };

const RevealContext = createContext<RevealState>({ play: true, instant: true });

export function RevealProvider({ value, children }: { value: RevealState; children: ReactNode }) {
  return <RevealContext.Provider value={value}>{children}</RevealContext.Provider>;
}

export function useReveal() {
  const ctx = useContext(RevealContext);
  const reduced = useReducedMotion();
  const instant = ctx.instant || !!reduced;
  const shown = ctx.play || ctx.instant;
  return {
    instant,
    shown,
    state: shown ? "shown" : "hidden",
    initial: instant ? false : ("hidden" as const),
    /** Transition au rythme global ; `ease` facultatif. */
    // courbe douce : départ progressif, arrivée posée (pas d'apparition sèche)
    transition: (delay = 0, duration = 0.9, ease: Transition["ease"] = [0.35, 0.05, 0.2, 1]): Transition =>
      instant
        ? { duration: 0 }
        : {
            delay: delay * PACE.delay + (ctx.after ?? 0),
            duration: duration * PACE.duration,
            ease,
          },
  };
}

type FadeProps = {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: "div" | "p" | "span" | "h2" | "h3" | "li";
};

/** Apparition douce (opacité + léger déplacement). */
export function Fade({ children, delay = 0, y = 6, className, as = "div" }: FadeProps) {
  const r = useReveal();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={r.initial}
      animate={r.state}
      variants={{
        hidden: { opacity: 0, y },
        shown: { opacity: 1, y: 0 },
      }}
      transition={r.transition(delay, 1)}
    >
      {children}
    </Comp>
  );
}

/**
 * Texte « écrit à la plume » : révélation de gauche à droite.
 * Réservé aux lignes courtes (titres, prénoms).
 */
export function Inked({
  children,
  delay = 0,
  duration = 1.6,
  className,
  as = "span",
}: FadeProps & { duration?: number }) {
  const r = useReveal();
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      style={{ display: "inline-block", paddingInline: "0.12em", marginInline: "-0.12em" }}
      initial={r.initial}
      animate={r.state}
      variants={{
        hidden: { clipPath: "inset(-20% 100% -30% 0)", opacity: 0.2 },
        shown: { clipPath: "inset(-20% -2% -30% 0)", opacity: 1 },
      }}
      transition={r.transition(delay, duration, [0.45, 0.1, 0.3, 1])}
    >
      {children}
    </Comp>
  );
}

/** Paragraphe dont les mots apparaissent un à un, comme tracés à l'encre. */
export function Words({
  text,
  delay = 0,
  className,
  as = "p",
  stagger = 0.04,
}: {
  text: string;
  delay?: number;
  className?: string;
  as?: "p" | "h2" | "h3" | "span";
  stagger?: number;
}) {
  const r = useReveal();
  const Comp = motion[as];
  const words = text.split(" ");
  return (
    <Comp className={className}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <motion.span
            style={{ display: "inline-block" }}
            initial={r.initial}
            animate={r.state}
            variants={{
              hidden: { opacity: 0, y: 4 },
              shown: { opacity: 1, y: 0 },
            }}
            transition={r.transition(delay + i * stagger, 0.7)}
          >
            {w}
          </motion.span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Comp>
  );
}
