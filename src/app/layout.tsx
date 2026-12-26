import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

const title = "FrostShield | Winter Oncology & Caregiver Companion";
const description = "Track temperatures and symptoms, plan winter care and prepare a printable clinic summary. Local-first and informational only.";
const image = "/icon-512.png";

export const metadata: Metadata = {
  metadataBase: new URL("https://frostshield-delta.vercel.app"),
  title,
  description,
  openGraph: {
    type: "website",
    siteName: "FrostShield",
    url: "/",
    title,
    description,
    images: [{ url: image, width: 512, height: 512, type: "image/png", alt: "FrostShield snowflake shield" }],
  },
  twitter: {
    card: "summary",
    title,
    description,
    images: [{ url: image, alt: "FrostShield snowflake shield" }],
  },
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon-192.png" },
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
