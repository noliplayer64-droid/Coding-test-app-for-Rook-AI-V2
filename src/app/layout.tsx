import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Corvid AI",
  description: "Corvid AI — chat with Rook. Memory, stories, images, and full personalization.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
