import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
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
  title: "TrialScope",
  description: "Search and track obesity clinical trials from ClinicalTrials.gov",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="border-b">
          <nav className="mx-auto flex max-w-5xl gap-6 px-6 py-4 text-sm">
            <Link href="/" className="font-semibold">
              TrialScope
            </Link>
            <Link href="/trials">Search</Link>
            <Link href="/changes">Changes</Link>
            <Link href="/watchlist">Watchlist</Link>
            <Link href="/drugs">Drugs</Link>
            <Link href="/sponsors">Sponsors</Link>
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}