import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Anish Gupta | The Forward Pass",
  description:
    "Explore Anish Gupta’s AI, machine learning and backend engineering skills through project examples and engineering decisions.",
  openGraph: {
    title: "The Forward Pass — Anish Gupta",
    description:
      "AI and backend engineering skills, project examples and technical decisions.",
    type: "website",
  },
};
export const viewport: Viewport = { themeColor: "#090b12" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
