import { films } from "./films";
import type { JournalEntry, LibraryData } from "./library";

const STORAGE_KEY = "aftrtaste-library-v1";
const knownFilmIds = new Set(films.map((film) => film.id));

export type LibrarySnapshot = {
  library: LibraryData;
  isLoaded: boolean;
  storageError: string | null;
};

type StoredLibrary = LibraryData & { version: 1 };

const EMPTY_LIBRARY: LibraryData = {
  watchlistIds: [],
  journalEntries: [],
};

const INITIAL_SNAPSHOT: LibrarySnapshot = {
  library: EMPTY_LIBRARY,
  isLoaded: false,
  storageError: null,
};

const listeners = new Set<() => void>();
let snapshot = INITIAL_SNAPSHOT;
let initialized = false;

function isKnownFilmId(value: unknown): value is string {
  return typeof value === "string" && knownFilmIds.has(value);
}

function isValidDate(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsedDate = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === value
  );
}

function isValidRating(value: unknown): value is number | null {
  return (
    value === null ||
    (typeof value === "number" &&
      value >= 0.5 &&
      value <= 5 &&
      Number.isInteger(value * 2))
  );
}

function isJournalEntry(value: unknown): value is JournalEntry {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === "string" &&
    entry.id.length > 0 &&
    isKnownFilmId(entry.filmId) &&
    isValidDate(entry.watchedOn) &&
    isValidRating(entry.rating) &&
    typeof entry.createdAt === "string" &&
    !Number.isNaN(Date.parse(entry.createdAt))
  );
}

function isStoredLibrary(value: unknown): value is StoredLibrary {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const storedLibrary = value as Record<string, unknown>;
  if (
    storedLibrary.version !== 1 ||
    !Array.isArray(storedLibrary.watchlistIds) ||
    !Array.isArray(storedLibrary.journalEntries) ||
    !storedLibrary.watchlistIds.every(isKnownFilmId) ||
    new Set(storedLibrary.watchlistIds).size !==
      storedLibrary.watchlistIds.length
  ) {
    return false;
  }

  const entryIds = new Set<string>();
  for (const entry of storedLibrary.journalEntries) {
    if (!isJournalEntry(entry) || entryIds.has(entry.id)) {
      return false;
    }

    entryIds.add(entry.id);
  }

  return true;
}

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function initializeLibraryStore() {
  if (initialized) {
    return;
  }

  initialized = true;
  try {
    const savedLibrary = window.localStorage.getItem(STORAGE_KEY);
    if (savedLibrary === null) {
      snapshot = { ...INITIAL_SNAPSHOT, isLoaded: true };
    } else {
      const parsedLibrary: unknown = JSON.parse(savedLibrary);
      if (!isStoredLibrary(parsedLibrary)) {
        throw new Error("Saved library data did not match the expected format.");
      }

      snapshot = {
        library: {
          watchlistIds: parsedLibrary.watchlistIds,
          journalEntries: parsedLibrary.journalEntries,
        },
        isLoaded: true,
        storageError: null,
      };
    }
  } catch (error) {
    console.error("Could not read the AftrTaste library from localStorage.", error);
    snapshot = {
      ...INITIAL_SNAPSHOT,
      isLoaded: true,
      storageError:
        "AftrTaste could not read its saved browser data. It has been left untouched.",
    };
  }
  notifyListeners();
}

export function subscribeToLibrary(listener: () => void) {
  listeners.add(listener);
  initializeLibraryStore();
  return () => listeners.delete(listener);
}

export function getLibrarySnapshot() {
  return snapshot;
}

export function getServerLibrarySnapshot() {
  return INITIAL_SNAPSHOT;
}

function updateLibrary(updater: (current: LibraryData) => LibraryData) {
  initializeLibraryStore();
  const library = updater(snapshot.library);
  let nextSnapshot: LibrarySnapshot = { ...snapshot, library };

  if (snapshot.storageError === null) {
    try {
      const savedLibrary: StoredLibrary = { version: 1, ...library };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedLibrary));
    } catch (error) {
      console.error("Could not save the AftrTaste library to localStorage.", error);
      nextSnapshot = {
        ...nextSnapshot,
        storageError:
          "AftrTaste could not save changes in this browser. Changes will not survive a refresh.",
      };
    }
  }

  snapshot = nextSnapshot;
  notifyListeners();
}

export function addToWatchlist(filmId: string) {
  updateLibrary((current) =>
    current.watchlistIds.includes(filmId)
      ? current
      : { ...current, watchlistIds: [...current.watchlistIds, filmId] },
  );
}

export function removeFromWatchlist(filmId: string) {
  updateLibrary((current) => ({
    ...current,
    watchlistIds: current.watchlistIds.filter((id) => id !== filmId),
  }));
}

export function logWatch(
  filmId: string,
  watchedOn: string,
  rating: number | null,
) {
  const entry: JournalEntry = {
    id: crypto.randomUUID(),
    filmId,
    watchedOn,
    rating,
    createdAt: new Date().toISOString(),
  };
  updateLibrary((current) => ({
    ...current,
    journalEntries: [...current.journalEntries, entry],
  }));
}

export function updateJournalEntry(
  entryId: string,
  updates: Pick<JournalEntry, "watchedOn" | "rating">,
) {
  updateLibrary((current) => ({
    ...current,
    journalEntries: current.journalEntries.map((entry) =>
      entry.id === entryId ? { ...entry, ...updates } : entry,
    ),
  }));
}

export function deleteJournalEntry(entryId: string) {
  updateLibrary((current) => ({
    ...current,
    journalEntries: current.journalEntries.filter(
      (entry) => entry.id !== entryId,
    ),
  }));
}
