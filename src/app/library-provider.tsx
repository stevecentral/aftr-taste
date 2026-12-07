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
  deleteJournalEntry,
  getLibrarySnapshot,
  getServerLibrarySnapshot,
  logWatch,
  removeFromWatchlist,
  subscribeToLibrary,
  updateJournalEntry,
} from "@/data/library-store";

type LibraryContextValue = LibraryData & {
  isLoaded: boolean;
  storageError: string | null;
  addToWatchlist: (filmId: string) => void;
  removeFromWatchlist: (filmId: string) => void;
  logWatch: (filmId: string, watchedOn: string, rating: number | null) => void;
  updateJournalEntry: (
    entryId: string,
    updates: Pick<JournalEntry, "watchedOn" | "rating">,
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
