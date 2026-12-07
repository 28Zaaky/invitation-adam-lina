import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from "framer-motion";
import { useEffect, type MouseEvent, type ReactNode } from "react";
import { RevealProvider } from "../../components/PageReveal";
import { Corner, Monogram } from "../../components/Ornaments";
import { wedding } from "../../config/wedding";
import type { BookLayout } from "../../lib/useBookLayout";
import { pages } from "./pages";
import type { BookEngine } from "./useBookEngine";

type Side = "left" | "right" | "single";

const INTERACTIVE = "a,button,input,textarea,select,label,[data-no-flip]";

/* ── Une page posée dans le livre ─────────────────────────────────────── */
function PageSurface({
  index,
  side,
  play,
  instant,
}: {
  index: number | null;
  side: Side;
  play: boolean;
  instant: boolean;
}) {
  const gutter = side === "left" ? "gutter-left" : "gutter-right";
  return (
    <div className={`paper page page-age ${gutter}`}>
      {index !== null && pages[index] && (
        // page de droite : s'écrit après celle de gauche (sauf face à la page de garde)
        <RevealProvider value={{ play, instant, after: side === "right" && index > 0 ? 1.5 : 0 }}>
          {pages[index].render()}
        </RevealProvider>
      )}
    </div>
  );
}

/* ── Couverture ───────────────────────────────────────────────────────── */
function CoverFront() {
  return (
    <div className="leather absolute inset-0 overflow-hidden" style={{ borderRadius: "2px 6px 6px 2px" }}>
      {/* dos / charnière */}
      <div
        className="absolute inset-y-0 left-0 w-[7%]"
        style={{
          background:
            "linear-gradient(90deg, rgb(30 32 15 / 0.35), rgb(30 32 15 / 0.08) 55%, rgb(255 240 200 / 0.1) 75%, rgb(30 32 15 / 0.2))",
        }}
      />
      {/* reflets de lumière */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 30% 20%, rgb(255 245 220 / 0.18), transparent 70%), linear-gradient(180deg, transparent 70%, rgb(40 42 20 / 0.18))",
        }}
      />
      <RevealProvider value={{ play: true, instant: true }}>
        <div className="absolute inset-[7%] left-[13%] border border-[var(--gilt)]/70">
          <div className="absolute inset-[6px] border border-[var(--gilt)]/40" />
          {(["", "scaleX(-1)", "scaleY(-1)", "scale(-1)"] as const).map((t, i) => (
            <Corner
              key={i}
              className={`absolute w-[16%] text-[var(--gilt)] ${i % 2 ? "right-[10px]" : "left-[10px]"} ${i > 1 ? "bottom-[10px]" : "top-[10px]"}`}
              style={{ transform: t || undefined }}
            />
          ))}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-[6%] text-center" style={{ containerType: "size" }}>
            <Monogram size="54%" tone="gilt" />
            <span className="gilt-text font-script text-[length:min(10.5cqi,7.5cqh)] leading-none">
              {wedding.couple.partner1} &amp; {wedding.couple.partner2}
            </span>
          </div>
        </div>
      </RevealProvider>
    </div>
  );
}

/** Intérieur de la couverture : contreplat en cuir et page de garde. */
function CoverInside({ board, children }: { board: number; children: ReactNode }) {
  return (
    <div className="leather absolute inset-0" style={{ borderRadius: "6px 2px 2px 6px" }}>
      <div className="absolute" style={{ left: board, top: board, right: 0, bottom: board }}>
        {children}
      </div>
    </div>
  );
}

/* ── Feuille en rotation ──────────────────────────────────────────────── */
function Leaf({
  angle,
  style,
  front,
  back,
}: {
  angle: MotionValue<number>;
  style: React.CSSProperties;
  front: ReactNode;
  back: ReactNode;
}) {
  const frontShade = useTransform(angle, [0, -90], [0, 0.42]);
  const backShade = useTransform(angle, [-90, -180], [0.42, 0]);
  const sheen = useTransform(angle, [0, -50, -90, -130, -180], [0, 0.16, 0, 0.12, 0]);
  return (
    <motion.div
      className="preserve-3d pointer-events-none absolute"
      style={{ ...style, rotateY: angle, z: 1, transformOrigin: "0% 50%" }}
      aria-hidden
    >
      <div className="face">
        {front}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{ opacity: frontShade, background: "linear-gradient(to left, rgb(70 58 32 / 0.72), rgb(70 58 32 / 0.26))" }}
        />
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{ opacity: sheen, background: "linear-gradient(100deg, transparent 30%, rgb(255 248 230) 55%, transparent 80%)" }}
        />
      </div>
      <div className="face face-back">
        {back}
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{ opacity: backShade, background: "linear-gradient(to right, rgb(70 58 32 / 0.72), rgb(70 58 32 / 0.26))" }}
        />
        <motion.div
          className="pointer-events-none absolute inset-0"
          style={{ opacity: sheen, background: "linear-gradient(260deg, transparent 30%, rgb(255 248 230) 55%, transparent 80%)" }}
        />
      </div>
    </motion.div>
  );
}

/* ── Épaisseur des pages restantes ────────────────────────────────────── */
const edgeStack = (sheets: number, dir: 1 | -1) => {
  const n = Math.max(1, Math.min(6, Math.round(sheets)));
  return Array.from({ length: n }, (_, i) => {
    const d = i + 1;
    const c = i % 2 ? "#d6c8a8" : "#f0e7d4";
    return `${dir * d}px ${d * 0.6}px 0 ${c}`;
  }).join(", ");
};

/* ── Livre ────────────────────────────────────────────────────────────── */
export function Book({
  layout,
  engine,
  pointerTilt,
}: {
  layout: BookLayout;
  engine: BookEngine;
  pointerTilt: boolean;
}) {
  const { spread, pageW: W, pageH: H, board: o } = layout;
  const { flip, angle, current, opened, visited } = engine;
  const total = pages.length;

  /* Mouvement de caméra : légère inclinaison suivant la souris (ordinateur). */
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotY = useSpring(mx, { stiffness: 50, damping: 18 });
  const rotX = useSpring(my, { stiffness: 50, damping: 18 });
  useEffect(() => {
    if (!pointerTilt) return;
    const onMove = (e: PointerEvent) => {
      mx.set(((e.clientX / window.innerWidth) * 2 - 1) * 2.2);
      my.set(3 - ((e.clientY / window.innerHeight) * 2 - 1) * 1.4);
    };
    my.set(3);
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [pointerTilt, mx, my]);

  /* Ombres portées sur les pages fixes pendant qu'une feuille tourne. */
  const castUnder = useTransform(angle, [0, -30, -90, -180], [0, 0.22, 0.1, 0]);
  const castLanding = useTransform(angle, [0, -90, -150, -180], [0, 0, 0.2, 0]);

  const surface = (index: number | null, side: Side, mode: "static" | "leaf") => {
    const seen = index !== null && visited.has(index);
    // la page se révèle une fois la feuille posée : d'abord la page, puis son contenu
    const play = mode === "static" && !flip;
    return <PageSurface key={index ?? `blank-${side}`} index={index} side={side} play={play} instant={seen} />;
  };

  /* Pages fixes visibles selon l'état. */
  let leftIdx: number | null = null;
  let rightIdx: number | null = null;
  if (spread) {
    if (!opened) {
      rightIdx = current + 1;
    } else if (flip?.kind === "page") {
      leftIdx = flip.dir === 1 ? flip.from : flip.to;
      rightIdx = flip.dir === 1 ? flip.to + 1 : flip.from + 1;
    } else {
      leftIdx = current;
      rightIdx = current + 1;
    }
  } else {
    rightIdx = flip?.kind === "page" ? (flip.dir === 1 ? flip.to : flip.from) : current;
    // page de gauche, en grande partie hors de l'écran (-1 = page de garde)
    if (opened) leftIdx = (flip?.kind === "page" ? (flip.dir === 1 ? flip.from : flip.to) : current) - 1;
  }

  const onSlotClick = (dir: 1 | -1) => (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest(INTERACTIVE)) return;
    if (!opened) return engine.open(current);
    if (dir === 1) engine.next();
    else engine.prev();
  };

  /* Page unique : seuls les bords extérieurs tournent la page au toucher,
     pour ne pas gêner la lecture. */
  const onSingleClick = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest(INTERACTIVE) || !opened || engine.justDragged()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    if (x > 0.8) engine.next();
    else if (x < 0.2) engine.prev();
  };

  const remainingRight = opened ? (total - (current + (spread ? 2 : 1))) / 2 : total / 2;
  const readLeft = current / 2;
  /* Téléphone, livre ouvert : la reliure se colle près du bord gauche de l'écran
     et l'on aperçoit le début de la page de gauche, comme un vrai livre ouvert. */
  const showSpine = !spread && opened;
  const closedShift = spread
    ? !opened && flip?.kind !== "cover"
      ? -W / 2
      : 0
    : opened || flip?.kind === "cover"
      ? layout.openShift
      : 0;
  const leafLeft = spread ? W : 0;

  /* Feuille en mouvement */
  let leaf: ReactNode = null;
  if (flip?.kind === "cover" || (!opened && !flip)) {
    const coverStyle = { left: leafLeft, top: -o, width: W + o, height: H + 2 * o };
    leaf = (
      <Leaf
        angle={angle}
        style={coverStyle}
        front={<CoverFront />}
        back={
          <CoverInside board={o}>
            {spread ? surface(current, "left", "leaf") : <div className="paper page page-age" />}
          </CoverInside>
        }
      />
    );
  } else if (flip?.kind === "page") {
    const { dir, from, to } = flip;
    // page simple : la feuille tournée devient la page de gauche, elle garde son contenu
    const frontIdx = spread ? (dir === 1 ? from + 1 : to + 1) : dir === 1 ? from : to;
    const backIdx = spread ? (dir === 1 ? to : from) : frontIdx;
    leaf = (
      <Leaf
        angle={angle}
        style={{ left: leafLeft, top: 0, width: W, height: H }}
        front={surface(frontIdx, spread ? "right" : "single", "leaf")}
        back={surface(backIdx, "left", "leaf")}
      />
    );
  }

  const showLeftBoard = spread && opened;

  return (
    <div className="book-perspective relative" style={{ width: spread ? 2 * W : W, height: H }}>
      {/* ombre sur le bureau */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute"
        animate={{ x: closedShift, opacity: 1 }}
        transition={{ duration: 1.6, ease: [0.55, 0, 0.25, 1] }}
        style={{
          left: spread && !opened && flip?.kind !== "cover" ? W - 20 : -30,
          right: -30,
          top: "6%",
          bottom: "-6%",
          background: "radial-gradient(closest-side, rgb(90 75 45 / 0.34), rgb(90 75 45 / 0.14) 60%, transparent)",
        }}
      />

      <motion.div
        className="preserve-3d relative h-full w-full"
        style={{ rotateX: pointerTilt ? rotX : 0, rotateY: pointerTilt ? rotY : 0 }}
        animate={{ x: closedShift }}
        transition={{ duration: 1.6, ease: [0.55, 0, 0.25, 1] }}
      >
        {/* plat arrière (sous la page de droite) */}
        <div
          className="leather absolute"
          style={{
            left: spread ? W : -2,
            top: -o,
            width: W + o + (spread ? 0 : 2),
            height: H + 2 * o,
            borderRadius: "2px 6px 6px 2px",
            boxShadow: "0 2px 0 var(--leather-edge), 0 18px 40px -14px rgb(80 65 35 / 0.45)",
          }}
        />
        {/* téléphone : plat avant et page de gauche, qui sortent de l'écran */}
        {showSpine && leftIdx !== null && (
          <div className="absolute" style={{ left: -W, top: 0, width: W, height: H }} onClick={() => !engine.justDragged() && engine.prev()}>
            <div
              className="leather absolute"
              style={{ left: -o, top: -o, width: W + o, height: H + 2 * o, borderRadius: "6px 2px 2px 6px" }}
            />
            <div aria-hidden className="absolute inset-0" style={{ background: "#ece2cd", boxShadow: edgeStack(readLeft, -1) }} />
            <div aria-hidden className="absolute inset-0">
              <PageSurface index={leftIdx >= 0 ? leftIdx : null} side="left" play={false} instant />
            </div>
            {flip && (
              <motion.div className="pointer-events-none absolute inset-0 z-10" style={{ opacity: castLanding, background: "linear-gradient(to left, rgb(60 40 20 / 0.45), rgb(60 40 20 / 0.12) 30%, transparent 75%)" }} />
            )}
          </div>
        )}

        {/* plat avant ouvert (à gauche) */}
        {showLeftBoard && (
          <div
            className="leather absolute"
            style={{
              left: -o,
              top: -o,
              width: W + o,
              height: H + 2 * o,
              borderRadius: "6px 2px 2px 6px",
              boxShadow: "0 18px 40px -14px rgb(80 65 35 / 0.45)",
            }}
          />
        )}

        {/* papier continu sous la reliure : aucune fente sombre entre les deux pages */}
        {(spread || opened) && (
          <div aria-hidden className="absolute" style={{ left: (spread ? W : 0) - 2, top: 0, width: 4, height: H, background: "#f1e8d6" }} />
        )}

        {/* tranche des pages */}
        <div
          aria-hidden
          className="absolute"
          style={{ left: spread ? W : 0, top: 0, width: W, height: H, background: "#ece2cd", boxShadow: edgeStack(remainingRight, 1) }}
        />
        {showLeftBoard && (
          <div
            aria-hidden
            className="absolute"
            style={{ left: 0, top: 0, width: W, height: H, background: "#ece2cd", boxShadow: edgeStack(readLeft, -1) }}
          />
        )}

        {/* page de gauche */}
        {spread && leftIdx !== null && (
          <div
            className={`absolute ${engine.canPrev && !flip ? "corner-hint is-prev cursor-pointer" : ""}`}
            style={{ left: 0, top: 0, width: W, height: H }}
            onClick={onSlotClick(-1)}
            aria-hidden={!!flip}
          >
            {surface(leftIdx, "left", "static")}
            {flip && (
              <motion.div className="pointer-events-none absolute inset-0 z-10" style={{ opacity: castLanding, background: "linear-gradient(to left, rgb(60 40 20 / 0.45), rgb(60 40 20 / 0.12) 30%, transparent 75%)" }} />
            )}
          </div>
        )}

        {/* page de droite (ou page unique) */}
        {rightIdx !== null && rightIdx < total && (
          <div
            className={`absolute ${spread && engine.canNext && !flip ? "corner-hint is-next cursor-pointer" : ""}`}
            style={{ left: spread ? W : 0, top: 0, width: W, height: H }}
            onClick={spread ? onSlotClick(1) : onSingleClick}
            aria-hidden={!!flip || !opened}
          >
            {surface(rightIdx, spread ? "right" : "single", "static")}
            {showSpine && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 z-[7] w-[26px]"
                style={{
                  background:
                    "linear-gradient(to right, rgb(90 65 35 / 0.22), rgb(90 65 35 / 0.08) 10px, rgb(255 248 230 / 0.1) 16px, transparent 30px)",
                }}
              />
            )}
            {flip && (
              <motion.div className="pointer-events-none absolute inset-0 z-10" style={{ opacity: castUnder, background: "linear-gradient(to right, rgb(60 40 20 / 0.45), rgb(60 40 20 / 0.12) 30%, transparent 80%)" }} />
            )}
          </div>
        )}

        {leaf}

        {/* couverture fermée : toute la surface ouvre le livre */}
        {/* reste en place pendant qu'on soulève la couverture au doigt */}
        {!opened && flip?.kind !== "page" && (
          <button
            type="button"
            className="absolute z-20 cursor-pointer"
            style={{ left: leafLeft, top: -o, width: W + o, height: H + 2 * o }}
            onClick={() => !engine.justDragged() && engine.open(current)}
            aria-label="Ouvrir le livre"
          />
        )}
      </motion.div>
    </div>
  );
}
