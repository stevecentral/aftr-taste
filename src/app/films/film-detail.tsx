"use client";

import { useState } from "react";
import Link from "next/link";
import type { Film } from "@/data/films";
import LogWatchForm from "@/app/log-watch-form";
import { useLibrary } from "@/app/library-provider";
import styles from "./page.module.css";

export default function FilmDetail({ film }: { film: Film }) {
  const {
    addToWatchlist,
    addFilmToList,
    filmRatings,
    isLoaded,
    likedFilmIds,
    lists,
    markWatched,
    removeFilmFromList,
    removeFromWatchlist,
    setFilmRating,
    toggleFilmLike,
    watchedIds,
    watchlistIds,
    journalEntries,
  } = useLibrary();
  const [ratingChoice, setRatingChoice] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const isWatchlisted = watchlistIds.includes(film.id);
  const isWatched = watchedIds.includes(film.id);
  const isLiked = likedFilmIds.includes(film.id);
  const currentRating = filmRatings[film.id] ?? null;
  const selectedRating =
    ratingChoice ?? (currentRating === null ? "" : String(currentRating));
  const filmEntries = journalEntries
    .filter((entry) => entry.filmId === film.id)
    .sort(
      (first, second) =>
        second.watchedOn.localeCompare(first.watchedOn) ||
        second.createdAt.localeCompare(first.createdAt),
    );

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
          disabled={!isLoaded || isWatched}
          aria-pressed={isWatched}
          onClick={() => {
            markWatched(film.id);
            setNotice("Marked as watched.");
          }}
        >
          {isWatched ? "Watched" : "Mark watched"}
        </button>
        <button
          className={styles.secondaryAction}
          type="button"
          disabled={!isLoaded}
          aria-pressed={isLiked}
          onClick={() => {
            toggleFilmLike(film.id);
            setNotice(isLiked ? "Like removed." : "Film liked.");
          }}
        >
          {isLiked ? "♥ Liked" : "♡ Like"}
        </button>
        <button
          className={styles.secondaryAction}
          type="button"
          disabled={!isLoaded}
          aria-pressed={isWatchlisted}
          onClick={() => {
            if (isWatchlisted) {
              removeFromWatchlist(film.id);
              setNotice("Removed from your Watchlist.");
            } else {
              addToWatchlist(film.id);
              setNotice("Added to your Watchlist.");
            }
          }}
        >
          {isWatchlisted ? "Remove from Watchlist" : "Add to Watchlist"}
        </button>
        {isWatchlisted && (
          <span className={styles.savedMessage}>Saved to your Watchlist</span>
        )}
      </div>

      <section className={styles.detailSection} aria-labelledby="rate-film-title">
        <h2 className={styles.sectionTitle} id="rate-film-title">
          Rate film
        </h2>
        <p className={styles.sectionDescription}>
          Your current rating is separate from your Journal entries.
          {currentRating !== null && ` Current rating: ${currentRating} / 5.`}
        </p>
        <div className={styles.ratingActions}>
          <label className={styles.ratingField} htmlFor="current-film-rating">
            Rating
            <select
              id="current-film-rating"
              value={selectedRating}
              disabled={!isLoaded}
              onChange={(event) => setRatingChoice(event.target.value)}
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
          </label>
          <button
            className={styles.actionButton}
            type="button"
            disabled={
              !isLoaded ||
              selectedRating === "" ||
              Number(selectedRating) === currentRating
            }
            onClick={() => {
              const nextRating = Number(ratingChoice);
              setFilmRating(film.id, nextRating);
              setRatingChoice(null);
              setNotice(
                `Current rating set to ${nextRating} / 5. No Journal entry was added.`,
              );
            }}
          >
            Save rating
          </button>
          <button
            className={styles.secondaryAction}
            type="button"
            disabled={!isLoaded || currentRating === null}
            onClick={() => {
              setFilmRating(film.id, null);
              setRatingChoice(null);
              setNotice("Current rating cleared.");
            }}
          >
            Clear rating
          </button>
        </div>
      </section>

      <section className={styles.detailSection} aria-labelledby="add-to-list-title">
        <h2 className={styles.sectionTitle} id="add-to-list-title">
          Add to list
        </h2>
        {lists.length > 0 ? (
          <ul className={styles.listMemberships}>
            {lists.map((list) => {
              const isInList = list.filmIds.includes(film.id);
              return (
                <li key={list.id}>
                  <button
                    className={styles.secondaryAction}
                    type="button"
                    disabled={!isLoaded}
                    aria-pressed={isInList}
                    onClick={() => {
                      if (isInList) {
                        removeFilmFromList(list.id, film.id);
                        setNotice(`Removed from “${list.name}”.`);
                      } else {
                        addFilmToList(list.id, film.id);
                        setNotice(`Added to “${list.name}”.`);
                      }
                    }}
                  >
                    {isInList
                      ? `Remove from ${list.name}`
                      : `Add to ${list.name}`}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className={styles.sectionDescription}>
            You do not have a list yet.{" "}
            <Link className={styles.inlineLink} href="/lists">
              Create one
            </Link>
            .
          </p>
        )}
      </section>

      {notice && (
        <p className={styles.formNotice} role="status">
          {notice}
        </p>
      )}

      <section className={styles.detailSection} aria-labelledby="log-watch-title">
        <h2 className={styles.sectionTitle} id="log-watch-title">
          Log watch
        </h2>
        <p className={styles.sectionDescription}>
          Add every viewing, including rewatches, as a separate Journal entry.
        </p>
        <LogWatchForm filmId={film.id} idPrefix="detail" />
      </section>

      <section className={styles.detailSection} aria-labelledby="watch-history-title">
        <h2 className={styles.sectionTitle} id="watch-history-title">
          Your Journal entries
        </h2>
        {filmEntries.length > 0 ? (
          <ul className={styles.historyList}>
            {filmEntries.map((entry) => (
              <li className={styles.historyItem} key={entry.id}>
                <div>
                  <p>
                    {entry.watchedOn}
                    {entry.isRewatch && (
                      <span className={styles.rewatchBadge}>Rewatch</span>
                    )}
                  </p>
                  <p>
                    {entry.rating === null
                      ? "No rating"
                      : `${entry.rating} / 5`}
                  </p>
                  {entry.reviewText && (
                    <p className={styles.reviewText}>{entry.reviewText}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className={styles.sectionDescription}>
            No Journal entries yet.
          </p>
        )}
      </section>
    </main>
  );
}
