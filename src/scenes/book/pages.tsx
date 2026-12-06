import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { wedding } from "../../config/wedding";
import { Fade, Inked, Words, useReveal } from "../../components/PageReveal";
import { Corner, Divider, Monogram, Rosette, Sprig } from "../../components/Ornaments";
import { Photo } from "../../components/Photo";
import { dateParts, formatLongDate, formatTime, mapsUrl, roman } from "../../lib/format";
import { useBookActions } from "./BookContext";

const { texts: T, photos, couple } = wedding;

export type Chapter = { title: string; light: number };

export const chapters: Chapter[] = [
  { title: T.onceUpon.title.replace("…", ""), light: 0.55 },
  { title: T.childhood.chapter, light: 0.55 },
  { title: T.meeting.chapter, light: 0.6 },
  { title: T.story.chapter, light: 0.62 },
  { title: T.newChapter.chapter, light: 0.85 },
  { title: T.invitation.chapter, light: 0.95 },
];

const ordinal = ["Prologue", "Chapitre premier", "Chapitre II", "Chapitre III", "Chapitre IV", "Épilogue"];

/* ── Cadre commun : titre courant + folio ─────────────────────────────── */
function Frame({
  index,
  running,
  children,
  className,
}: {
  index: number;
  running?: string;
  children: ReactNode;
  className?: string;
}) {
  const left = index % 2 === 0;
  return (
    <div className="page-inner">
      {running && (
        <div className={`t-running mb-[3cqh] ${left ? "text-left" : "text-right"}`} aria-hidden>
          {running}
        </div>
      )}
      <div className={`relative flex min-h-0 flex-1 flex-col ${className ?? ""}`}>{children}</div>
      <div className={`t-folio mt-[2cqh] ${left ? "text-left" : "text-right"}`} aria-hidden>
        {roman(index + 1)}
      </div>
    </div>
  );
}

const running = (chapter: number) => `${ordinal[chapter]} · ${chapters[chapter].title}`;

/* ── 0 · Frontispice et table ─────────────────────────────────────────── */
function Frontispiece() {
  const { goToChapter } = useBookActions();
  return (
    <Frame index={0} className="page-scroll items-center text-center">
      <Fade className="t-running" delay={0.1}>
        {T.frontispiece.eyebrow}
      </Fade>
      <Monogram size="min(40cqi, 20cqh)" className="mt-[2cqh]" delay={0.2} />
      <Fade delay={0.9} className="mt-[2cqh]">
        <span className="t-caps block text-[length:max(11px,min(3.2cqi,2.3cqh))] text-[var(--page-muted)]">Le conte d'</span>
        <span className="t-script-l block">{`${couple.partner1} & ${couple.partner2}`}</span>
      </Fade>
      <Fade delay={1.4} className="mt-[3.5cqh] w-full">
        <h2 className="t-caps mb-[1.5cqh] text-[length:max(11px,min(2.6cqi,1.9cqh))] text-[var(--page-muted)]">
          {T.frontispiece.contents}
        </h2>
        <ol className="m-0 list-none p-0 text-left">
          {chapters.map((c, i) => (
            <li key={c.title}>
              <button
                type="button"
                onClick={() => goToChapter(i)}
                className="t-body-s flex w-full items-baseline gap-2 py-[0.4cqh] text-left transition-colors hover:text-[var(--color-gold-deep)]"
                style={{ minHeight: 26 }}
              >
                <span className="w-[2.2em] shrink-0 font-display italic text-[var(--page-muted)]">
                  {roman(i + 1).toUpperCase()}.
                </span>
                <span className="shrink-0">{c.title}</span>
                <span className="mx-1 flex-1 translate-y-[-0.25em] border-b border-dotted border-[#b9a27c]" />
                <span className="t-folio shrink-0">{roman(firstPageOfChapter(i) + 1)}</span>
              </button>
            </li>
          ))}
        </ol>
      </Fade>
    </Frame>
  );
}

/* ── 1 · Il était une fois ────────────────────────────────────────────── */
function OnceUpon() {
  const r = useReveal();
  return (
    <Frame index={1} className="items-center justify-center text-center">
      <Corner className="absolute left-0 top-0 w-[18%] text-[var(--color-gold)]" delay={0.1} />
      <Corner
        className="absolute bottom-0 right-0 w-[18%] text-[var(--color-gold)]"
        style={{ transform: "rotate(180deg)" }}
        delay={0.3}
      />
      {/* halo de lumière qui accompagne l'écriture */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[38%] h-[60%] w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: "radial-gradient(closest-side, rgb(255 226 160 / 0.55), transparent)" }}
        initial={r.initial}
        animate={r.state}
        variants={{ hidden: { opacity: 0, scale: 0.7 }, shown: { opacity: [0, 0.9, 0.35], scale: 1 } }}
        transition={r.transition(0.3, 3.2, "easeOut")}
      />
      <h2 className="relative m-0 font-normal">
        <Inked className="t-script-l" delay={0.5} duration={2.4}>
          {T.onceUpon.title}
        </Inked>
      </h2>
      <Divider className="relative mt-[3cqh] w-[46%] text-[var(--color-gold)]" delay={2.6} />
      <Words
        text={T.onceUpon.text}
        className="t-body relative mt-[3cqh] max-w-[30ch] italic"
        delay={2.9}
      />
    </Frame>
  );
}

/* ── 2–3 · L'enfance ──────────────────────────────────────────────────── */
function ChildAdam() {
  return (
    <Frame index={2} running={running(1)}>
      <Photo
        photo={photos.partner1Child}
        tilt={-2.2}
        corners
        className="ml-[2%] w-[min(70%,42cqh)]"
        delay={0.1}
      />
      <div className="mt-auto pl-[4%]">
        <h2 className="m-0 font-normal">
          <Inked className="t-script-l" delay={1.1}>
            {couple.partner1}
          </Inked>
        </h2>
        <Words text={T.childhood.partner1} className="t-body m-0 mt-[0.4em] italic" delay={1.9} />
      </div>
    </Frame>
  );
}

function ChildLina() {
  return (
    <Frame index={3} running={running(1)} className="items-end text-right">
      <div className="pr-[4%]">
        <h2 className="m-0 font-normal">
          <Inked className="t-script-l" delay={1.1}>
            {couple.partner2}
          </Inked>
        </h2>
        <Words text={T.childhood.partner2} className="t-body m-0 mt-[0.4em] italic" delay={1.9} />
      </div>
      <Photo
        photo={photos.partner2Child}
        tilt={1.8}
        corners
        className="mr-[2%] mt-auto w-[min(70%,42cqh)]"
        delay={0.4}
      />
    </Frame>
  );
}

/* ── 4–5 · La rencontre ───────────────────────────────────────────────── */
/** Chemin doré qui file vers la reliure, où il rejoint celui de la page voisine. */
function Path({ toward, delay }: { toward: "right" | "left"; delay: number }) {
  const r = useReveal();
  const d =
    toward === "right"
      ? "M10 70 C 40 20, 70 90, 105 46"
      : "M-5 46 C 30 0, 60 80, 90 30";
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="pointer-events-none absolute left-[-11%] top-[60%] h-[14%] w-[122%] text-[var(--color-gold)]"
      aria-hidden
    >
      <motion.path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        vectorEffect="non-scaling-stroke"
        strokeLinecap="round"
        initial={r.initial}
        animate={r.state}
        variants={{ hidden: { pathLength: 0 }, shown: { pathLength: 1 } }}
        transition={r.transition(delay, 1.6, "easeInOut")}
      />
    </svg>
  );
}

function MeetAdam() {
  return (
    <Frame index={4} running={running(2)}>
      <Photo
        photo={photos.partner1Adult}
        variant="oval"
        ratio={0.78}
        className="ml-auto mr-[4%] w-[min(60%,38cqh)]"
        delay={0.1}
      />
      <Path toward="right" delay={1.2} />
      <Words text={T.meeting.title} as="h2" className="t-title m-0 mt-auto max-w-[16ch] font-medium" delay={1.4} />
    </Frame>
  );
}

function MeetLina() {
  return (
    <Frame index={5} running={running(2)} className="items-end text-right">
      <Photo
        photo={photos.partner2Adult}
        variant="oval"
        ratio={0.78}
        className="ml-[4%] mr-auto w-[min(60%,38cqh)]"
        delay={0.4}
      />
      <Path toward="left" delay={2} />
      <div className="mt-auto flex flex-col items-end">
        <Rosette className="mb-[2cqh] w-[9%] text-[var(--color-gold)]" delay={2.6} />
        <Words text={T.meeting.text} className="t-body m-0 max-w-[26ch] italic" delay={2.4} />
      </div>
    </Frame>
  );
}

/* ── 6–7 · Leur histoire ──────────────────────────────────────────────── */
function StoryMain() {
  const [main] = photos.story;
  return (
    <Frame index={6} running={running(3)}>
      <Words text={T.story.title} as="h2" className="t-title-s m-0 max-w-[22ch] font-medium" delay={0.2} />
      <div className="mt-auto flex justify-center">
        <Photo
          photo={main}
          caption={main.caption}
          ratio={0.95}
          tilt={-1.4}
          corners
          className="w-[min(88%,56cqh)]"
          delay={0.8}
        />
      </div>
    </Frame>
  );
}

function StoryCollage() {
  const [, a, b, c] = photos.story;
  const { spread } = useBookActions();
  if (!spread) return <StoryCollageMobile />;
  return (
    <Frame index={7} running={running(3)}>
      <div className="relative w-full flex-1">
        <div className="absolute inset-x-0 top-0 mx-auto aspect-[0.86] max-h-full max-w-full">
          <Photo photo={a} caption={a.caption} ratio={0.62} tilt={-3} className="absolute left-0 top-0 w-[40%]" delay={0.1} />
          <Photo photo={b} caption={b.caption} ratio={0.8} tilt={2.6} className="absolute right-[1%] top-[2%] w-[47%]" delay={0.6} />
          <Photo photo={c} caption={c.caption} ratio={1.83} tilt={-1.2} className="absolute bottom-[1%] right-0 w-[60%]" delay={1.1} />
          <Sprig
            length={120}
            bend={0.2}
            leaves={6}
            berries
            className="absolute bottom-[3%] left-[3%] w-[28%] text-[var(--color-gold)]"
            style={{ transform: "rotate(-24deg)" }}
            delay={1.6}
          />
        </div>
      </div>
      <Words text={T.story.text} className="t-body m-0 mt-[2cqh] text-right italic" delay={2} />
    </Frame>
  );
}

/** Téléphone : composition en flux (deux tirages côte à côte, un en dessous),
    dimensionnée sur la hauteur de page pour que rien ne soit coupé. */
function StoryCollageMobile() {
  const [, a, b, c] = photos.story;
  return (
    <Frame index={7} running={running(3)} className="page-scroll">
      <div className="flex flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-[4%]">
          <Photo photo={a} caption={a.caption} ratio={0.7} tilt={-2.5} className="w-[min(44%,21cqh)]" delay={0.1} />
          <Photo photo={b} caption={b.caption} ratio={0.8} tilt={2.2} className="mt-[3cqh] w-[min(50%,24cqh)]" delay={0.5} />
        </div>
        <Photo photo={c} caption={c.caption} ratio={1.83} tilt={-1.2} className="mx-auto mt-[2cqh] w-[min(82%,38cqh)]" delay={0.9} />
        <Words text={T.story.text} className="t-body m-0 mt-[2cqh] text-right italic" delay={1.4} />
      </div>
    </Frame>
  );
}

/* ── 8–9 · Un nouveau chapitre ────────────────────────────────────────── */
function NewChapterMonogram() {
  const r = useReveal();
  return (
    <Frame index={8} running={running(4)} className="items-center justify-center text-center">
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-[-10%]"
        style={{ background: "radial-gradient(closest-side, rgb(255 236 190 / 0.75), transparent 75%)" }}
        initial={r.initial}
        animate={r.state}
        variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }}
        transition={r.transition(0, 2.4)}
      />
      <Monogram size="min(72cqi, 46cqh)" delay={0.2} />
      <Fade delay={1.6} className="mt-[3cqh]">
        <span className="t-caps block text-[length:max(11px,min(2.8cqi,2cqh))] text-[var(--page-muted)]">Chapitre IV</span>
        <span className="mt-[0.2em] block font-script text-[length:min(10cqi,7cqh)] leading-tight">{T.newChapter.chapter}</span>
      </Fade>
    </Frame>
  );
}

function NewChapterText() {
  const { next } = useBookActions();
  return (
    <Frame index={9} running={running(4)} className="justify-center">
      <Words text={T.newChapter.title} as="h2" className="t-title m-0 font-medium" delay={0.3} stagger={0.06} />
      <Divider className="mt-[4cqh] w-[40%] text-[var(--color-gold)]" delay={1.8} />
      <Words text={T.newChapter.text} className="t-body m-0 mt-[4cqh] italic" delay={2.1} />
      <Fade delay={3.4} className="mt-[6cqh] self-end">
        <button type="button" className="btn-line text-[var(--page-ink)]" onClick={next}>
          {T.newChapter.turn}
          <span aria-hidden>→</span>
        </button>
      </Fade>
    </Frame>
  );
}

/* ── 10 · Le faire-part ───────────────────────────────────────────────── */
function Invitation() {
  const d = dateParts(wedding.date);
  const gold = "text-[var(--color-gold)]";
  return (
    <div className="page-inner" style={{ padding: "min(5cqi,4cqh)" }}>
      <div className="relative flex flex-1 flex-col items-center justify-center px-[9%] py-[6%] text-center">
        {/* bordure fine à double filet */}
        <div aria-hidden className="pointer-events-none absolute inset-0 border border-[#b99a62]" />
        <div aria-hidden className="pointer-events-none absolute inset-[5px] border border-[#cdb688]/70" />
        <Corner className={`absolute left-[6px] top-[6px] w-[13%] ${gold}`} delay={0.1} />
        <Corner className={`absolute right-[6px] top-[6px] w-[13%] ${gold}`} style={{ transform: "scaleX(-1)" }} delay={0.2} />
        <Corner className={`absolute bottom-[6px] left-[6px] w-[13%] ${gold}`} style={{ transform: "scaleY(-1)" }} delay={0.3} />
        <Corner className={`absolute bottom-[6px] right-[6px] w-[13%] ${gold}`} style={{ transform: "scale(-1)" }} delay={0.4} />

        {/* guirlande florale */}
        <div className={`relative flex w-[62%] items-center justify-center ${gold}`} aria-hidden>
          <Sprig length={140} bend={0.12} leaves={6} berries className="w-1/2" style={{ transform: "scaleX(-1)" }} delay={0.3} />
          <Rosette className="mx-[-4%] w-[16%] shrink-0" delay={0.8} />
          <Sprig length={140} bend={0.12} leaves={6} berries className="w-1/2" delay={0.3} />
        </div>

        <h2 className="m-0 mt-[1.5cqh] font-normal">
          <Inked className="t-script-l" delay={0.7} duration={2}>
            {`${couple.partner1} & ${couple.partner2}`}
          </Inked>
        </h2>
        <Fade delay={1.8} as="p" className="t-body-s m-0 mt-[0.6cqh] italic text-[var(--page-muted)]">
          {T.invitation.lead}
        </Fade>

        <Fade delay={2.2} className="mt-[3cqh] flex items-center justify-center gap-[4cqi]">
          <span className="t-caps border-y border-[#b99a62] py-[0.5em] text-[length:max(11px,min(3.2cqi,2.3cqh))]">{d.month}</span>
          <span className="font-display text-[length:min(15cqi,9.5cqh)] font-medium leading-none">{d.day}</span>
          <span className="t-caps border-y border-[#b99a62] py-[0.5em] text-[length:max(11px,min(3.2cqi,2.3cqh))]">{d.year}</span>
        </Fade>
        <Fade delay={2.4} as="p" className="t-caps m-0 mt-[1.2cqh] text-[length:max(11px,min(2.7cqi,1.9cqh))] text-[var(--page-muted)]">
          {d.weekday} · à {formatTime(wedding.ceremonyTime)}
        </Fade>

        <Divider className={`mt-[2.4cqh] w-[34%] ${gold}`} delay={2.6} />

        <Fade delay={2.8} className="mt-[2.2cqh]">
          <p className="t-caps m-0 text-[length:min(4cqi,2.8cqh)] tracking-[0.18em]">{wedding.venue.name}</p>
          <p className="t-body-s m-0 mt-[0.3em] italic">
            {wedding.venue.city}, {wedding.venue.country}
          </p>
        </Fade>

        <Fade delay={3.2} as="p" className="t-body-s m-0 mt-[2.2cqh] max-w-[34ch]">
          {T.invitation.reception} {formatTime(wedding.receptionTime)}.
        </Fade>
        <Fade delay={3.5} as="p" className="t-body-s m-0 mt-[1cqh] max-w-[34ch] italic text-[var(--page-muted)]">
          {T.invitation.closing}
        </Fade>
      </div>
    </div>
  );
}

/* ── 11 · Informations pratiques et réponse ───────────────────────────── */
function Practical() {
  const { openRsvp } = useBookActions();
  const deadline = wedding.rsvp.deadline ? formatLongDate(wedding.rsvp.deadline).replace(/^\S+ /, "") : "";
  const items: { label: string; value: ReactNode }[] = [
    {
      label: "Date et horaires",
      value: (
        <>
          <span className="first-letter:uppercase inline-block">{formatLongDate(wedding.date)}</span>
          <br />
          Cérémonie à {formatTime(wedding.ceremonyTime)} · Réception à {formatTime(wedding.receptionTime)}
        </>
      ),
    },
    {
      label: "Lieu",
      value: (
        <>
          {wedding.venue.name}
          <br />
          {wedding.venue.address}
        </>
      ),
    },
    {
      label: "Accès et itinéraire",
      value: (
        <>
          {wedding.venue.access}{" "}
          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="whitespace-nowrap border-b border-current font-display font-semibold not-italic text-[var(--color-gold-deep)]"
          >
            Ouvrir l'itinéraire ↗
          </a>
        </>
      ),
    },
    { label: "Dress code", value: wedding.dressCode },
  ];

  return (
    <Frame index={11} running={`${ordinal[5]} · ${T.practical.title}`} className="page-scroll">
      <dl className="m-0 grid gap-[2.2cqh]">
        {items.map((it, i) => (
          <Fade key={it.label} delay={0.2 + i * 0.15}>
            <dt className="t-caps text-[length:max(11px,min(2.5cqi,1.8cqh))] text-[var(--color-gold-deep)]">{it.label}</dt>
            <dd className="t-body-s m-0 mt-[0.25em]">{it.value}</dd>
          </Fade>
        ))}
      </dl>
      <Fade delay={1} className="mt-auto pt-[3cqh]">
        <div className="border-t border-[#c9b28a] pt-[2.4cqh] text-center">
          <h2 className="t-caps m-0 text-[length:max(11px,min(2.7cqi,1.9cqh))] text-[var(--page-muted)]">{T.practical.rsvpTitle}</h2>
          {deadline && <p className="t-body-s m-0 mt-[0.4em] italic">Merci de nous répondre avant le {deadline}.</p>}
          <button type="button" className="btn-ink mt-[2cqh]" onClick={openRsvp}>
            {T.practical.rsvpCta}
          </button>
        </div>
      </Fade>
    </Frame>
  );
}

/* ── Liste ordonnée des pages ─────────────────────────────────────────── */
export type PageDef = { id: string; chapter: number; label: string; render: () => ReactNode };

export const pages: PageDef[] = [
  { id: "frontispice", chapter: 0, label: "Frontispice et table des chapitres", render: () => <Frontispiece /> },
  { id: "il-etait-une-fois", chapter: 0, label: "Il était une fois", render: () => <OnceUpon /> },
  { id: "enfance-1", chapter: 1, label: `L'enfance d'${couple.partner1}`, render: () => <ChildAdam /> },
  { id: "enfance-2", chapter: 1, label: `L'enfance de ${couple.partner2}`, render: () => <ChildLina /> },
  { id: "rencontre-1", chapter: 2, label: "La rencontre", render: () => <MeetAdam /> },
  { id: "rencontre-2", chapter: 2, label: "La rencontre, suite", render: () => <MeetLina /> },
  { id: "histoire-1", chapter: 3, label: "Leur histoire", render: () => <StoryMain /> },
  { id: "histoire-2", chapter: 3, label: "Leur histoire, souvenirs", render: () => <StoryCollage /> },
  { id: "chapitre-1", chapter: 4, label: "Un nouveau chapitre", render: () => <NewChapterMonogram /> },
  { id: "chapitre-2", chapter: 4, label: "Un nouveau chapitre, suite", render: () => <NewChapterText /> },
  { id: "faire-part", chapter: 5, label: "Le faire-part", render: () => <Invitation /> },
  { id: "pratique", chapter: 5, label: "Informations pratiques et réponse", render: () => <Practical /> },
];

export const firstPageOfChapter = (chapter: number) => pages.findIndex((p) => p.chapter === chapter);
