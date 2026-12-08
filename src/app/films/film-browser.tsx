"use client";

import { useState } from "react";
import Link from "next/link";
import { films } from "@/data/films";
import { useLibrary } from "@/app/library-provider";
import styles from "./page.module.css";

type SortOrder = "title-asc" | "title-desc" | "year-newest" | "year-oldest";

function isSortOrder(value: string): value is SortOrder {
  return (
    value === "title-asc" ||
    value === "title-desc" ||
    value === "year-newest" ||
    value === "year-oldest"
  );
}

export default function FilmBrowser() {
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("title-asc");
  const { filmRatings, watchedIds, watchlistIds } = useLibrary();
  const normalizedSearch = search.trim().toLowerCase();

  const visibleFilms = films
    .filter((film) => film.title.toLowerCase().includes(normalizedSearch))
    .sort((first, second) => {
      switch (sortOrder) {
        case "title-desc":
          return second.title.localeCompare(first.title);
        case "year-newest":
          return second.releaseYear - first.releaseYear;
        case "year-oldest":
          return first.releaseYear - second.releaseYear;
        default:
          return first.title.localeCompare(second.title);
      }
    });

  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <h1 className={styles.title}>Films</h1>
        <p className={styles.description}>
          Find a film, or open one to add it to your Watchlist or Journal.
        </p>
      </header>

      <div className={styles.filters}>
        <div className={styles.fieldGroup}>
          <label className={styles.fieldLabel} htmlFor="film-search">
            Search titles
          </label>
          <input
            className={styles.textField}
            id="film-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search films"
          />
        </div>
        <div className={styles.fieldGroup}>
          <label className={styles.fieldLabel} htmlFor="film-sort">
            Sort by
          </label>
          <select
            className={styles.selectField}
            id="film-sort"
            value={sortOrder}
            onChange={(event) => {
              const nextSortOrder = event.currentTarget.value;
              if (isSortOrder(nextSortOrder)) {
                setSortOrder(nextSortOrder);
              }
            }}
          >
            <option value="title-asc">Title (A–Z)</option>
            <option value="title-desc">Title (Z–A)</option>
            <option value="year-newest">Year (newest)</option>
            <option value="year-oldest">Year (oldest)</option>
          </select>
        </div>
      </div>

      {visibleFilms.length > 0 ? (
        <ul className={styles.filmList}>
          {visibleFilms.map((film) => (
            <li key={film.id}>
              <Link className={styles.filmCard} href={`/films/${film.id}`}>
                <span className={styles.filmCardTop}>
                  <span className={styles.filmTitle}>{film.title}</span>
                  {watchlistIds.includes(film.id) && (
                    <span className={styles.savedBadge}>On Watchlist</span>
                  )}
                  {watchedIds.includes(film.id) && (
                    <span className={styles.savedBadge}>Watched</span>
                  )}
                  {filmRatings[film.id] !== undefined && (
                    <span className={styles.savedBadge}>
                      {filmRatings[film.id]} / 5
                    </span>
                  )}
                </span>
                <span className={styles.filmDetails}>
                  {film.releaseYear} <span aria-hidden="true">·</span>{" "}
                  Directed by {film.director}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.emptyState}>
          <h2>No films found</h2>
          <p>Try a different title, or clear your search.</p>
          <button
            className={styles.resetButton}
            type="button"
            onClick={() => setSearch("")}
          >
            Clear search
          </button>
        </div>
      )}
    </main>
  );
}
