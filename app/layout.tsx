import type { Metadata } from "next";
import { Geist_Mono, Inter_Tight, Instrument_Serif } from "next/font/google";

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

// Display serif
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
});

// Metadata
export const metadata: Metadata = {
  title: { default: "Continuum", template: "%s — Continuum" },
  description:
    "Continuum is a photography and art direction studio in Lagos. A demo site for a Next.js + GSAP page transition engine.",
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
      )}
    >
      <body>{children}</body>
    </html>
  );
}
