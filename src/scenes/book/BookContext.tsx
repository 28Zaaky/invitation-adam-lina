import { createContext, useContext } from "react";

export type BookActions = {
  /** Double page (ordinateur) ou page simple (téléphone). */
  spread: boolean;
  next: () => void;
  goToChapter: (chapter: number) => void;
  openRsvp: () => void;
};

export const BookActionsContext = createContext<BookActions>({
  spread: true,
  next: () => {},
  goToChapter: () => {},
  openRsvp: () => {},
});

export const useBookActions = () => useContext(BookActionsContext);
