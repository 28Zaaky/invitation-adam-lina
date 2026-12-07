import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { wedding } from "../../config/wedding";
import { asset, roman } from "../../lib/format";
import { useBookLayout } from "../../lib/useBookLayout";
import { RsvpDialog } from "../../components/RsvpDialog";
import { Book } from "./Book";
import { BookActionsContext } from "./BookContext";
import { chapters, firstPageOfChapter, pages } from "./pages";
import { useBookEngine } from "./useBookEngine";

type Props = {
  /** Livre déjà ouvert sur cette page (accès direct au faire-part). Sinon : couverture qui s'ouvre. */
  openAt?: number;
};

export function BookScene({ openAt }: Props) {
  const layout = useBookLayout();
  const engine = useBookEngine(layout.spread, pages.length, openAt);
  const reduced = useReducedMotion();
  const gesture = useRef<{
    x: number;
    y: number;
    id: number;
    dir: 1 | -1 | 0;
    progress: number;
    vx: number;
    lastX: number;
    lastT: number;
  } | null>(null);
  const [hintDone, setHintDone] = useState(false);
  const [rsvpOpen, setRsvpOpen] = useState(false);

  // double page : la page de gauche peut être la page de garde (-1)
  const chapter = engine.opened ? pages[Math.max(0, engine.current)].chapter : 0;
  const pointerTilt = useMemo(
    () => layout.spread && !reduced && window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    [layout.spread, reduced],
  );

  /* Les photos du livre se téléchargent dès l'arrivée du livre,
     pour être prêtes avant qu'on tourne les pages. */
  useEffect(() => {
    Object.values(wedding.photos).forEach((p) => {
      const img = new Image();
      img.decoding = "async";
      img.src = asset(p.src);
    });
  }, []);

  /* Le livre se pose sur le bureau, puis s'ouvre de lui-même. */
  useEffect(() => {
    // Téléphone : c'est l'invité qui ouvre la couverture du doigt.
    if (openAt !== undefined || !layout.spread) return;
    const t = window.setTimeout(() => engine.open(0), reduced ? 100 : 900);
    return () => window.clearTimeout(t);
  }, []); // une seule fois, à l'arrivée du livre

  /* Ambiance lumineuse propre à chaque chapitre. */
  useEffect(() => {
    document.documentElement.style.setProperty("--stage-light", String(chapters[chapter].light));
  }, [chapter]);

  /* Clavier */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (rsvpOpen || e.altKey || e.ctrlKey || e.metaKey) return;
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight" || e.key === "PageDown") engine.next();
      else if (e.key === "ArrowLeft" || e.key === "PageUp") engine.prev();
      else if (e.key === "Home") engine.goTo(0);
      else if (e.key === "End") engine.goTo(pages.length - 1);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [engine, rsvpOpen]);

  /* Indication « glissez » sur téléphone : disparaît à la première page tournée. */
  useEffect(() => {
    if (engine.current > 0 || (engine.flip && engine.opened)) setHintDone(true);
  }, [engine.current, engine.flip, engine.opened]);

  /* Glissement assisté (doigt ou souris, téléphone comme ordinateur).
     La feuille suit le geste ; dès qu'il est franc (12 % de page ou petit coup sec),
     elle termine seule. Un geste trop court la laisse retomber.
     Le suivi passe par la fenêtre : il continue même si l'élément touché
     disparaît pendant le geste (la page passe dans la feuille qui tourne). */
  const live = useRef({ engine, layout });
  live.current = { engine, layout };

  const onPointerDown = (e: PointerEvent) => {
    if (gesture.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    const g = { x: e.clientX, y: e.clientY, id: e.pointerId, dir: 0 as 1 | -1 | 0, progress: 0, vx: 0, lastX: e.clientX, lastT: e.timeStamp };
    gesture.current = g;

    const progressOf = (ev: globalThis.PointerEvent) =>
      (g.dir === 1 ? g.x - ev.clientX : ev.clientX - g.x) / live.current.layout.pageW;

    const onMove = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== g.id) return;
      const dx = ev.clientX - g.x;
      const dy = ev.clientY - g.y;
      if (g.dir === 0) {
        if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) return finish(); // défilement vertical
        if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        const dir = dx < 0 ? 1 : -1;
        if (!live.current.engine.beginDrag(dir)) return finish();
        g.dir = dir;
        document.body.style.userSelect = "none";
      }
      if (ev.cancelable) ev.preventDefault();
      const dt = Math.max(1, ev.timeStamp - g.lastT);
      g.vx = 0.6 * ((ev.clientX - g.lastX) / dt) + 0.4 * g.vx;
      g.lastX = ev.clientX;
      g.lastT = ev.timeStamp;
      g.progress = progressOf(ev);
      live.current.engine.dragTo(g.progress);
    };

    const release = (commit: boolean) => {
      live.current.engine.endDrag(commit);
      document.body.style.userSelect = "";
    };

    const onUp = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== g.id) return;
      if (g.dir !== 0) {
        g.progress = progressOf(ev);
        const flick = -g.dir * g.vx; // vitesse dans le sens du geste (px/ms)
        release(g.progress >= 0.12 || (flick > 0.35 && g.progress > 0.03));
      }
      finish();
    };

    // Geste interrompu par l'appareil : on conclut d'après la dernière position.
    const onCancel = (ev: globalThis.PointerEvent) => {
      if (ev.pointerId !== g.id) return;
      if (g.dir !== 0) release(g.progress >= 0.12);
      finish();
    };

    function finish() {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      gesture.current = null;
    }

    window.addEventListener("pointermove", onMove, { passive: false });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
  };

  /* Pavé tactile (glissement horizontal à deux doigts) : une page par geste.
     L'inertie du pavé continue d'envoyer des événements : on les ignore
     jusqu'à un court silence. */
  const wheel = useRef({ acc: 0, spent: false, timer: 0 });
  const onWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    const w = wheel.current;
    window.clearTimeout(w.timer);
    w.timer = window.setTimeout(() => {
      w.acc = 0;
      w.spent = false;
    }, 220);
    if (w.spent) return;
    w.acc += e.deltaX;
    if (Math.abs(w.acc) < 40) return;
    w.spent = true;
    if (w.acc > 0) engine.next();
    else engine.prev();
  };

  const visibleLabel = engine.opened
    ? pages
        .slice(Math.max(0, engine.current), engine.current + (layout.spread ? 2 : 1))
        .map((p) => p.label)
        .join(" · ")
    : "Couverture du livre";

  const actions = useMemo(
    () => ({
      goToChapter: (c: number) => engine.goTo(firstPageOfChapter(c)),
      next: engine.next,
      openRsvp: () => setRsvpOpen(true),
    }),
    [engine],
  );

  return (
    <BookActionsContext.Provider value={actions}>
      <motion.section
        aria-label="Le livre de notre histoire"
        className="absolute inset-0 flex flex-col items-center"
        style={{ paddingTop: layout.topH, touchAction: "none" }}
        onPointerDown={onPointerDown}
        onWheel={onWheel}
      >
        <div className="flex w-full flex-1 items-center justify-center">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 60, scale: 0.94, rotateX: 18 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformPerspective: 1600 }}
          >
            <Book layout={layout} engine={engine} pointerTilt={pointerTilt} />
          </motion.div>
        </div>

        <BookNav
          engine={engine}
          chapter={chapter}
          navH={layout.navH}
          safeBottom={layout.safeBottom}
          hint={layout.spread ? null : !engine.opened ? "Glissez pour ouvrir le livre" : !hintDone ? "Glissez pour tourner la page" : null}
        />

        <p className="sr-only" aria-live="polite">
          {visibleLabel}
        </p>
      </motion.section>

      <RsvpDialog open={rsvpOpen} onClose={() => setRsvpOpen(false)} />
    </BookActionsContext.Provider>
  );
}

/* ── Navigation discrète sous le livre ────────────────────────────────── */
function BookNav({
  engine,
  chapter,
  navH,
  safeBottom,
  hint,
}: {
  engine: ReturnType<typeof useBookEngine>;
  chapter: number;
  navH: number;
  safeBottom: number;
  hint: string | null;
}) {
  return (
    <motion.nav
      aria-label="Navigation dans le livre"
      className="flex w-full max-w-[680px] items-center justify-between gap-3 px-4"
      style={{ height: navH, paddingBottom: safeBottom }}
      initial={{ opacity: 0 }}
      animate={{ opacity: engine.opened ? 1 : 0.6 }}
      transition={{ duration: 0.8, delay: 0.4 }}
    >
      <button type="button" className="nav-btn shrink-0" onClick={engine.prev} disabled={!engine.canPrev} aria-label="Page précédente">
        <Arrow dir={-1} />
      </button>

      <div className="flex min-w-0 flex-1 flex-col items-center gap-2">
        {hint ? (
          <motion.p
            key={hint}
            className="m-0 flex items-center gap-2 truncate font-display text-[1.02rem] italic text-[var(--color-khaki-deep)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
          >
            <motion.span
              aria-hidden
              className="inline-block not-italic"
              animate={{ x: [6, -8, 6] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            >
              ←
            </motion.span>
            {hint}
          </motion.p>
        ) : (
          <motion.p
            key="chapter"
            className="m-0 truncate font-display text-[1.02rem] italic text-[var(--color-khaki-deep)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
          >
            {/* le sommaire n'est pas numéroté : I, II comme dans la table */}
            {chapter > 0 && (
              <>
                <span className="not-italic tracking-[0.18em] text-[0.72rem] uppercase opacity-70">
                  {roman(chapter).toUpperCase()}
                </span>
                <span className="mx-2 opacity-40">·</span>
              </>
            )}
            {chapters[chapter].title}
          </motion.p>
        )}
        <ol className="m-0 flex list-none items-center gap-1.5 p-0" aria-label="Chapitres">
          {chapters.map((c, i) => (
            <li key={c.title}>
              <button
                type="button"
                onClick={() => engine.goTo(firstPageOfChapter(i))}
                aria-label={c.title}
                aria-current={i === chapter ? "step" : undefined}
                className="group flex h-8 items-center px-0.5"
              >
                <span
                  className="block h-px transition-all duration-500"
                  style={{
                    width: i === chapter ? 30 : 14,
                    background: i <= chapter ? "var(--color-khaki-deep)" : "rgb(93 97 67 / 0.25)",
                  }}
                />
              </button>
            </li>
          ))}
        </ol>
      </div>

      <button type="button" className="nav-btn shrink-0" onClick={engine.next} disabled={!engine.canNext} aria-label={engine.opened ? "Page suivante" : "Ouvrir le livre"}>
        <Arrow dir={1} />
      </button>
    </motion.nav>
  );
}

function Arrow({ dir }: { dir: 1 | -1 }) {
  return (
    <svg width="20" height="12" viewBox="0 0 20 12" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden style={{ transform: dir === -1 ? "scaleX(-1)" : undefined }}>
      <path d="M1 6 H18 M13 1 L18 6 L13 11" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
