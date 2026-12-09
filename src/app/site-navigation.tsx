"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { films } from "@/data/films";
import LogWatchForm from "./log-watch-form";
import styles from "./site-navigation.module.css";

export default function SiteNavigation() {
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedFilmId, setSelectedFilmId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const selectedFilm = films.find((film) => film.id === selectedFilmId);
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const matchingFilms = films.filter((film) =>
    `${film.title} ${film.director} ${film.releaseYear}`
      .toLocaleLowerCase()
      .includes(normalizedSearch),
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog === null) {
      return;
    }

    if (isLogOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isLogOpen && dialog.open) {
      dialog.close();
    }
  }, [isLogOpen]);

  function closeLog() {
    setIsLogOpen(false);
    setSelectedFilmId(null);
    setSearch("");
  }

  return (
    <>
      <nav className={styles.nav} aria-label="Main navigation">
        <Link className={styles.navLink} href="/">
          Home
        </Link>
        <Link className={styles.navLink} href="/films">
          Films
        </Link>
        <Link className={styles.navLink} href="/lists">
          Lists
        </Link>
        <Link className={styles.navLink} href="/watchlist">
          Watchlist
        </Link>
        <Link className={styles.navLink} href="/journal">
          Journal
        </Link>
        <Link className={styles.navLink} href="/account">
          Account
        </Link>
        <button
          className={styles.logButton}
          type="button"
          onClick={() => setIsLogOpen(true)}
        >
          + Log
        </button>
      </nav>

      <dialog
        className={styles.dialog}
        ref={dialogRef}
        aria-labelledby="quick-log-title"
        onClose={closeLog}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeLog();
          }
        }}
      >
        <div className={styles.dialogHeader}>
          <h2 id="quick-log-title">Log a watch</h2>
          <button
            className={styles.closeButton}
            type="button"
            aria-label="Close log dialog"
            onClick={closeLog}
          >
            Close
          </button>
        </div>
        {selectedFilm ? (
          <section aria-labelledby="selected-film-title">
            <div className={styles.selectedFilmHeading}>
              <div>
                <h3 id="selected-film-title">{selectedFilm.title}</h3>
                <p>
                  {selectedFilm.releaseYear} · {selectedFilm.director}
                </p>
              </div>
              <button
                className={styles.backButton}
                type="button"
                onClick={() => setSelectedFilmId(null)}
              >
                Choose another film
              </button>
            </div>
            <LogWatchForm
              filmId={selectedFilm.id}
              idPrefix="quick"
              onSaved={closeLog}
            />
          </section>
        ) : (
          <>
            <label className={styles.searchLabel} htmlFor="quick-log-search">
              Search the catalog
            </label>
            <input
              autoFocus
              className={styles.searchField}
              id="quick-log-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Film title, director, or year"
            />
            {matchingFilms.length > 0 ? (
              <ul className={styles.filmResults}>
                {matchingFilms.map((film) => (
                  <li key={film.id}>
                    <button
                      className={styles.filmResult}
                      type="button"
                      onClick={() => setSelectedFilmId(film.id)}
                    >
                      <span>{film.title}</span>
                      <span>
                        {film.releaseYear} · {film.director}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.emptySearch}>No films match that search.</p>
            )}
          </>
        )}
      </dialog>
    </>
  );
}
