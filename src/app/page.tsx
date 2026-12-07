import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <h1 className={styles.title}>Aftrtase</h1>
        <p className={styles.description}>
          A place to keep track of the films, albums, and TV that stay with you.
        </p>
        <Link className={styles.browseLink} href="/films">
          Browse films
        </Link>
      </section>
    </main>
  );
}
