export type JournalEntry = {
  id: string;
  filmId: string;
  watchedOn: string;
  rating: number | null;
  createdAt: string;
};

export type LibraryData = {
  watchlistIds: string[];
  journalEntries: JournalEntry[];
};
