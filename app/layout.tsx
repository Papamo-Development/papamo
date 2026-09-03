import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://papamo.software"),
  title: { default: "Papamo Software", template: "%s — Papamo Software" },
  description: "Software, games, and random shit people might like. Made in the Philippines.",
  openGraph: { title: "Papamo Software", description: "We make things we want to exist. Maybe you’ll want them too.", images: ["/images/papamo-hero.png"] },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en"><body>{children}</body></html>;
}
