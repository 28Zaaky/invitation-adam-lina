import { motion } from "framer-motion";
import { useMemo } from "react";
import { useReveal } from "./PageReveal";
import { wedding } from "../config/wedding";

/* ─────────────────────────────────────────────────────────────────────────
 * Ornements botaniques dessinés en SVG (traits fins, or vieilli).
 * Générés par calcul : une tige courbe, des feuilles alternées, quelques baies.
 * ──────────────────────────────────────────────────────────────────────── */

type SprigProps = {
  length?: number;
  bend?: number;
  leaves?: number;
  leafSize?: number;
  berries?: boolean;
  strokeWidth?: number;
  delay?: number;
  className?: string;
  style?: React.CSSProperties;
};

const leafPath = (l: number, w: number) =>
  `M0 0 Q ${l * 0.45} ${-w} ${l} 0 Q ${l * 0.45} ${w} 0 0 Z`;

export function Sprig({
  length = 200,
  bend = 0.16,
  leaves = 7,
  leafSize = 1,
  berries = false,
  strokeWidth = 1.1,
  delay = 0,
  className,
  style,
}: SprigProps) {
  const r = useReveal();
  const geo = useMemo(() => {
    const L = length;
    const c = { x: L / 2, y: -bend * L };
    const at = (t: number) => ({
      x: 2 * (1 - t) * t * c.x + t * t * L,
      y: 2 * (1 - t) * t * c.y,
    });
    const tan = (t: number) => {
      const dx = 2 * (1 - t) * c.x + 2 * t * (L - c.x);
      const dy = 2 * (1 - t) * c.y + 2 * t * (0 - c.y);
      return (Math.atan2(dy, dx) * 180) / Math.PI;
    };
    const items = Array.from({ length: leaves }, (_, i) => {
      const t = 0.14 + (i / leaves) * 0.8;
      const side = i % 2 === 0 ? -1 : 1;
      const p = at(t);
      const l = L * 0.2 * leafSize * (1 - 0.4 * t);
      return { t, p, angle: tan(t) + side * 38, l, w: l * 0.32 };
    });
    const tip = { p: at(1), angle: tan(1), l: L * 0.13 * leafSize };
    const dots = berries
      ? [0.3, 0.55, 0.78].map((t, i) => {
          const p = at(t);
          const a = ((tan(t) + (i % 2 ? 70 : -70)) * Math.PI) / 180;
          const d = L * 0.09;
          return { x: p.x + Math.cos(a) * d, y: p.y + Math.sin(a) * d, t };
        })
      : [];
    const pad = L * 0.22;
    return {
      stem: `M0 0 Q ${c.x} ${c.y} ${L} 0`,
      items,
      tip,
      dots,
      viewBox: `${-pad} ${-bend * L - pad} ${L + pad * 1.6} ${bend * L + pad * 2}`,
    };
  }, [length, bend, leaves, leafSize, berries]);

  const draw = (d: number, dur = 1.2) => ({
    initial: r.initial,
    animate: r.state,
    variants: {
      hidden: { pathLength: 0, opacity: 0 },
      shown: { pathLength: 1, opacity: 1 },
    },
    transition: r.transition(delay + d, dur),
  });

  return (
    <svg
      viewBox={geo.viewBox}
      className={className}
      style={style}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      aria-hidden
    >
      <motion.path d={geo.stem} {...draw(0, 1.4)} />
      {geo.items.map((it, i) => (
        <g key={i} transform={`translate(${it.p.x} ${it.p.y}) rotate(${it.angle})`}>
          <motion.path
            d={leafPath(it.l, it.w)}
            fill="currentColor"
            fillOpacity={0.16}
            {...draw(0.25 + it.t * 0.9, 0.9)}
          />
          <motion.path d={`M0 0 L ${it.l * 0.8} 0`} strokeWidth={strokeWidth * 0.6} {...draw(0.4 + it.t * 0.9, 0.7)} />
        </g>
      ))}
      <g transform={`translate(${geo.tip.p.x} ${geo.tip.p.y}) rotate(${geo.tip.angle})`}>
        <motion.path
          d={leafPath(geo.tip.l, geo.tip.l * 0.32)}
          fill="currentColor"
          fillOpacity={0.16}
          {...draw(1.2, 0.8)}
        />
      </g>
      {geo.dots.map((d, i) => (
        <motion.circle
          key={i}
          cx={d.x}
          cy={d.y}
          r={length * 0.018}
          fill="currentColor"
          fillOpacity={0.5}
          {...draw(0.6 + d.t, 0.6)}
        />
      ))}
    </svg>
  );
}

/** Monogramme : initiales entrelacées dans une couronne. */
export function Monogram({
  size = "100%",
  className,
  delay = 0,
  tone = "ink",
}: {
  size?: string;
  className?: string;
  delay?: number;
  tone?: "ink" | "gilt";
}) {
  const [a, b] = wedding.couple.initials;
  const r = useReveal();
  return (
    <div
      className={`relative aspect-square ${className ?? ""}`}
      style={{ width: size, color: tone === "gilt" ? "var(--gilt)" : "var(--color-gold-deep)" }}
      aria-hidden
    >
      <MonogramWreath delay={delay} />
      <motion.div
        className="absolute inset-0 flex items-center justify-center"
        initial={r.initial}
        animate={r.state}
        variants={{ hidden: { opacity: 0, scale: 0.96 }, shown: { opacity: 1, scale: 1 } }}
        transition={r.transition(delay + 0.5, 1.4)}
      >
        <svg viewBox="0 0 200 200" className="h-full w-full overflow-visible">
          <text
            x="76"
            y="122"
            textAnchor="middle"
            fontFamily="var(--font-display)"
            fontStyle="italic"
            fontWeight={500}
            fontSize="78"
            fill={tone === "gilt" ? "var(--gilt)" : "var(--page-ink)"}
          >
            {a}
          </text>
          <text
            x="100"
            y="116"
            textAnchor="middle"
            fontFamily="var(--font-script)"
            fontSize="40"
            fill="currentColor"
          >
            &amp;
          </text>
          <text
            x="126"
            y="134"
            textAnchor="middle"
            fontFamily="var(--font-display)"
            fontStyle="italic"
            fontWeight={500}
            fontSize="78"
            fill={tone === "gilt" ? "var(--gilt)" : "var(--page-ink)"}
          >
            {b}
          </text>
        </svg>
      </motion.div>
    </div>
  );
}

/** Couronne circulaire calculée pour le monogramme. */
function MonogramWreath({ delay = 0 }: { delay?: number }) {
  const r = useReveal();
  const branches = useMemo(() => {
    const out: { d: string; leaves: { x: number; y: number; a: number; s: number }[] }[] = [];
    const R = 80;
    const steps = 11;
    const sweep = 128;
    // Rameau gauche : du bas (105°) vers le haut en passant par la gauche ;
    // rameau droit : symétrique. Angles SVG (y vers le bas).
    for (const left of [true, false]) {
      const pts: { x: number; y: number; a: number; s: number }[] = [];
      for (let i = 0; i <= steps; i++) {
        const deg = left ? 105 + (sweep * i) / steps : 75 - (sweep * i) / steps;
        const rad = (deg * Math.PI) / 180;
        pts.push({
          x: 100 + Math.cos(rad) * R,
          y: 100 + Math.sin(rad) * R,
          a: left ? deg + 90 : deg - 90,
          s: 1 - (i / steps) * 0.45,
        });
      }
      const end = pts[steps];
      const d = `M ${pts[0].x} ${pts[0].y} A ${R} ${R} 0 0 ${left ? 1 : 0} ${end.x} ${end.y}`;
      out.push({ d, leaves: pts.slice(1, -1) });
    }
    return out;
  }, []);

  return (
    <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full overflow-visible" fill="none" stroke="currentColor" strokeWidth={1.1} strokeLinecap="round">
      {branches.map((b, bi) => (
        <g key={bi}>
          <motion.path
            d={b.d}
            initial={r.initial}
            animate={r.state}
            variants={{ hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } }}
            transition={r.transition(delay, 1.6)}
          />
          {b.leaves.map((l, i) =>
            [-1, 1].map((s) => (
              <motion.path
                key={`${i}${s}`}
                d={leafPath(15 * l.s, 4.6 * l.s)}
                transform={`translate(${l.x} ${l.y}) rotate(${l.a + s * 40})`}
                fill="currentColor"
                fillOpacity={0.18}
                initial={r.initial}
                animate={r.state}
                variants={{ hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } }}
                transition={r.transition(delay + 0.2 + i * 0.07, 0.8)}
              />
            )),
          )}
        </g>
      ))}
      <motion.path
        d="M88 186 Q100 178 112 186 M100 181 L100 192"
        initial={r.initial}
        animate={r.state}
        variants={{ hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } }}
        transition={r.transition(delay + 1.1, 0.8)}
      />
    </svg>
  );
}

/** Filet décoratif : trait – losange – trait. */
export function Divider({ className, delay = 0 }: { className?: string; delay?: number }) {
  const r = useReveal();
  const v = {
    initial: r.initial,
    animate: r.state,
    variants: { hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } },
  };
  return (
    <svg viewBox="0 0 240 16" className={className} fill="none" stroke="currentColor" strokeWidth={0.9} aria-hidden>
      <motion.path d="M4 8 H100" {...v} transition={r.transition(delay, 1)} />
      <motion.path d="M236 8 H140" {...v} transition={r.transition(delay, 1)} />
      <motion.path
        d="M120 2 L126 8 L120 14 L114 8 Z M106 8 L110 8 M130 8 L134 8"
        fill="currentColor"
        fillOpacity={0.25}
        {...v}
        transition={r.transition(delay + 0.5, 0.8)}
      />
    </svg>
  );
}

/** Rosette florale à cinq pétales. */
export function Rosette({ className, delay = 0 }: { className?: string; delay?: number }) {
  const r = useReveal();
  return (
    <svg viewBox="-20 -20 40 40" className={className} fill="none" stroke="currentColor" strokeWidth={0.9} aria-hidden>
      {Array.from({ length: 5 }, (_, i) => (
        <motion.path
          key={i}
          d="M0 0 C -6 -6 -5 -15 0 -17 C 5 -15 6 -6 0 0 Z"
          transform={`rotate(${i * 72})`}
          fill="currentColor"
          fillOpacity={0.14}
          initial={r.initial}
          animate={r.state}
          variants={{ hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } }}
          transition={r.transition(delay + i * 0.08, 0.9)}
        />
      ))}
      <circle r={2.4} fill="currentColor" fillOpacity={0.5} />
    </svg>
  );
}

/** Ornement d'angle : volute + petit rameau. */
export function Corner({
  className,
  delay = 0,
  style,
}: {
  className?: string;
  delay?: number;
  style?: React.CSSProperties;
}) {
  const r = useReveal();
  const v = {
    initial: r.initial,
    animate: r.state,
    variants: { hidden: { pathLength: 0, opacity: 0 }, shown: { pathLength: 1, opacity: 1 } },
  };
  return (
    <svg viewBox="0 0 100 100" className={className} style={style} fill="none" stroke="currentColor" strokeWidth={0.9} strokeLinecap="round" aria-hidden>
      <motion.path d="M4 96 V30 Q4 4 30 4 H96" {...v} transition={r.transition(delay, 1.4)} />
      <motion.path d="M10 96 V36 Q10 10 36 10 H96" strokeWidth={0.5} {...v} transition={r.transition(delay + 0.15, 1.4)} />
      <motion.path
        d="M22 22 C 30 14 44 16 46 26 C 48 36 36 40 32 32 C 29 26 36 22 39 27"
        {...v}
        transition={r.transition(delay + 0.5, 1.1)}
      />
      {[
        [52, 18, -20],
        [60, 14, 10],
        [18, 52, 110],
        [14, 60, 80],
      ].map(([x, y, a], i) => (
        <motion.path
          key={i}
          d={leafPath(11, 3.4)}
          transform={`translate(${x} ${y}) rotate(${a})`}
          fill="currentColor"
          fillOpacity={0.2}
          {...v}
          transition={r.transition(delay + 0.8 + i * 0.1, 0.7)}
        />
      ))}
    </svg>
  );
}
