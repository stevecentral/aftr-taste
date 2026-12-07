import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { LibraryProvider } from "./library-provider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "AftrTaste",
    template: "%s | AftrTaste",
  },
  description: "A social diary for films, albums, and TV.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <header className="site-header">
          <div className="site-header-inner">
            <Link className="site-wordmark" href="/">
              AftrTaste
            </Link>
            <nav className="site-nav" aria-label="Main navigation">
              <Link className="site-nav-link" href="/">
                Home
              </Link>
              <Link className="site-nav-link" href="/films">
                Films
              </Link>
              <Link className="site-nav-link" href="/watchlist">
                Watchlist
              </Link>
              <Link className="site-nav-link" href="/journal">
                Journal
              </Link>
            </nav>
          </div>
        </header>
        <LibraryProvider>{children}</LibraryProvider>
      </body>
    </html>
  );
}
