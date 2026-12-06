import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { PhotoConfig } from "../config/wedding";
import { asset } from "../lib/format";
import { useReveal } from "./PageReveal";
import { Monogram } from "./Ornaments";

type Props = {
  photo: PhotoConfig;
  variant?: "print" | "oval";
  /** Rotation légère du tirage, en degrés. */
  tilt?: number;
  caption?: string;
  delay?: number;
  className?: string;
  /** Rapport largeur / hauteur de la zone image. */
  ratio?: number;
  corners?: boolean;
};

/**
 * Tirage photographique. À l'apparition, l'image « se développe » :
 * elle passe d'un papier surexposé à l'image finale.
 */
export function Photo({
  photo,
  variant = "print",
  tilt = 0,
  caption,
  delay = 0,
  className,
  ratio = 4 / 5,
  corners = false,
}: Props) {
  const r = useReveal();
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const [ready, setReady] = useState(false);

  // Attendre que l'image soit décodée : son apparition est alors fluide, sans à-coup.
  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;
    let alive = true;
    const done = () => alive && setReady(true);
    if (img.complete && img.naturalWidth) img.decode().then(done, done);
    else img.addEventListener("load", () => img.decode().then(done, done), { once: true });
    return () => {
      alive = false;
    };
  }, []);
  const developed = r.shown && (ready || r.instant) ? "shown" : "hidden";

  const image = failed ? (
    <PhotoFallback />
  ) : (
    <motion.img
      ref={imgRef}
      src={asset(photo.src)}
      alt={photo.alt}
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      style={{ objectPosition: photo.position ?? "50% 50%" }}
      initial={r.initial}
      animate={developed}
      variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }}
      transition={r.transition(delay + 0.25, 1.2, [0.3, 0.1, 0.2, 1])}
    />
  );

  // voile de papier surexposé qui s'efface : l'image « se développe »
  const veil = !failed && (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-0"
      style={{ background: "#f4ecdc" }}
      initial={r.initial}
      animate={developed}
      variants={{ hidden: { opacity: 0.9 }, shown: { opacity: 0 } }}
      transition={r.transition(delay + 0.6, 2.2, [0.3, 0.1, 0.2, 1])}
    />
  );

  return (
    <motion.figure
      className={`group relative m-0 ${className ?? ""}`}
      style={{ rotate: tilt }}
      initial={r.initial}
      animate={r.state}
      variants={{
        hidden: { opacity: 0, y: 10, scale: 0.985 },
        shown: { opacity: 1, y: 0, scale: 1 },
      }}
      transition={r.transition(delay, 1.1)}
    >
      <motion.div
        className="relative"
        whileHover={r.instant ? undefined : { y: -3, rotate: tilt ? -tilt * 0.4 : 0.4 }}
        transition={{ type: "spring", stiffness: 180, damping: 18 }}
      >
        {variant === "oval" ? (
          <div className="oval-frame" style={{ aspectRatio: ratio }}>
            <div className="oval-mat">
              {image}
              {veil}
            </div>
          </div>
        ) : (
          <div className={`photo-print ${corners ? "photo-corners" : ""}`}>
            {corners && (
              <>
                <i />
                <i />
                <i />
                <i />
              </>
            )}
            <div className="relative overflow-hidden" style={{ aspectRatio: ratio, background: "#e6dac3" }}>
              {image}
              {veil}
              <div
                className="pointer-events-none absolute inset-0"
                style={{ boxShadow: "inset 0 0 24px rgb(60 40 20 / 0.28)" }}
              />
            </div>
          </div>
        )}
      </motion.div>
      {caption && (
        <motion.figcaption
          className="t-script-s mt-[0.4em] text-center"
          initial={r.initial}
          animate={r.state}
          variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }}
          transition={r.transition(delay + 1.2, 1)}
        >
          {caption}
        </motion.figcaption>
      )}
    </motion.figure>
  );
}

/** Affiché si une photographie ne se charge pas : jamais de bloc vide ou d'icône cassée. */
function PhotoFallback() {
  return (
    <div className="paper flex h-full w-full flex-col items-center justify-center gap-[6%] p-[12%] text-center">
      <Monogram size="46%" />
      <span className="t-script-s">Photographie à venir</span>
    </div>
  );
}
