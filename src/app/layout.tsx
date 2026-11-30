import type { Metadata, Viewport } from "next";
import { Special_Elite } from "next/font/google";
import "./globals.css";

const type = Special_Elite({ weight: "400", subsets: ["latin"], variable: "--font-type" });

export const metadata: Metadata = {
  title: "Typewriter Notes",
  description: "One sheet of paper, one note at a time.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={type.variable}>
      <body>{children}</body>
    </html>
  );
}
