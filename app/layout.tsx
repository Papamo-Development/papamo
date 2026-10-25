import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./neo.css";
import { Analytics } from "@vercel/analytics/next";
import { SITE_URL } from "./site-url";

const rajdhani = localFont({
  src: [
    { path: "../public/fonts/rajdhani/Rajdhani-Regular.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/rajdhani/Rajdhani-Medium.woff2", weight: "500", style: "normal" },
    { path: "../public/fonts/rajdhani/Rajdhani-SemiBold.woff2", weight: "600", style: "normal" },
    { path: "../public/fonts/rajdhani/Rajdhani-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-rajdhani",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Papamo Games", template: "%s — Papamo Games" },
  description:
    "Software, games, and random shit people might like. Made in the Philippines.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Papamo Games",
    description: "We make things we want to exist. Maybe you’ll want them too.",
    url: SITE_URL,
    images: ["/images/papamo-hero.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={rajdhani.variable}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
