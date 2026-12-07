"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import type { Film } from "@/data/films";
import { useLibrary } from "@/app/library-provider";
import styles from "./page.module.css";

export default function FilmDetail({ film }: { film: Film }) {
  const {
    addToWatchlist,
    isLoaded,
    logWatch,
    removeFromWatchlist,
    watchlistIds,
    journalEntries,
  } = useLibrary();
  const [watchedOn, setWatchedOn] = useState("");
  const [rating, setRating] = useState("");
  const [notice, setNotice] = useState("");
  const isWatchlisted = watchlistIds.includes(film.id);
  const filmEntries = journalEntries
    .filter((entry) => entry.filmId === film.id)
    .sort((first, second) => second.createdAt.localeCompare(first.createdAt));

  function handleLogWatch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!watchedOn) {
      return;
    }

    logWatch(film.id, watchedOn, rating === "" ? null : Number(rating));
    setNotice("Watch added to your journal.");
    setRating("");
  }

  return (
    <main className={`${styles.page} ${styles.detailPage}`}>
      <Link className={styles.backLink} href="/films">
        Back to films
      </Link>

      <header className={styles.detailIntro}>
        <h1 className={styles.title}>{film.title}</h1>
        <dl className={styles.filmFacts}>
          <div>
            <dt>Release year</dt>
            <dd>{film.releaseYear}</dd>
          </div>
          <div>
            <dt>Director</dt>
            <dd>{film.director}</dd>
          </div>
        </dl>
      </header>

      <div className={styles.detailActions}>
        <button
          className={styles.actionButton}
          type="button"
          disabled={!isLoaded}
          aria-pressed={isWatchlisted}
          onClick={() => {
            if (isWatchlisted) {
              removeFromWatchlist(film.id);
            } else {
              addToWatchlist(film.id);
            }
          }}
        >
          {isWatchlisted ? "Remove from watchlist" : "Add to watchlist"}
        </button>
        {isWatchlisted && (
          <span className={styles.savedMessage}>Saved to your watchlist</span>
        )}
      </div>

      <section className={styles.detailSection} aria-labelledby="log-watch-title">
        <h2 className={styles.sectionTitle} id="log-watch-title">
          Log a watch
        </h2>
        <p className={styles.sectionDescription}>
          Add every viewing, including rewatches, as a separate journal entry.
        </p>
        <form className={styles.logForm} onSubmit={handleLogWatch}>
          <div className={styles.formField}>
            <label htmlFor="watched-on">Date watched</label>
            <input
              id="watched-on"
              type="date"
              required
              value={watchedOn}
              onChange={(event) => setWatchedOn(event.target.value)}
            />
          </div>
          <div className={styles.formField}>
            <label htmlFor="watch-rating">Rating (optional)</label>
            <select
              id="watch-rating"
              value={rating}
              onChange={(event) => setRating(event.target.value)}
            >
              <option value="">No rating</option>
              {Array.from({ length: 10 }, (_, index) => (index + 1) / 2).map(
                (value) => (
                  <option key={value} value={value}>
                    {value} / 5
                  </option>
                ),
              )}
            </select>
          </div>
          <button
            className={styles.actionButton}
            type="submit"
            disabled={!isLoaded || !watchedOn}
          >
            Log watch
          </button>
        </form>
        {notice && (
          <p className={styles.formNotice} role="status">
            {notice}
          </p>
        )}
      </section>

      <section className={styles.detailSection} aria-labelledby="watch-history-title">
        <h2 className={styles.sectionTitle} id="watch-history-title">
          Your watch history
        </h2>
        {filmEntries.length > 0 ? (
          <ul className={styles.historyList}>
            {filmEntries.map((entry) => (
              <li className={styles.historyItem} key={entry.id}>
                <span>{entry.watchedOn}</span>
                <span>
                  {entry.rating === null ? "No rating" : `${entry.rating} / 5`}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.sectionDescription}>No watches logged yet.</p>
        )}
      </section>
    </main>
  );
}
