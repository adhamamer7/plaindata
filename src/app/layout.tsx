import type { Metadata } from "next";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-sans/600.css";
import "@fontsource/ibm-plex-serif/600.css";
import "./globals.css";
import Link from "next/link";
import { SiteNav } from "@/components/site-nav";

export const metadata: Metadata = {
  title: { default: "PlainData", template: "%s | PlainData" },
  description: "Upload a CSV and ask questions about it in plain English.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <header className="border-b border-line">
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-x-4 px-4 py-3">
            <Link href="/" className="py-2 font-serif text-xl font-semibold">
              PlainData
            </Link>
            <SiteNav />
          </div>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 outline-none">
          {children}
        </main>
        <footer className="border-t border-line">
          <div className="mx-auto max-w-3xl px-4 py-4 text-sm text-muted">
            <Link href="/health" className="underline underline-offset-4">
              Service status
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
