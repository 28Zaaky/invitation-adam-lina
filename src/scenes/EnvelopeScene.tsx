import { motion, useAnimate, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { wedding } from "../config/wedding";
import { coupleNames } from "../lib/format";
import { Corner, Divider, Rosette, Sprig } from "../components/Ornaments";
import { RevealProvider } from "../components/PageReveal";
import { WaxSeal } from "../components/WaxSeal";

type Phase = "closed" | "opening" | "letter";
type Props = { onOpenBook: () => void; onSkip: () => void };

const T = wedding.texts;
/** Papier de l'enveloppe, un ton plus beige que la lettre. */
const ENVELOPE = "#efe3cb";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function useViewport() {
  const [vp, setVp] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => {
    const on = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return vp;
}

export function EnvelopeScene({ onOpenBook, onSkip }: Props) {
  const vp = useViewport();
  const reduced = useReducedMotion();
  const [scope, animate] = useAnimate();
  const [phase, setPhase] = useState<Phase>("closed");
  const [broken, setBroken] = useState(false);
  const flapRef = useRef<HTMLDivElement>(null);
  const letterRef = useRef<HTMLDivElement>(null);
  const touch = useMemo(() => window.matchMedia("(pointer: coarse)").matches, []);

  /* Géométrie : tout est dérivé de la taille de l'écran. */
  const g = useMemo(() => {
    const W = Math.round(Math.min(vp.w * 0.9, 540, vp.h * 0.7));
    const EH = Math.round(W * 0.68);
    const LW = Math.round(W * 0.9);
    const LH = Math.round(EH * 0.9);
    const left = (vp.w - W) / 2;
    const top = Math.round(vp.h * 0.54 - EH / 2);
    const letterTop = top + Math.round(EH * 0.05);
    const font = Math.max(12.5, Math.min(19, LW / 21.5));
    return { W, EH, LW, LH, left, top, letterTop, font, seal: Math.max(64, Math.round(W * 0.21)) };
  }, [vp]);

  const open = async () => {
    if (phase !== "closed") return;
    setBroken(true);
    setPhase("opening");
    const k = reduced ? 0 : 1;
    const ease = [0.45, 0.05, 0.25, 1] as const;

    await wait(280 * k);
    // 1. Le rabat se soulève ; passé la verticale, il passe derrière la lettre.
    animate(".flap-shadow", { opacity: 0 }, { duration: 0.2 * k });
    await animate(".flap", { rotateX: 90 }, { duration: 0.28 * k, ease: "easeIn" });
    if (flapRef.current) flapRef.current.style.zIndex = "1";
    await animate(".flap", { rotateX: 180 }, { duration: 0.32 * k, ease: "easeOut" });

    // 2. La lettre sort de l'enveloppe ; la caméra accompagne le mouvement.
    const needed = g.LH + g.EH * 0.05 + 10;
    const rise = Math.min(needed * 0.6, g.letterTop - 20);
    const sink = needed - rise;
    await Promise.all([
      animate(".letter", { y: -rise }, { duration: 0.75 * k, ease }),
      animate(".env-part", { y: sink }, { duration: 0.75 * k, ease }),
    ]);

    // 3. L'enveloppe s'éloigne, la lettre vient au centre et se déplie.
    if (letterRef.current) letterRef.current.style.zIndex = "30";
    const finalY = (vp.h - 2 * g.LH) / 2 - g.letterTop;
    animate(".env-part", { y: vp.h * 0.8, opacity: 0 }, { duration: 0.7 * k, ease: [0.5, 0, 0.75, 0] });
    // la lettre se déplie pendant qu'elle rejoint le centre
    animate(".letter", { y: finalY, scale: 1 }, { duration: 0.75 * k, ease });
    await wait(300 * k);
    await animate(".fold", { rotateX: 0 }, { duration: 0.65 * k, ease: [0.3, 0.1, 0.2, 1] });
    setPhase("letter");
  };

  const linerBg =
    "radial-gradient(circle, rgb(228 207 152 / 0.55) 1px, transparent 1.6px) 0 0 / 14px 14px, radial-gradient(circle, rgb(228 207 152 / 0.3) 1px, transparent 1.6px) 7px 7px / 14px 14px, #8d8f68";

  return (
    <RevealProvider value={{ play: true, instant: !!reduced }}>
      <motion.section
        ref={scope}
        aria-label="Enveloppe"
        className="absolute inset-0"
        style={{ perspective: 1400 }}
        exit={{ opacity: 0, transition: { duration: 0.9 } }}
      >
        {/* En-tête */}
        <motion.header
          className="absolute inset-x-0 flex flex-col items-center px-6 text-center"
          style={{ bottom: vp.h - g.top + Math.min(36, vp.h * 0.04) }}
          initial={{ opacity: 0, y: 10 }}
          animate={phase === "closed" ? { opacity: 1, y: 0 } : { opacity: 0, y: -16 }}
          transition={{ duration: phase === "closed" ? 1.6 : 0.6, delay: phase === "closed" ? 0.3 : 0 }}
        >
          <h1 className="m-0 font-script font-normal leading-none text-[var(--color-khaki-deep)]" style={{ fontSize: "clamp(2.8rem, min(11vw, 8.5vh), 5.4rem)" }}>
            {coupleNames}
          </h1>
          <p className="m-0 mt-[0.6em] font-display italic text-[var(--color-khaki-deep)]" style={{ fontSize: "clamp(1.05rem, 2.4vh, 1.4rem)" }}>
            {T.envelope.tagline}
          </p>
        </motion.header>

        {/* Rameaux posés sur le bureau */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute text-[var(--color-khaki)]"
          style={{ left: g.left - g.W * 0.2, top: g.top - g.EH * 0.18, width: g.W * 0.5, opacity: 0.55 }}
          animate={phase === "closed" ? { rotate: [-1, 1, -1] } : { opacity: 0 }}
          transition={phase === "closed" ? { duration: 9, repeat: Infinity, ease: "easeInOut" } : { duration: 0.6 }}
        >
          <Sprig length={220} bend={0.18} leaves={9} berries delay={0.6} style={{ transform: "rotate(200deg)" }} />
        </motion.div>
        <motion.div
          aria-hidden
          className="pointer-events-none absolute text-[var(--color-khaki)]"
          style={{ left: g.left + g.W * 0.72, top: g.top + g.EH * 0.78, width: g.W * 0.48, opacity: 0.5 }}
          animate={phase === "closed" ? { rotate: [1, -1, 1] } : { opacity: 0 }}
          transition={phase === "closed" ? { duration: 10, repeat: Infinity, ease: "easeInOut" } : { duration: 0.6 }}
        >
          <Sprig length={200} bend={-0.16} leaves={8} delay={1} style={{ transform: "rotate(18deg)" }} />
        </motion.div>

        {/* Ombre de l'enveloppe */}
        <div
          aria-hidden
          className="env-part pointer-events-none absolute"
          style={{
            left: g.left - 20,
            top: g.top + 14,
            width: g.W + 40,
            height: g.EH + 30,
            background: "radial-gradient(closest-side, rgb(70 55 30 / 0.5), rgb(70 55 30 / 0.2) 60%, transparent)",
          }}
        />

        {/* Dos de l'enveloppe + doublure */}
        <div className="env-part paper absolute" style={{ left: g.left, top: g.top, width: g.W, height: g.EH, zIndex: 1, borderRadius: 3, backgroundColor: ENVELOPE }}>
          <div className="absolute inset-x-[3%] top-[3%] h-[70%]" style={{ background: linerBg, clipPath: "polygon(0 0, 100% 0, 100% 100%, 50% 70%, 0 100%)" }} />
          <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgb(60 40 20 / 0.25), transparent 50%)" }} />
        </div>

        {/* Lettre */}
        <div
          ref={letterRef}
          className="letter absolute"
          style={{
            left: g.left + (g.W - g.LW) / 2,
            top: g.letterTop,
            width: g.LW,
            height: g.LH * 2,
            zIndex: 2,
            perspective: 1200,
            // pliée, la lettre déborde (invisible) sous l'enveloppe : elle ne doit pas capter les clics
            pointerEvents: phase === "letter" ? "auto" : "none",
          }}
        >
          <Letter g={g} phase={phase} onOpenBook={onOpenBook} />
        </div>

        {/* Poche avant */}
        <div className="env-part pointer-events-none absolute" style={{ left: g.left, top: g.top, width: g.W, height: g.EH, zIndex: 3 }} aria-hidden>
          <div
            className="paper absolute inset-0"
            style={{ clipPath: "polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%)", borderRadius: 3, backgroundColor: ENVELOPE }}
          />
          <svg viewBox="0 0 100 68" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <defs>
              <linearGradient id="env-side" x1="0" x2="1">
                <stop offset="0" stopColor="#5a3e22" stopOpacity="0.16" />
                <stop offset="1" stopColor="#5a3e22" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d="M0 0 L50 36.7 L0 68 Z" fill="url(#env-side)" />
            <path d="M100 0 L50 36.7 L100 68 Z" fill="url(#env-side)" transform="translate(100 0) scale(-1 1)" />
            <path d="M0 68 L50 36.7 L100 68" fill="none" stroke="#8c6f4a" strokeOpacity="0.35" strokeWidth="0.25" vectorEffect="non-scaling-stroke" />
            <path d="M0 0 L50 36.7 L100 0" fill="none" stroke="#fff6e4" strokeOpacity="0.5" strokeWidth="0.3" vectorEffect="non-scaling-stroke" />
          </svg>
        </div>

        {/* Ombre portée du rabat */}
        <div className="flap-shadow env-part pointer-events-none absolute" style={{ left: g.left, top: g.top + 3, width: g.W, height: g.EH * 0.62, zIndex: 3 }} aria-hidden>
          <div className="h-full w-full" style={{ background: "linear-gradient(180deg, transparent 60%, rgb(50 30 10 / 0.28))", clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
        </div>

        {/* Rabat */}
        <div
          ref={flapRef}
          className="flap env-part preserve-3d pointer-events-none absolute"
          style={{ left: g.left, top: g.top, width: g.W, height: g.EH * 0.6, zIndex: 4, transformOrigin: "50% 0%" }}
          aria-hidden
        >
          <div className="face paper" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)", backgroundColor: ENVELOPE }}>
            <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgb(255 250 240 / 0.25), rgb(90 60 30 / 0.12))" }} />
          </div>
          <div className="face face-back" style={{ background: linerBg, clipPath: "polygon(50% 0, 100% 100%, 0 100%)" }} />
        </div>

        {/* Sceau */}
        <div
          className="env-part absolute"
          style={{ left: g.left + g.W / 2 - g.seal / 2, top: g.top + g.EH * 0.6 - g.seal / 2, zIndex: 5 }}
        >
          <WaxSeal size={g.seal} broken={broken} onBreak={open} />
        </div>

        {/* Indication + accès direct */}
        <motion.div
          className="absolute inset-x-0 flex flex-col items-center gap-3 px-6 text-center"
          style={{ top: g.top + g.EH + Math.min(40, vp.h * 0.045), zIndex: 6 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === "closed" ? 1 : 0 }}
          transition={{ duration: 1, delay: phase === "closed" ? 1.4 : 0 }}
        >
          <p className="t-caps m-0 text-[0.7rem] text-[var(--color-khaki-deep)]" style={{ letterSpacing: "0.24em" }}>
            {touch ? T.envelope.hintTouch : T.envelope.hint}
          </p>
          {phase === "closed" && (
            <button type="button" onClick={onSkip} className="min-h-11 font-display text-[0.95rem] italic text-[var(--color-ink)]/80 underline decoration-[var(--color-gold)]/60 underline-offset-4 transition-colors hover:text-[var(--color-ink)]">
              Accéder directement à l'invitation
            </button>
          )}
        </motion.div>

        {wedding.isDemo && phase === "closed" && (
          <p style={{ bottom: "calc(12px + env(safe-area-inset-bottom))" }} className="absolute inset-x-0 m-0 px-6 text-center text-[0.72rem] italic text-[var(--color-ink)]/45">
            {wedding.demoNotice}
          </p>
        )}
      </motion.section>
    </RevealProvider>
  );
}

/* ── La lettre pliée en deux ──────────────────────────────────────────── */

/** Bord frangé d'un papier coton : contour légèrement irrégulier, calculé une fois.
    Le côté du pli reste droit. */
function deckle(fold: "top" | "bottom", seed: number) {
  let n = seed;
  const rnd = () => ((n = (n * 9301 + 49297) % 233280) / 233280);
  const j = () => (rnd() * 0.55).toFixed(2); // retrait vers l'intérieur, en %
  const pts: string[] = [];
  const steps = 40;
  // haut (gauche → droite)
  for (let k = 0; k <= steps; k++) pts.push(`${(k * 100) / steps}% ${fold === "top" ? 0 : j()}%`);
  // droite (haut → bas)
  for (let k = 1; k < steps; k++) pts.push(`calc(100% - ${j()}%) ${(k * 100) / steps}%`);
  // bas (droite → gauche)
  for (let k = steps; k >= 0; k--) pts.push(`${(k * 100) / steps}% ${fold === "bottom" ? "100%" : `calc(100% - ${j()}%)`}`);
  // gauche (bas → haut)
  for (let k = steps - 1; k > 0; k--) pts.push(`${j()}% ${(k * 100) / steps}%`);
  return `polygon(${pts.join(", ")})`;
}

const LETTER_TOP = deckle("bottom", 7);
const LETTER_BOTTOM = deckle("top", 31);

function Letter({
  g,
  phase,
  onOpenBook,
}: {
  g: { LW: number; LH: number; font: number };
  phase: Phase;
  onOpenBook: () => void;
}) {
  const T2 = T.letter;
  const ready = phase === "letter";
  const ctaRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (ready) ctaRef.current?.focus({ preventScroll: true });
  }, [ready]);
  const pad = `${Math.round(g.LH * 0.11)}px ${Math.round(g.LW * 0.11)}px`;
  // cadre doré continu sur les deux volets : ouvert du côté du pli
  const inset = Math.round(g.LW * 0.045);
  const line = "1px solid rgb(185 155 95 / 0.75)";
  const corner = Math.round(g.LW * 0.12);
  return (
    <div className="relative h-full w-full" style={{ fontSize: g.font, color: "var(--page-ink)" }}>
      {/* ombres portées (le papier découpé ne peut pas porter d'ombre lui-même) */}
      <div aria-hidden className="absolute inset-x-[1%] top-[0.5%]" style={{ height: g.LH, boxShadow: "0 18px 36px -18px rgb(60 48 25 / 0.45)" }} />

      {/* volet haut */}
      <div
        className="letter-paper absolute inset-x-0 top-0 flex flex-col items-center justify-center text-center"
        style={{ height: g.LH, padding: pad, clipPath: LETTER_TOP }}
      >
        <div aria-hidden className="pointer-events-none absolute" style={{ inset: `${inset}px ${inset}px 0`, borderTop: line, borderLeft: line, borderRight: line }} />
        <Corner className="absolute text-[var(--color-gold)]" style={{ left: inset - 2, top: inset - 2, width: corner }} />
        <Corner className="absolute text-[var(--color-gold)]" style={{ right: inset - 2, top: inset - 2, width: corner, transform: "scaleX(-1)" }} />
        {/* pli : léger creux au bas du volet */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[14%]" style={{ background: "linear-gradient(0deg, rgb(120 95 55 / 0.12), transparent)" }} />

        <div className="flex w-[52%] items-center justify-center text-[var(--color-khaki)]" aria-hidden>
          <Sprig length={140} bend={0.12} leaves={5} className="w-1/2" style={{ transform: "scaleX(-1)" }} />
          <Rosette className="mx-[-5%] w-[18%] shrink-0 text-[var(--color-gold)]" />
          <Sprig length={140} bend={0.12} leaves={5} className="w-1/2" />
        </div>
        <p className="m-0 mt-[0.55em] font-script text-[1.7em] leading-[1.1] text-[var(--color-khaki-deep)]">{T2.salutation}</p>
        <p className="m-0 mt-[0.6em] max-w-[30ch] font-display text-[1.14em] italic leading-[1.5]" style={{ textWrap: "balance" }}>
          {T2.body}
        </p>
      </div>

      {/* volet bas, replié derrière au départ */}
      <motion.div
        className="fold preserve-3d absolute inset-x-0"
        style={{ top: g.LH, height: g.LH, transformOrigin: "50% 0%" }}
        initial={{ rotateX: 178 }}
      >
        <div aria-hidden className="face" style={{ inset: "0 1% 0.5%", boxShadow: "0 26px 48px -20px rgb(60 48 25 / 0.5)" }} />
        <div className="face letter-paper flex flex-col items-center justify-center text-center" style={{ padding: pad, clipPath: LETTER_BOTTOM }}>
          <div aria-hidden className="pointer-events-none absolute" style={{ inset: `0 ${inset}px ${inset}px`, borderBottom: line, borderLeft: line, borderRight: line }} />
          <Corner className="absolute text-[var(--color-gold)]" style={{ left: inset - 2, bottom: inset - 2, width: corner, transform: "scaleY(-1)" }} />
          <Corner className="absolute text-[var(--color-gold)]" style={{ right: inset - 2, bottom: inset - 2, width: corner, transform: "scale(-1)" }} />
          {/* pli : ombre douce sous l'arête */}
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[16%]" style={{ background: "linear-gradient(180deg, rgb(120 95 55 / 0.16), transparent)" }} />

          <p className="m-0 font-script text-[2.3em] leading-none text-[var(--color-khaki-deep)]">{T2.signature}</p>
          <Divider className="mt-[0.7em] w-[34%] text-[var(--color-gold)]" />
          <motion.div
            className="mt-[1.4em]"
            initial={{ opacity: 0, y: 6 }}
            animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <button ref={ctaRef} type="button" className="btn-outline" onClick={onOpenBook} disabled={!ready}>
              {T2.cta}
            </button>
          </motion.div>
        </div>
        <div className="face face-back letter-paper" style={{ transform: "rotateX(180deg) translateZ(1px)", clipPath: LETTER_BOTTOM }}>
          <div className="absolute inset-0" style={{ background: "linear-gradient(0deg, rgb(120 95 55 / 0.14), transparent 35%)" }} />
        </div>
      </motion.div>
    </div>
  );
}
