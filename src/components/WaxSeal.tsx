import { motion } from "framer-motion";
import { useId, useMemo } from "react";
import { wedding } from "../config/wedding";

/** Contour irrégulier de la cire, calculé une fois. */
function blobPath(cx: number, cy: number, r: number) {
  const n = 48;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + 0.045 * Math.sin(a * 5 + 0.6) + 0.03 * Math.sin(a * 9 + 2.1) + 0.02 * Math.cos(a * 13);
    return [cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k];
  });
  return (
    pts
      .map(([x, y], i) => {
        const [px, py] = pts[(i - 1 + n) % n];
        const mx = (px + x) / 2;
        const my = (py + y) / 2;
        return `${i === 0 ? "M" : "Q"} ${px.toFixed(2)} ${py.toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)}`;
      })
      .join(" ") + " Z"
  );
}

/** Ligne de fêlure du sceau (zigzag vertical). */
const CRACK = "M96 0 L104 22 L94 44 L106 68 L96 92 L108 116 L97 140 L105 162 L99 200";

function SealArt({ uid }: { uid: string }) {
  const [a, b] = wedding.couple.initials;
  const outline = useMemo(() => blobPath(100, 100, 92), []);
  return (
    <>
      <defs>
        <radialGradient id={`${uid}-wax`} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#9c3239" />
          <stop offset="45%" stopColor="#71202a" />
          <stop offset="100%" stopColor="#3f0f14" />
        </radialGradient>
        <radialGradient id={`${uid}-disc`} cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#7a232b" />
          <stop offset="100%" stopColor="#58161c" />
        </radialGradient>
      </defs>
      {/* cire étalée */}
      <path d={outline} fill={`url(#${uid}-wax)`} />
      {/* bourrelet */}
      <circle cx="100" cy="100" r="70" fill="none" stroke="#4a1117" strokeWidth="7" opacity="0.6" />
      <circle cx="100" cy="100" r="66" fill={`url(#${uid}-disc)`} />
      <path d="M48 76 A 60 60 0 0 1 128 40" fill="none" stroke="#c4646b" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
      <circle cx="100" cy="100" r="58" fill="none" stroke="#3d0d12" strokeWidth="1.2" opacity="0.7" />
      <circle cx="100" cy="100" r="54" fill="none" stroke="#b5545b" strokeWidth="0.6" opacity="0.4" strokeDasharray="1 3" />
      {/* initiales en creux : ombre claire décalée + encre sombre */}
      <g fontFamily="var(--font-display)" fontStyle="italic" fontWeight={500} fontSize="64" textAnchor="middle">
        <text x="78" y="118" fill="#c2646a" opacity="0.55" transform="translate(1.2 1.6)">{a}</text>
        <text x="78" y="118" fill="#3d0b10">{a}</text>
        <text x="124" y="130" fill="#c2646a" opacity="0.55" transform="translate(1.2 1.6)">{b}</text>
        <text x="124" y="130" fill="#3d0b10">{b}</text>
      </g>
      <g fontFamily="var(--font-script)" fontSize="30" textAnchor="middle">
        <text x="101" y="112" fill="#c2646a" opacity="0.5" transform="translate(0.8 1.2)">&amp;</text>
        <text x="101" y="112" fill="#3d0b10">&amp;</text>
      </g>
    </>
  );
}

type Props = {
  broken: boolean;
  onBreak: () => void;
  size: number;
  disabled?: boolean;
};

/** Sceau de cire : un bouton. Au clic, il se fend en deux moitiés qui s'écartent. */
export function WaxSeal({ broken, onBreak, size, disabled }: Props) {
  const uid = useId().replace(/:/g, "");
  const halves = [
    { clip: `M0 0 L96 0 ${CRACK.slice(6)} L0 200 Z`, x: -14, r: -14 },
    { clip: `M200 0 L96 0 ${CRACK.slice(6)} L200 200 Z`, x: 14, r: 12 },
  ];
  return (
    <motion.button
      type="button"
      onClick={onBreak}
      disabled={disabled || broken}
      aria-label="Briser le sceau et ouvrir l'enveloppe"
      className="group relative block rounded-full"
      style={{ width: size, height: size, cursor: broken ? "default" : "pointer" }}
      whileHover={broken ? undefined : { scale: 1.05 }}
      whileTap={broken ? undefined : { scale: 0.94 }}
    >
      {/* halo d'invitation au clic */}
      {!broken && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-[-14%] rounded-full"
          style={{ boxShadow: "0 0 0 1px rgb(214 190 145 / 0.5), 0 0 26px 4px rgb(214 170 110 / 0.35)" }}
          animate={{ opacity: [0, 0.9, 0], scale: [0.92, 1.08, 1.16] }}
          transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 0.8, ease: "easeOut", delay: 2 }}
        />
      )}
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
        <defs>
          {halves.map((h, i) => (
            <clipPath key={i} id={`${uid}-half-${i}`}>
              <path d={h.clip} />
            </clipPath>
          ))}
        </defs>
        {halves.map((h, i) => (
          <motion.g
            key={i}
            clipPath={`url(#${uid}-half-${i})`}
            style={{ filter: "drop-shadow(0 3px 3px rgb(30 5 5 / 0.45))", originX: "50%", originY: "50%" }}
            animate={broken ? { x: h.x, y: [0, -6, 40], rotate: h.r, opacity: [1, 1, 0] } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
            transition={{ default: { duration: 0.9, ease: [0.4, 0, 0.6, 1] }, y: { duration: 0.9, times: [0, 0.35, 1] }, opacity: { duration: 0.9, times: [0, 0.6, 1] } }}
          >
            <SealArt uid={`${uid}-${i}`} />
          </motion.g>
        ))}
      </svg>
    </motion.button>
  );
}
