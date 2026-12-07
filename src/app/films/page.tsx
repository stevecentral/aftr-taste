import { films } from "@/data/films";
import styles from "./page.module.css";

export default function FilmsPage() {
  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <h1 className={styles.title}>Films</h1>
        <p className={styles.description}>A small catalog to get us started.</p>
      </header>

      <ul className={styles.filmList}>
        {films.map((film) => (
          <li className={styles.filmCard} key={film.id}>
            <h2 className={styles.filmTitle}>{film.title}</h2>
            <p className={styles.filmDetails}>
              {film.releaseYear} <span aria-hidden="true">·</span>{" "}
              Directed by {film.director}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
