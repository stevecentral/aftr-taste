import { films } from "./films";
import type { FilmList, JournalEntry, LibraryData } from "./library";

const STORAGE_KEY = "aftrtaste-library-v1";
const knownFilmIds = new Set(films.map((film) => film.id));

export type LibrarySnapshot = {
  library: LibraryData;
  isLoaded: boolean;
  storageError: string | null;
};

type LegacyStoredLibrary = {
  version: 1;
  watchlistIds: string[];
  journalEntries: Omit<JournalEntry, "reviewText" | "isRewatch">[];
};

type StoredLibrary = LibraryData & { version: 2 };

const EMPTY_LIBRARY: LibraryData = {
  watchlistIds: [],
  journalEntries: [],
  watchedIds: [],
  filmRatings: {},
  likedFilmIds: [],
  lists: [],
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

function isJournalEntry(value: unknown, legacy = false): value is JournalEntry {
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
    (legacy ||
      (typeof entry.reviewText === "string" &&
        typeof entry.isRewatch === "boolean")) &&
    typeof entry.createdAt === "string" &&
    !Number.isNaN(Date.parse(entry.createdAt))
  );
}

function isUniqueKnownFilmIds(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every(isKnownFilmId) &&
    new Set(value).size === value.length
  );
}

function isFilmList(value: unknown): value is FilmList {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const list = value as Record<string, unknown>;
  return (
    typeof list.id === "string" &&
    list.id.length > 0 &&
    typeof list.name === "string" &&
    list.name.trim().length > 0 &&
    isUniqueKnownFilmIds(list.filmIds)
  );
}

function isFilmLists(value: unknown): value is FilmList[] {
  return (
    Array.isArray(value) &&
    value.every(isFilmList) &&
    new Set(value.map((list) => list.id)).size === value.length &&
    new Set(
      value.map((list) => list.name.trim().toLocaleLowerCase()),
    ).size === value.length
  );
}

function isJournalEntries(
  value: unknown,
  legacy = false,
): value is JournalEntry[] {
  if (!Array.isArray(value)) {
    return false;
  }

  const entryIds = new Set<string>();
  for (const entry of value) {
    if (!isJournalEntry(entry, legacy) || entryIds.has(entry.id)) {
      return false;
    }

    entryIds.add(entry.id);
  }
  return true;
}

function migrateLegacyLibrary(value: Record<string, unknown>): LibraryData {
  const entries = (value.journalEntries as LegacyStoredLibrary["journalEntries"])
    .map((entry) => ({
      ...entry,
      reviewText: "",
      isRewatch: false,
    }));
  const seenFilmIds = new Set<string>();
  const chronologicalEntries = [...entries].sort(
    (first, second) =>
      first.watchedOn.localeCompare(second.watchedOn) ||
      first.createdAt.localeCompare(second.createdAt),
  );

  for (const entry of chronologicalEntries) {
    entry.isRewatch = seenFilmIds.has(entry.filmId);
    seenFilmIds.add(entry.filmId);
  }

  const latestRatings = new Map<string, JournalEntry>();
  for (const entry of entries) {
    if (entry.rating === null) {
      continue;
    }
    const previous = latestRatings.get(entry.filmId);
    if (
      previous === undefined ||
      entry.watchedOn > previous.watchedOn ||
      (entry.watchedOn === previous.watchedOn &&
        entry.createdAt > previous.createdAt)
    ) {
      latestRatings.set(entry.filmId, entry);
    }
  }

  return {
    watchlistIds: value.watchlistIds as string[],
    journalEntries: entries,
    watchedIds: [...seenFilmIds],
    filmRatings: Object.fromEntries(
      [...latestRatings].map(([filmId, entry]) => [filmId, entry.rating]),
    ) as Record<string, number>,
    likedFilmIds: [],
    lists: [],
  };
}

function parseStoredLibrary(value: unknown): LibraryData {
  if (typeof value !== "object" || value === null) {
    throw new Error("Saved library data did not match the expected format.");
  }

  const storedLibrary = value as Record<string, unknown>;
  if (storedLibrary.version === 1) {
    if (
      !isUniqueKnownFilmIds(storedLibrary.watchlistIds) ||
      !isJournalEntries(storedLibrary.journalEntries, true)
    ) {
      throw new Error("Saved library data did not match the expected format.");
    }
    return migrateLegacyLibrary(storedLibrary);
  }

  const ratings = storedLibrary.filmRatings;
  const validRatings =
    typeof ratings === "object" &&
    ratings !== null &&
    !Array.isArray(ratings) &&
    Object.entries(ratings).every(
      ([filmId, rating]) =>
        isKnownFilmId(filmId) &&
        typeof rating === "number" &&
        rating >= 0.5 &&
        rating <= 5 &&
        Number.isInteger(rating * 2),
    );
  const rawLists = storedLibrary.lists;
  const lists: FilmList[] | null = isFilmLists(rawLists) ? rawLists : null;

  if (
    storedLibrary.version !== 2 ||
    !isUniqueKnownFilmIds(storedLibrary.watchlistIds) ||
    !isUniqueKnownFilmIds(storedLibrary.watchedIds) ||
    !isUniqueKnownFilmIds(storedLibrary.likedFilmIds) ||
    !isJournalEntries(storedLibrary.journalEntries) ||
    !validRatings ||
    lists === null
  ) {
    throw new Error("Saved library data did not match the expected format.");
  }

  return {
    watchlistIds: storedLibrary.watchlistIds,
    journalEntries: storedLibrary.journalEntries,
    watchedIds: storedLibrary.watchedIds,
    filmRatings: storedLibrary.filmRatings as Record<string, number>,
    likedFilmIds: storedLibrary.likedFilmIds,
    lists,
  };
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
      snapshot = {
        library: parseStoredLibrary(parsedLibrary),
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
      const savedLibrary: StoredLibrary = { version: 2, ...library };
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

export function markWatched(filmId: string) {
  updateLibrary((current) => ({
    ...current,
    watchedIds: current.watchedIds.includes(filmId)
      ? current.watchedIds
      : [...current.watchedIds, filmId],
    watchlistIds: current.watchlistIds.filter((id) => id !== filmId),
  }));
}

export function setFilmRating(filmId: string, rating: number | null) {
  updateLibrary((current) => {
    const filmRatings = { ...current.filmRatings };
    if (rating === null) {
      delete filmRatings[filmId];
    } else {
      filmRatings[filmId] = rating;
    }

    return {
      ...current,
      filmRatings,
      watchedIds:
        rating !== null && !current.watchedIds.includes(filmId)
          ? [...current.watchedIds, filmId]
          : current.watchedIds,
      watchlistIds:
        rating !== null
          ? current.watchlistIds.filter((id) => id !== filmId)
          : current.watchlistIds,
    };
  });
}

export function toggleFilmLike(filmId: string) {
  updateLibrary((current) => ({
    ...current,
    likedFilmIds: current.likedFilmIds.includes(filmId)
      ? current.likedFilmIds.filter((id) => id !== filmId)
      : [...current.likedFilmIds, filmId],
  }));
}

export function createFilmList(name: string) {
  const list: FilmList = {
    id: crypto.randomUUID(),
    name: name.trim(),
    filmIds: [],
  };
  updateLibrary((current) => ({ ...current, lists: [...current.lists, list] }));
}

export function renameFilmList(listId: string, name: string) {
  updateLibrary((current) => ({
    ...current,
    lists: current.lists.map((list) =>
      list.id === listId ? { ...list, name: name.trim() } : list,
    ),
  }));
}

export function deleteFilmList(listId: string) {
  updateLibrary((current) => ({
    ...current,
    lists: current.lists.filter((list) => list.id !== listId),
  }));
}

export function addFilmToList(listId: string, filmId: string) {
  updateLibrary((current) => ({
    ...current,
    lists: current.lists.map((list) =>
      list.id === listId && !list.filmIds.includes(filmId)
        ? { ...list, filmIds: [...list.filmIds, filmId] }
        : list,
    ),
  }));
}

export function removeFilmFromList(listId: string, filmId: string) {
  updateLibrary((current) => ({
    ...current,
    lists: current.lists.map((list) =>
      list.id === listId
        ? { ...list, filmIds: list.filmIds.filter((id) => id !== filmId) }
        : list,
    ),
  }));
}

export function logWatch(
  filmId: string,
  watchedOn: string,
  rating: number | null,
  reviewText: string,
) {
  const entry: JournalEntry = {
    id: crypto.randomUUID(),
    filmId,
    watchedOn,
    rating,
    reviewText,
    isRewatch: false,
    createdAt: new Date().toISOString(),
  };
  updateLibrary((current) => {
    entry.isRewatch = current.journalEntries.some(
      (previousEntry) => previousEntry.filmId === filmId,
    );
    return {
      ...current,
      journalEntries: [...current.journalEntries, entry],
      watchedIds: current.watchedIds.includes(filmId)
        ? current.watchedIds
        : [...current.watchedIds, filmId],
      watchlistIds: current.watchlistIds.filter((id) => id !== filmId),
      filmRatings:
        rating === null
          ? current.filmRatings
          : { ...current.filmRatings, [filmId]: rating },
    };
  });
}

export function updateJournalEntry(
  entryId: string,
  updates: Pick<JournalEntry, "watchedOn" | "rating" | "reviewText">,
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
