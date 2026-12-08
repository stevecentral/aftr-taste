import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { LibraryProvider } from "./library-provider";
import SiteNavigation from "./site-navigation";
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
  description: "A personal Journal for films.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <LibraryProvider>
          <header className="site-header">
            <div className="site-header-inner">
              <Link className="site-wordmark" href="/">
                AftrTaste
              </Link>
              <SiteNavigation />
            </div>
          </header>
          {children}
        </LibraryProvider>
      </body>
    </html>
  );
}
