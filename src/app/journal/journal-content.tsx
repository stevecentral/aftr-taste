"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { films, type Film } from "@/data/films";
import type { JournalEntry } from "@/data/library";
import { useLibrary } from "@/app/library-provider";
import styles from "./page.module.css";

type EntryWithFilm = {
  entry: JournalEntry;
  film: Film;
};

export default function JournalContent() {
  const {
    deleteJournalEntry,
    isLoaded,
    journalEntries,
    updateJournalEntry,
  } = useLibrary();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDate, setEditDate] = useState("");
  const [editRating, setEditRating] = useState("");
  const [editReview, setEditReview] = useState("");
  const [notice, setNotice] = useState("");

  const entries: EntryWithFilm[] = journalEntries
    .slice()
    .sort(
      (first, second) =>
        second.watchedOn.localeCompare(first.watchedOn) ||
        second.createdAt.localeCompare(first.createdAt),
    )
    .map((entry) => ({
      entry,
      film: films.find((film) => film.id === entry.filmId),
    }))
    .filter((item): item is EntryWithFilm => item.film !== undefined);

  function startEditing(entry: JournalEntry) {
    setEditingId(entry.id);
    setEditDate(entry.watchedOn);
    setEditRating(entry.rating === null ? "" : String(entry.rating));
    setEditReview(entry.reviewText);
    setNotice("");
  }

  function saveEdit(event: FormEvent<HTMLFormElement>, entryId: string) {
    event.preventDefault();
    if (!editDate) {
      return;
    }

    updateJournalEntry(entryId, {
      watchedOn: editDate,
      rating: editRating === "" ? null : Number(editRating),
      reviewText: editReview.trim(),
    });
    setEditingId(null);
    setNotice("Journal entry updated.");
  }

  function deleteEntry(entryId: string) {
    deleteJournalEntry(entryId);
    if (editingId === entryId) {
      setEditingId(null);
    }
    setNotice("Journal entry deleted.");
  }

  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <h1 className={styles.title}>Journal</h1>
        <p className={styles.description}>
          Every viewing has its own entry, so rewatches have a place too.
        </p>
      </header>

      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}

      {!isLoaded ? (
        <p className={styles.status} role="status">
          Loading your Journal…
        </p>
      ) : entries.length > 0 ? (
        <ul className={styles.list}>
          {entries.map(({ entry, film }) => (
            <li key={entry.id}>
              <article className={styles.card}>
                <div className={styles.entryHeading}>
                  <div>
                    <h2 className={styles.filmTitle}>
                      <Link href={`/films/${film.id}`}>{film.title}</Link>
                    </h2>
                    <p className={styles.entryDetails}>
                      Watched {entry.watchedOn}
                      {entry.isRewatch && (
                        <span className={styles.rewatchBadge}>Rewatch</span>
                      )}
                      <span aria-hidden="true"> · </span>
                      {entry.rating === null
                        ? "No rating"
                        : `${entry.rating} / 5`}
                    </p>
                    {entry.reviewText && (
                      <p className={styles.reviewText}>{entry.reviewText}</p>
                    )}
                  </div>
                  <div className={styles.actions}>
                    <button
                      className={styles.secondaryButton}
                      type="button"
                      disabled={!isLoaded}
                      aria-label={`Edit Journal entry for ${film.title} on ${entry.watchedOn}`}
                      onClick={() => startEditing(entry)}
                    >
                      Edit
                    </button>
                    <button
                      className={styles.secondaryButton}
                      type="button"
                      disabled={!isLoaded}
                      aria-label={`Delete Journal entry for ${film.title} on ${entry.watchedOn}`}
                      onClick={() => deleteEntry(entry.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {editingId === entry.id && (
                  <form
                    className={styles.editForm}
                    onSubmit={(event) => saveEdit(event, entry.id)}
                  >
                    <div className={styles.formField}>
                      <label htmlFor={`edit-date-${entry.id}`}>
                        Date watched
                      </label>
                      <input
                        id={`edit-date-${entry.id}`}
                        type="date"
                        required
                        value={editDate}
                        onChange={(event) => setEditDate(event.target.value)}
                      />
                    </div>
                    <div className={styles.formField}>
                      <label htmlFor={`edit-rating-${entry.id}`}>
                        Rating (optional)
                      </label>
                      <select
                        id={`edit-rating-${entry.id}`}
                        value={editRating}
                        onChange={(event) => setEditRating(event.target.value)}
                      >
                        <option value="">No rating</option>
                        {Array.from(
                          { length: 10 },
                          (_, index) => (index + 1) / 2,
                        ).map((value) => (
                          <option key={value} value={value}>
                            {value} / 5
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className={styles.formField}>
                      <label htmlFor={`edit-review-${entry.id}`}>
                        Review (optional)
                      </label>
                      <textarea
                        id={`edit-review-${entry.id}`}
                        value={editReview}
                        onChange={(event) => setEditReview(event.target.value)}
                        rows={3}
                      />
                    </div>
                    <div className={styles.editActions}>
                      <button
                        className={styles.saveButton}
                        type="submit"
                        disabled={!isLoaded}
                      >
                        Save changes
                      </button>
                      <button
                        className={styles.secondaryButton}
                        type="button"
                        onClick={() => setEditingId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <section className={styles.emptyState}>
          <h2>Your Journal is empty</h2>
          <p>Open a film and log a watch to start your Journal.</p>
          <Link className={styles.browseLink} href="/films">
            Browse films
          </Link>
        </section>
      )}
    </main>
  );
}
