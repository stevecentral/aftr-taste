import type { Metadata } from "next";
import WatchlistContent from "./watchlist-content";

export const metadata: Metadata = {
  title: "Watchlist",
};

export default function WatchlistPage() {
  return <WatchlistContent />;
}
