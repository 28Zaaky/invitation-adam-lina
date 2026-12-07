import { useCallback, useRef, useState } from "react";
import { animate, useMotionValue, useReducedMotion } from "framer-motion";

export type Flip =
  | { kind: "cover" }
  | { kind: "page"; dir: 1 | -1; from: number; to: number };

const EASE_PAGE: [number, number, number, number] = [0.6, 0.02, 0.3, 1];
const EASE_COVER: [number, number, number, number] = [0.55, 0, 0.25, 1];

/**
 * Mécanique du livre : position courante, feuille en mouvement, angle animé.
 * `pos` est l'index de la première page visible. En double page, la page 0
 * est à droite, face à la page de garde : la page de gauche est donc -1, 1, 3…
 */
/** `openAt` : livre déjà ouvert sur cette page (accès direct à l'invitation). */
export function useBookEngine(spread: boolean, total: number, openAt?: number) {
  const reduced = useReducedMotion();
  const [opened, setOpened] = useState(openAt !== undefined);
  const [pos, setPos] = useState(openAt ?? 0);
  const [flip, setFlip] = useState<Flip | null>(null);
  const angle = useMotionValue(0);
  const visited = useRef(new Set<number>());
  const busy = useRef(false);
  /** Fin de la dernière page tournée : court temps mort pour ne pas en enchaîner deux. */
  const settledAt = useRef(0);
  const COOLDOWN = 300;
  const locked = () => busy.current || performance.now() - settledAt.current < COOLDOWN;
  const settle = () => {
    busy.current = false;
    settledAt.current = performance.now();
  };

  const norm = useCallback((p: number) => (spread ? p - ((p + 1) % 2) : p), [spread]);
  const current = norm(pos);
  const first = norm(0);
  const last = norm(total - 1);
  const step = spread ? 2 : 1;

  const open = useCallback(
    (target = 0) => {
      if (busy.current) return;
      busy.current = true;
      setPos(target);
      setFlip({ kind: "cover" });
      angle.set(0);
      animate(angle, -180, { duration: reduced ? 0 : 1.7, ease: EASE_COVER }).then(() => {
        setOpened(true);
        setFlip(null);
        angle.set(0);
        settle();
      });
    },
    [angle, reduced],
  );

  const goTo = useCallback(
    (raw: number) => {
      const target = Math.min(Math.max(norm(raw), first), last);
      if (!opened) return open(target);
      if (locked() || target === current) return;
      busy.current = true;
      const dir = target > current ? 1 : -1;
      visited.current.add(current);
      if (spread) visited.current.add(current + 1);
      setFlip({ kind: "page", dir, from: current, to: target });
      if (!spread) navigator.vibrate?.(8);
      angle.set(dir === 1 ? 0 : -180);
      const duration = reduced ? 0 : spread ? 1.15 : 1.3;
      animate(angle, dir === 1 ? -180 : 0, { duration, ease: EASE_PAGE }).then(() => {
        setPos(target);
        setFlip(null);
        angle.set(0);
        settle();
      });
    },
    [norm, first, last, opened, open, current, angle, reduced, spread],
  );

  /* ── Page tournée au doigt (page simple, téléphone) ──────────────────
     La feuille suit le doigt ; au relâcher, elle finit de tourner ou
     retombe à sa place. */
  const drag = useRef<{ dir: 1 | -1; to: number; cover: boolean } | null>(null);
  const lastDragEnd = useRef(0);

  const beginDrag = useCallback(
    (dir: 1 | -1) => {
      if (locked()) return false;
      // livre fermé : on soulève la couverture
      if (!opened) {
        if (dir !== 1) return false;
        busy.current = true;
        drag.current = { dir, to: current, cover: true };
        setFlip({ kind: "cover" });
        angle.set(0);
        return true;
      }
      const to = current + dir * step;
      if (to < first || to > last) return false;
      busy.current = true;
      drag.current = { dir, to, cover: false };
      setFlip({ kind: "page", dir, from: current, to });
      angle.set(dir === 1 ? 0 : -180);
      return true;
    },
    [opened, current, step, first, last, angle],
  );

  /** progress : 0 (page à plat) → 1 (page entièrement tournée). */
  const dragTo = useCallback(
    (progress: number) => {
      const d = drag.current;
      if (!d) return;
      const p = Math.min(Math.max(progress, 0), 1);
      const target = d.dir === 1 ? -180 * p : -180 * (1 - p);
      // La feuille suit le geste avec une légère souplesse.
      if (reduced) angle.set(target);
      else animate(angle, target, { type: "spring", stiffness: 320, damping: 34, mass: 0.8 });
    },
    [angle, reduced],
  );

  const endDrag = useCallback(
    (commit: boolean) => {
      const d = drag.current;
      if (!d) return;
      drag.current = null;
      lastDragEnd.current = performance.now();
      const done = d.dir === 1 ? -180 : 0;
      const start = d.dir === 1 ? 0 : -180;
      const target = commit ? done : start;
      if (commit && !d.cover) {
        visited.current.add(current);
        navigator.vibrate?.(8);
      }
      // Fin assistée : la page termine seule son mouvement et se pose sans rebond.
      animate(
        angle,
        target,
        reduced
          ? { duration: 0 }
          : { type: "spring", stiffness: 60, damping: 17, mass: 1.1, restDelta: 0.5, restSpeed: 2 },
      ).then(() => {
        if (commit && d.cover) setOpened(true);
        else if (commit) setPos(d.to);
        setFlip(null);
        angle.set(0);
        settle();
      });
    },
    [angle, current, reduced],
  );

  /** Évite qu'un toucher de fin de glissement soit pris pour un clic. */
  const justDragged = () => performance.now() - lastDragEnd.current < 350;

  const next = useCallback(
    () => (opened ? goTo(current + step) : open(current)),
    [goTo, open, opened, current, step],
  );
  const prev = useCallback(() => goTo(current - step), [goTo, current, step]);

  return {
    opened,
    current,
    flip,
    angle,
    visited: visited.current,
    open,
    goTo,
    next,
    prev,
    beginDrag,
    dragTo,
    endDrag,
    justDragged,
    canPrev: opened && current > first,
    canNext: !opened || current < last,
    last,
  };
}

export type BookEngine = ReturnType<typeof useBookEngine>;
