"use client";

import Link from "next/link";
import { films, type Film } from "@/data/films";
import { useLibrary } from "@/app/library-provider";
import styles from "./page.module.css";

export default function WatchlistContent() {
  const { isLoaded, removeFromWatchlist, watchlistIds } = useLibrary();
  const watchlist: Film[] = watchlistIds
    .map((filmId) => films.find((film) => film.id === filmId))
    .filter((film): film is Film => film !== undefined);

  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <h1 className={styles.title}>Watchlist</h1>
        <p className={styles.description}>
          Films you want to come back to.
        </p>
      </header>

      {!isLoaded ? (
        <p className={styles.status} role="status">
          Loading your Watchlist…
        </p>
      ) : watchlist.length > 0 ? (
        <ul className={styles.list}>
          {watchlist.map((film) => (
            <li key={film.id}>
              <article className={styles.card}>
                <div>
                  <h2 className={styles.filmTitle}>
                    <Link href={`/films/${film.id}`}>{film.title}</Link>
                  </h2>
                  <p className={styles.filmDetails}>
                    {film.releaseYear} · {film.director}
                  </p>
                </div>
                <button
                  className={styles.removeButton}
                  type="button"
                  disabled={!isLoaded}
                  aria-label={`Remove ${film.title} from Watchlist`}
                  onClick={() => removeFromWatchlist(film.id)}
                >
                  Remove
                </button>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <section className={styles.emptyState}>
          <h2>Your Watchlist is empty</h2>
          <p>Save a film here when you find something you want to watch.</p>
          <Link className={styles.browseLink} href="/films">
            Browse films
          </Link>
        </section>
      )}
    </main>
  );
}
