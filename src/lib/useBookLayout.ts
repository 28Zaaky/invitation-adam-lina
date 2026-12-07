import { useEffect, useState } from "react";

export type BookLayout = {
  /** Double page (ordinateur, tablette paysage) ou page simple (mobile). */
  spread: boolean;
  pageW: number;
  pageH: number;
  /** Débord de la reliure autour des pages. */
  board: number;
  /** Hauteur réservée à la navigation sous le livre. */
  navH: number;
  topH: number;
  /** Zone réservée à la barre d'accueil de l'iPhone (0 sur ordinateur). */
  safeBottom: number;
  /** Téléphone, livre ouvert : largeur visible de la page de gauche, collée au bord de l'écran. */
  bleed: number;
  /** Téléphone : décalage du livre ouvert pour amener la reliure à `bleed` px du bord. */
  openShift: number;
};

/** Marges de sécurité de l'écran (encoche, barre d'accueil), lues via CSS env(). */
let probe: HTMLDivElement | null = null;
const safeArea = () => {
  if (!probe) {
    probe = document.createElement("div");
    probe.style.cssText =
      "position:fixed;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)";
    document.body.appendChild(probe);
  }
  const cs = getComputedStyle(probe);
  return { top: parseFloat(cs.paddingTop) || 0, bottom: parseFloat(cs.paddingBottom) || 0 };
};

const read = (): BookLayout => {
  const vw = window.innerWidth;
  const vh = window.visualViewport?.height ?? window.innerHeight;
  const short = vh < 560;
  const sa = safeArea();
  const spread = vw >= 900 && vw / vh > 1.15;
  // Téléphone : moins d'espace autour du livre, pour une page plus grande.
  const topH = (short ? 12 : spread ? 56 : 22) + sa.top;
  const navH = (short ? 64 : spread ? 96 : 86) + sa.bottom;
  const safeBottom = sa.bottom;

  if (spread) {
    const availH = vh - topH - navH - 20;
    const availW = vw - 96;
    const pageH = Math.round(Math.min(availH, availW / 2 / 0.7, 860));
    const pageW = Math.round(pageH * 0.7);
    return { spread, pageW, pageH, board: Math.max(6, Math.round(pageH * 0.014)), navH, topH, safeBottom, bleed: 0, openShift: 0 };
  }

  const bleed = Math.round(Math.min(46, Math.max(26, vw * 0.085)));
  const availW = vw - bleed - 14; // page de gauche visible + plat à droite
  const availH = vh - topH - navH - 14;
  let pageW = Math.min(availW, 520);
  let pageH = Math.min(availH, pageW / 0.56);
  if (pageW / pageH > 0.74) pageW = pageH * 0.74;
  pageW = Math.round(pageW);
  pageH = Math.round(pageH);
  const openShift = Math.round(bleed - (vw - pageW) / 2);
  return { spread, pageW, pageH, board: Math.max(5, Math.round(pageH * 0.012)), navH, topH, safeBottom, bleed, openShift };
};

/** Champ de saisie actif : le clavier du téléphone est ouvert. */
const typing = () => {
  const el = document.activeElement;
  return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA");
};

export function useBookLayout() {
  const [layout, setLayout] = useState(read);
  useEffect(() => {
    let raf = 0;
    let width = window.innerWidth;
    const onResize = () => {
      // le clavier qui s'ouvre réduit la hauteur visible : le livre ne doit pas se redimensionner
      if (typing() && window.innerWidth === width) return;
      width = window.innerWidth;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setLayout(read()));
    };
    window.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
    };
  }, []);
  return layout;
}
