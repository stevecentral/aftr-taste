"use client";

import Link from "next/link";
import { films, type Film } from "@/data/films";
import type { JournalEntry } from "@/data/library";
import { useLibrary } from "@/app/library-provider";
import styles from "./page.module.css";

type RecentWatch = {
  entry: JournalEntry;
  film: Film;
};

export default function HomeContent() {
  const { isLoaded, journalEntries } = useLibrary();
  const featuredFilms = films.slice(0, 3);
  const recentWatches: RecentWatch[] = journalEntries
    .slice()
    .sort((first, second) => second.createdAt.localeCompare(first.createdAt))
    .map((entry) => ({
      entry,
      film: films.find((film) => film.id === entry.filmId),
    }))
    .filter((watch): watch is RecentWatch => watch.film !== undefined)
    .slice(0, 3);

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>A personal film Journal</p>
        <h1 className={styles.title}>AftrTaste</h1>
        <p className={styles.description}>
          Keep the films that stay with you.
        </p>
        <Link className={styles.primaryLink} href="/films">
          Browse all films
        </Link>
        <div className={styles.quickLinks}>
          <Link className={styles.textLink} href="/watchlist">
            Your Watchlist
          </Link>
          <Link className={styles.textLink} href="/lists">
            Your Lists
          </Link>
          <Link className={styles.textLink} href="/journal">
            Your Journal
          </Link>
        </div>
      </section>

      {isLoaded && (
        <section className={styles.section} aria-labelledby="recent-title">
          <div className={styles.sectionHeading}>
            <div>
              <p className={styles.eyebrow}>Your Journal</p>
              <h2 className={styles.sectionTitle} id="recent-title">
                Recent watches
              </h2>
            </div>
            <Link className={styles.textLink} href="/journal">
              View Journal
            </Link>
          </div>
          {recentWatches.length > 0 ? (
            <ul className={styles.recentList}>
              {recentWatches.map(({ entry, film }) => (
                <li key={entry.id}>
                  <Link
                    className={styles.recentCard}
                    href={`/films/${film.id}`}
                  >
                    <span className={styles.recentTitle}>
                      {film.title}
                      {entry.isRewatch && (
                        <span className={styles.rewatchBadge}>Rewatch</span>
                      )}
                    </span>
                    <span className={styles.recentMeta}>
                      Watched {entry.watchedOn}
                      {entry.rating !== null && ` · ${entry.rating} / 5`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.emptyRecent}>
              No Journal entries yet. Log a watch to start your Journal.
            </p>
          )}
        </section>
      )}

      <section className={styles.section} aria-labelledby="featured-title">
        <div className={styles.sectionHeading}>
          <div>
            <p className={styles.eyebrow}>Start exploring</p>
            <h2 className={styles.sectionTitle} id="featured-title">
              Featured films
            </h2>
          </div>
          <Link className={styles.textLink} href="/films">
            See the catalog
          </Link>
        </div>
        <ul className={styles.featuredGrid}>
          {featuredFilms.map((film) => (
            <li key={film.id}>
              <Link
                className={styles.featuredCard}
                href={`/films/${film.id}`}
              >
                <span className={styles.featuredTitle}>{film.title}</span>
                <span className={styles.featuredMeta}>
                  {film.releaseYear} · {film.director}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
