import type { Metadata } from "next";
import { Archivo } from "next/font/google";

// CSS
import "./globals.css";

// Imports
import { cn } from "@/utils/cn";

// Fonts
const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
});

// Metadata
export const metadata: Metadata = {
  title: { default: "Continuum", template: "%s — Continuum" },
  description: "A work in progress",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cn("antialiased", archivo.variable)}>
      <body>{children}</body>
    </html>
  );
}
