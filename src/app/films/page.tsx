import type { Metadata } from "next";
import FilmBrowser from "./film-browser";

export const metadata: Metadata = {
  title: "Films",
};

export default function FilmsPage() {
  return <FilmBrowser />;
}
