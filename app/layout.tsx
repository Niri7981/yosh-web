import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./engraving-layout.css";

export const metadata: Metadata = {
  title: "Yosh — Paid APIs for your agents, within your budget",
  description:
    "Let your agents buy API data within the limits you set. Install Yosh on your Mac, connect your agents and track their purchases in one place.",
};

export const viewport: Viewport = {
  themeColor: "#F5EDDD",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/instrument-serif-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
