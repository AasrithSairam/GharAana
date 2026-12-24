import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GharAana · Family Letters, Stories & Voice Check-Ins",
  description:
    "A voice-first Indian family ledger for daily check-ins, oral histories, and doorway arrival rituals.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Anek+Devanagari:wght@400;500;600;700&family=Anek+Latin:wght@400;500;600;700&family=Anek+Tamil:wght@400;500;600;700&family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;1,9..144,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full bg-[var(--paper)] text-[var(--ink)] font-sans selection:bg-[var(--brass-wash)]">
        <div className="paper-grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
