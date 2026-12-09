import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { films } from "@/data/films";
import { getCurrentAccountRating } from "@/lib/accounts";
import FilmDetail from "../film-detail";

type FilmPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return films.map((film) => ({ id: film.id }));
}

export async function generateMetadata({
  params,
}: FilmPageProps): Promise<Metadata> {
  const { id } = await params;
  const film = films.find((item) => item.id === id);

  return { title: film?.title ?? "Film not found" };
}

export default async function FilmPage({ params }: FilmPageProps) {
  const { id } = await params;
  return (
    <Suspense
      fallback={
        <main className="route-loading">
          <p role="status">Loading film…</p>
        </main>
      }
    >
      <FilmById id={id} />
    </Suspense>
  );
}

async function FilmById({ id }: { id: string }) {
  const film = films.find((item) => item.id === id);

  if (!film) {
    notFound();
  }

  const accountRating = await getCurrentAccountRating(film.stableId);
  return <FilmDetail film={film} accountRating={accountRating} />;
}
