import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Humanity — Prove You're Human",
  description:
    "A privacy-preserving zero-knowledge proof-of-personhood trust layer. Prove you're a unique human to any app without revealing who you are. Live in your browser.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
