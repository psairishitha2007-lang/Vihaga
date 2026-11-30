import type { Metadata } from "next";
import "./globals.css";
import { SessionRestorer } from "@/components/session-restorer";

export const metadata: Metadata = {
  title: {
    default: "VIHAGA — Fly Beyond Horizons",
    template: "%s | VIHAGA",
  },
  description:
    "Discover exceptional flights and thoughtfully crafted journeys with VIHAGA. Your next horizon is closer than you think.",
  applicationName: "VIHAGA",
  openGraph: {
    title: "VIHAGA — Fly Beyond Horizons",
    description: "Exceptional journeys, thoughtfully crafted.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><SessionRestorer />{children}</body>
    </html>
  );
}
