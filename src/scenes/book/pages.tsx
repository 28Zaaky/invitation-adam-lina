import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { wedding } from "../../config/wedding";
import { Fade, Inked, Words, useReveal } from "../../components/PageReveal";
import { Corner, Divider, Monogram, Rosette, Sprig } from "../../components/Ornaments";
import { Photo } from "../../components/Photo";
import { RsvpForm } from "../../components/RsvpForm";
import { asset, dateParts, formatTime, roman } from "../../lib/format";
import { useBookActions } from "./BookContext";

const { texts: T, photos, couple } = wedding;
const names = `${couple.partner1} & ${couple.partner2}`;

export type Chapter = { title: string; light: number };

/** Lien vers la version PDF (générée par `npm run pdf`). */
function PdfLink({ className }: { className?: string }) {
  return (
    <a href={asset("invitation.pdf")} target="_blank" rel="noreferrer" className={`btn-line text-[var(--color-khaki-deep)] ${className ?? ""}`}>
      {T.invitation.pdf}
      <span aria-hidden>↗</span>
    </a>
  );
}

export const chapters: Chapter[] = [
  { title: T.contents.title, light: 0.6 },
  { title: T.childhood.chapter, light: 0.7 },
  { title: T.invitation.chapter, light: 0.9 },
];

/* ── Cadre commun : folio en pied de page ─────────────────────────────── */
function Frame({ index, children, className }: { index: number; children: ReactNode; className?: string }) {
  // la page 0 est une page de droite (face à la page de garde)
  const left = index % 2 === 1;
  return (
    <div className="page-inner">
      <div className={`relative flex min-h-0 flex-1 flex-col ${className ?? ""}`}>{children}</div>
      <div className={`t-folio mt-[2cqh] ${left ? "text-left" : "text-right"}`} aria-hidden>
        {roman(index + 1)}
      </div>
    </div>
  );
}

/* ── 0 · Sommaire ─────────────────────────────────────────────────────── */
function Contents() {
  const { goToChapter, next } = useBookActions();
  return (
    <Frame index={0} className="items-center justify-center text-center">
      <Monogram size="min(44cqi, 24cqh)" delay={0.1} />
      <h2 className="m-0 mt-[3cqh] font-normal">
        <Inked className="t-script-l text-[var(--color-khaki-deep)]" delay={0.9} duration={1.8}>
          {T.contents.title}
        </Inked>
      </h2>
      <Divider className="mt-[1.5cqh] w-[36%] text-[var(--color-gold)]" delay={1.6} />
      <ol className="m-0 mt-[4cqh] w-full list-none p-0 text-left">
        {chapters.slice(1).map((c, i) => (
          <Fade as="li" key={c.title} delay={2 + i * 0.35}>
            <button
              type="button"
              onClick={() => goToChapter(i + 1)}
              className="t-body flex w-full items-baseline gap-2 py-[1cqh] text-left transition-colors hover:text-[var(--color-gold-deep)]"
              style={{ minHeight: 44 }}
            >
              <span className="w-[2em] shrink-0 font-display italic text-[var(--color-gold-deep)]">
                {roman(i + 1).toUpperCase()}.
              </span>
              <span className="shrink-0">{c.title}</span>
              <span className="mx-1 flex-1 translate-y-[-0.25em] border-b border-dotted border-[var(--color-gold)]" />
              <span className="t-folio shrink-0">{roman(firstPageOfChapter(i + 1) + 1)}</span>
            </button>
          </Fade>
        ))}
      </ol>
      <Fade delay={3} className="mt-[5cqh] flex flex-col items-center gap-[1.5cqh]">
        <button type="button" className="btn-ink" onClick={next}>
          {T.contents.turn}
        </button>
        <PdfLink />
      </Fade>
    </Frame>
  );
}

/* ── 1 · Il était une fois : la photo d'enfance ───────────────────────── */
function Childhood() {
  const r = useReveal();
  return (
    <Frame index={1} className="items-center text-center">
      <Corner className="absolute left-0 top-0 w-[15%] text-[var(--color-gold)]" delay={0.1} />
      <Corner
        className="absolute bottom-0 right-0 w-[15%] text-[var(--color-gold)]"
        style={{ transform: "rotate(180deg)" }}
        delay={0.3}
      />
      {/* halo de lumière qui accompagne l'écriture */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[10%] h-[34%] w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: "radial-gradient(closest-side, rgb(255 240 200 / 0.6), transparent)" }}
        initial={r.initial}
        animate={r.state}
        variants={{ hidden: { opacity: 0, scale: 0.7 }, shown: { opacity: [0, 0.9, 0.4], scale: 1 } }}
        transition={r.transition(0.2, 3, "easeOut")}
      />

      <h2 className="relative m-0 mt-[1cqh] font-normal">
        <span className="block">
          <Inked className="t-script-s" delay={0.3} duration={1.6}>
            {T.childhood.title}
          </Inked>
        </span>
        <span className="block">
          <Inked className="t-script-l text-[var(--color-khaki-deep)]" delay={1.2} duration={2}>
            {names}
          </Inked>
        </span>
      </h2>

      <Photo
        photo={photos.childhood}
        tilt={-1.6}
        corners
        ratio={0.8}
        className="mt-[3cqh] w-[min(64%,35cqh)]"
        delay={2.2}
      />

      <div className="relative mt-auto pt-[2.5cqh]">
        <Fade delay={3.6}>
          <p className="t-script-s m-0">{T.childhood.continues}</p>
        </Fade>
        <Words text={T.childhood.text} className="t-body m-0 mx-auto mt-[0.6cqh] max-w-[28ch] italic" delay={4} />
      </div>
    </Frame>
  );
}

/* ── 2 · Le faire-part ────────────────────────────────────────────────── */
function Invitation() {
  const d = dateParts(wedding.date);
  const gold = "text-[var(--color-gold)]";
  const rule = "border-[var(--color-gold)]/70";
  const moments = [wedding.ceremony, wedding.reception];
  return (
    <div className="page-inner" style={{ padding: "min(5cqi,4cqh)" }}>
      <div className="relative flex-1">
        {/* bordure fine à double filet, fixe pendant que le contenu défile */}
        <div aria-hidden className={`pointer-events-none absolute inset-0 z-[2] border ${rule}`} />
        <div aria-hidden className="pointer-events-none absolute inset-[5px] z-[2] border border-[var(--color-khaki)]/35" />
        <Corner className={`pointer-events-none absolute left-[6px] top-[6px] z-[2] w-[13%] ${gold}`} delay={0.1} />
        <Corner className={`pointer-events-none absolute right-[6px] top-[6px] z-[2] w-[13%] ${gold}`} style={{ transform: "scaleX(-1)" }} delay={0.2} />
        <Corner className={`pointer-events-none absolute bottom-[6px] left-[6px] z-[2] w-[13%] ${gold}`} style={{ transform: "scaleY(-1)" }} delay={0.3} />
        <Corner className={`pointer-events-none absolute bottom-[6px] right-[6px] z-[2] w-[13%] ${gold}`} style={{ transform: "scale(-1)" }} delay={0.4} />

        {/* le faire-part occupe la première vue ; le carton réponse suit, en faisant défiler */}
        <div className="page-scroll invite-scroll absolute inset-[6px]">
        <div className="flex min-h-full flex-col items-center justify-center px-[8%] py-[6%] text-center">

        {/* guirlande florale */}
        <div className="relative flex w-[58%] items-center justify-center text-[var(--color-khaki)]" aria-hidden>
          <Sprig length={140} bend={0.12} leaves={6} berries className="w-1/2" style={{ transform: "scaleX(-1)" }} delay={0.3} />
          <Rosette className={`mx-[-4%] w-[16%] shrink-0 ${gold}`} delay={0.8} />
          <Sprig length={140} bend={0.12} leaves={6} berries className="w-1/2" delay={0.3} />
        </div>

        <h2 className="m-0 mt-[1.5cqh] font-normal">
          <Inked className="t-script-l text-[var(--color-khaki-deep)]" delay={0.7} duration={2}>
            {names}
          </Inked>
        </h2>
        <Fade delay={1.8} as="p" className="t-body-s m-0 mt-[0.6cqh] max-w-[26ch] italic text-[var(--page-muted)]">
          {T.invitation.lead}
        </Fade>

        {/* date */}
        <Fade delay={2.2} className="mt-[3cqh] flex flex-col items-center">
          <span className="t-caps text-[length:max(11px,min(2.7cqi,1.9cqh))] text-[var(--page-muted)]">{d.weekday}</span>
          <span className="mt-[0.8cqh] flex items-center justify-center gap-[4cqi]">
            <span className={`t-caps border-y ${rule} py-[0.5em] text-[length:max(11px,min(3.2cqi,2.3cqh))]`}>{d.month}</span>
            <span className="font-display text-[length:min(15cqi,9.5cqh)] font-medium leading-none lining-nums">
              {d.day}
              {d.day === "1" && <sup className="ml-[0.04em] text-[0.36em] font-medium">er</sup>}
            </span>
            <span className={`t-caps border-y ${rule} py-[0.5em] text-[length:max(11px,min(3.2cqi,2.3cqh))] lining-nums`}>{d.year}</span>
          </span>
        </Fade>

        <Divider className={`mt-[2.6cqh] w-[34%] ${gold}`} delay={2.6} />

        {/* mairie · réception */}
        <div className="mt-[2.4cqh] grid w-full grid-cols-2">
          {moments.map((m, i) => (
            <Fade
              key={m.label}
              delay={2.9 + i * 0.35}
              className={`flex flex-col items-center px-[6%] ${i ? `border-l ${rule}` : ""}`}
            >
              <span className="t-caps text-[length:max(11px,min(2.6cqi,1.85cqh))] text-[var(--color-gold-deep)]">{m.label}</span>
              {/* le lieu occupe la place libre : les heures des deux colonnes restent alignées,
                  même si un lieu tient sur deux lignes et l'autre sur une */}
              <span className="t-body-s mt-[0.5em] flex flex-1 items-center leading-[1.3]" style={{ textWrap: "balance" }}>
                {m.place}
              </span>
              <span className="mt-[0.4em] font-display text-[length:max(17px,min(5.4cqi,3.8cqh))] font-medium leading-none text-[var(--color-khaki-deep)] lining-nums">
                {formatTime(m.time)}
              </span>
            </Fade>
          ))}
        </div>

        <Fade delay={3.8} className="mt-[3.2cqh] flex flex-col items-center gap-[0.6cqh]">
          <a href="#carton-reponse" className="btn-ink btn-compact" onClick={toForm}>
            {T.invitation.rsvpCta}
            <span aria-hidden>↓</span>
          </a>
          <PdfLink />
        </Fade>
        </div>
        <Fade delay={4.2}>
          <RsvpForm />
        </Fade>
        </div>
      </div>
    </div>
  );
}

/** Descend en douceur jusqu'au carton réponse, à l'intérieur de la page
    (sans scrollIntoView, qui ferait aussi bouger le livre et la scène). */
const toForm = (e: React.MouseEvent<HTMLAnchorElement>) => {
  e.preventDefault();
  const box = e.currentTarget.closest<HTMLElement>(".invite-scroll");
  const form = box?.querySelector<HTMLElement>("[data-rsvp]");
  if (box && form) box.scrollTo({ top: form.offsetTop - 4, behavior: "smooth" });
};

/* ── Liste ordonnée des pages ─────────────────────────────────────────── */
export type PageDef = { id: string; chapter: number; label: string; render: () => ReactNode };

export const pages: PageDef[] = [
  { id: "sommaire", chapter: 0, label: "Sommaire", render: () => <Contents /> },
  { id: "il-etait-une-fois", chapter: 1, label: `Il était une fois ${names}`, render: () => <Childhood /> },
  { id: "faire-part", chapter: 2, label: "Le faire-part", render: () => <Invitation /> },
];

export const firstPageOfChapter = (chapter: number) => pages.findIndex((p) => p.chapter === chapter);
