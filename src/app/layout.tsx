import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Anish Gupta | The Forward Pass",
  description:
    "Explore the engineering journey of Anish Gupta through an interactive neural network of AI, machine learning and backend projects.",
  openGraph: {
    title: "The Forward Pass — Anish Gupta",
    description:
      "A continuously learning model. An interactive engineering portfolio.",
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
