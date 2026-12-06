import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Monogram } from "./components/Ornaments";
import { Particles } from "./components/Particles";
import { EnvelopeScene } from "./scenes/EnvelopeScene";
import { BookScene } from "./scenes/book/BookScene";
import { firstPageOfChapter } from "./scenes/book/pages";

type Scene = "loading" | "envelope" | "book";

/** Attend les polices (au plus 1,8 s) pour éviter tout saut de texte. */
function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timeout = setTimeout(() => setReady(true), 1800);
    document.fonts?.ready.then(() => setReady(true));
    return () => clearTimeout(timeout);
  }, []);
  return ready;
}

export default function App() {
  const fontsReady = useFontsReady();
  const [scene, setScene] = useState<Scene>("loading");
  const [openAt, setOpenAt] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (fontsReady && scene === "loading") setScene("envelope");
  }, [fontsReady, scene]);

  return (
    <main className="stage">
      <div className="candle" aria-hidden />
      <Particles />
      <AnimatePresence>
        {scene === "loading" && (
          <motion.div
            key="loading"
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.8 }}
            exit={{ opacity: 0, transition: { duration: 0.5 } }}
            role="status"
            aria-label="Chargement de l'invitation"
          >
            <Monogram size="84px" tone="gilt" />
          </motion.div>
        )}

        {scene === "envelope" && (
          <EnvelopeScene
            key="envelope"
            onOpenBook={() => setScene("book")}
            onSkip={() => {
              setOpenAt(firstPageOfChapter(5));
              setScene("book");
            }}
          />
        )}

        {scene === "book" && (
          <motion.div key="book" className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: openAt !== undefined ? 0.1 : 0.5 }}>
            <BookScene openAt={openAt} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
