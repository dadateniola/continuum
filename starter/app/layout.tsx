import type { Metadata } from "next";

// CSS
import "./globals.css";

export const metadata: Metadata = {
  title: { template: "%s · Site", default: "Site" },
};

const RootLayout = ({ children }: { children: React.ReactNode }) => (
  <html lang="en">
    <body>{children}</body>
  </html>
);

export default RootLayout;
