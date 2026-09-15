import type { Metadata } from "next";
import "./globals.css";
import "./site-intro.css";
import { SiteIntro } from "./site-intro";
import { Analytics } from "@vercel/analytics/next";

export const metadata: Metadata = {
  metadataBase: new URL("https://papamo.dev"),
  title: { default: "Papamo Software", template: "%s — Papamo Software" },
  description:
    "Software, games, and random shit people might like. Made in the Philippines.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Papamo Software",
    description: "We make things we want to exist. Maybe you’ll want them too.",
    url: "https://papamo.dev",
    images: ["/images/papamo-hero.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <SiteIntro />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
