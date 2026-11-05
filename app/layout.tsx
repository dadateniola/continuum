import type { Metadata } from "next";
import {
  Geist_Mono,
  Inter_Tight,
  Hanken_Grotesk,
  Instrument_Serif,
  Cormorant_Garamond,
} from "next/font/google";

// CSS
import "./globals.css";

// Imports
import { cn } from "@/utils/cn";

// Fonts: each exposes a CSS variable, mapped to a Tailwind font in globals.css
const interTight = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-inter-tight",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

// Atelier accents
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
});

// Reserve
const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400"],
  style: ["normal", "italic"],
  variable: "--font-cormorant-garamond",
});

const hankenGrotesk = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-hanken-grotesk",
});

// Metadata
export const metadata: Metadata = {
  title: { default: "Continuum", template: "%s — Continuum" },
  description: "A study in page transitions: three small sites on one dark floor.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "antialiased",
        interTight.variable,
        geistMono.variable,
        instrumentSerif.variable,
        cormorantGaramond.variable,
        hankenGrotesk.variable,
      )}
    >
      <body>{children}</body>
    </html>
  );
}
