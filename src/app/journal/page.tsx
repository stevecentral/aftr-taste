import type { Metadata } from "next";
import JournalContent from "./journal-content";

export const metadata: Metadata = {
  title: "Journal",
};

export default function JournalPage() {
  return <JournalContent />;
}
