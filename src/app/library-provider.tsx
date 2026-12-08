"use client";

import {
  createContext,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { JournalEntry, LibraryData } from "@/data/library";
import {
  addToWatchlist,
  addFilmToList,
  createFilmList,
  deleteFilmList,
  deleteJournalEntry,
  getLibrarySnapshot,
  getServerLibrarySnapshot,
  logWatch,
  markWatched,
  removeFilmFromList,
  removeFromWatchlist,
  renameFilmList,
  setFilmRating,
  subscribeToLibrary,
  toggleFilmLike,
  updateJournalEntry,
} from "@/data/library-store";

type LibraryContextValue = LibraryData & {
  isLoaded: boolean;
  storageError: string | null;
  addToWatchlist: (filmId: string) => void;
  removeFromWatchlist: (filmId: string) => void;
  markWatched: (filmId: string) => void;
  setFilmRating: (filmId: string, rating: number | null) => void;
  toggleFilmLike: (filmId: string) => void;
  createFilmList: (name: string) => void;
  renameFilmList: (listId: string, name: string) => void;
  deleteFilmList: (listId: string) => void;
  addFilmToList: (listId: string, filmId: string) => void;
  removeFilmFromList: (listId: string, filmId: string) => void;
  logWatch: (
    filmId: string,
    watchedOn: string,
    rating: number | null,
    reviewText: string,
  ) => void;
  updateJournalEntry: (
    entryId: string,
    updates: Pick<JournalEntry, "watchedOn" | "rating" | "reviewText">,
  ) => void;
  deleteJournalEntry: (entryId: string) => void;
};

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribeToLibrary,
    getLibrarySnapshot,
    getServerLibrarySnapshot,
  );

  const value: LibraryContextValue = {
    ...snapshot.library,
    isLoaded: snapshot.isLoaded,
    storageError: snapshot.storageError,
    addToWatchlist,
    removeFromWatchlist,
    markWatched,
    setFilmRating,
    toggleFilmLike,
    createFilmList,
    renameFilmList,
    deleteFilmList,
    addFilmToList,
    removeFilmFromList,
    logWatch,
    updateJournalEntry,
    deleteJournalEntry,
  };

  return (
    <LibraryContext.Provider value={value}>
      {snapshot.storageError !== null && (
        <p className="storage-alert" role="alert">
          {snapshot.storageError}
        </p>
      )}
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const library = useContext(LibraryContext);
  if (library === null) {
    throw new Error("useLibrary must be used within a LibraryProvider.");
  }

  return library;
}
