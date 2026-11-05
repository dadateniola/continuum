import type { Metadata } from "next";
import { Geist } from "next/font/google";

// CSS
import "./globals.css";

// Imports
import { cn } from "@/utils/cn";

// Fonts
const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

// Metadata
export const metadata: Metadata = {
  title: { default: "Continuum", template: "%s — Continuum" },
  description: "A page transition starter for Next.js and GSAP.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("antialiased", geistSans.variable)}>
      <body>{children}</body>
    </html>
  );
}
