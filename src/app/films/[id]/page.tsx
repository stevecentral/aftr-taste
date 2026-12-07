import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { films } from "@/data/films";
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

export default function FilmPage({ params }: FilmPageProps) {
  return (
    <Suspense
      fallback={
        <main className="route-loading">
          <p role="status">Loading film…</p>
        </main>
      }
    >
      {params.then(({ id }) => (
        <FilmById id={id} />
      ))}
    </Suspense>
  );
}

function FilmById({ id }: { id: string }) {
  const film = films.find((item) => item.id === id);

  if (!film) {
    notFound();
  }

  return <FilmDetail film={film} />;
}
