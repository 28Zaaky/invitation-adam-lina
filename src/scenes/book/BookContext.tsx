import { createContext, useContext } from "react";

export type BookActions = {
  goToChapter: (chapter: number) => void;
  next: () => void;
};

export const BookActionsContext = createContext<BookActions>({
  goToChapter: () => {},
  next: () => {},
});

export const useBookActions = () => useContext(BookActionsContext);
