import type { Metadata } from "next";
import ListsContent from "./lists-content";

export const metadata: Metadata = {
  title: "Lists",
};

export default function ListsPage() {
  return <ListsContent />;
}
