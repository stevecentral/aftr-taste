import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getPublicProfile } from "@/lib/accounts";
import styles from "./profile.module.css";

type PublicProfilePageProps = {
  params: Promise<{ handle: string }>;
};

export async function generateMetadata({
  params,
}: PublicProfilePageProps): Promise<Metadata> {
  const { handle } = await params;
  return { title: `${handle}’s profile` };
}

export default function PublicProfilePage({ params }: PublicProfilePageProps) {
  return (
    <Suspense
      fallback={
        <main className={styles.page}>
          <p role="status">Loading profile…</p>
        </main>
      }
    >
      <PublicProfileContent params={params} />
    </Suspense>
  );
}

async function PublicProfileContent({ params }: PublicProfilePageProps) {
  const { handle } = await params;
  const profile = await getPublicProfile(handle);
  if (!profile.configured) {
    return (
      <main className={styles.page}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>AftrTaste profile</p>
          <h1 className={styles.title}>@{handle}</h1>
          <p className={styles.description}>
            Public profiles are unavailable until Supabase is configured. See
            the README.
          </p>
        </header>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>AftrTaste profile</p>
        <h1 className={styles.title}>@{profile.handle}</h1>
        <p className={styles.description}>Published film ratings</p>
      </header>
      {profile.ratings.length > 0 ? (
        <ul className={styles.ratings}>
          {profile.ratings.map(({ film, rating }) => (
            <li className={styles.rating} key={film.stableId}>
              <Link href={`/films/${film.id}`}>{film.title}</Link>
              <span>{rating / 2} / 5</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.emptyState}>No published ratings yet.</p>
      )}
    </main>
  );
}
