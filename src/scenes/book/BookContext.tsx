import { createContext, useContext } from "react";

export type BookActions = {
  goToChapter: (chapter: number) => void;
  next: () => void;
  openRsvp: () => void;
};

export const BookActionsContext = createContext<BookActions>({
  goToChapter: () => {},
  next: () => {},
  openRsvp: () => {},
});

export const useBookActions = () => useContext(BookActionsContext);
