export type JournalEntry = {
  id: string;
  filmId: string;
  watchedOn: string;
  rating: number | null;
  reviewText: string;
  isRewatch: boolean;
  createdAt: string;
};

export type FilmList = {
  id: string;
  name: string;
  filmIds: string[];
};

export type LibraryData = {
  watchlistIds: string[];
  journalEntries: JournalEntry[];
  watchedIds: string[];
  filmRatings: Record<string, number>;
  likedFilmIds: string[];
  lists: FilmList[];
};
