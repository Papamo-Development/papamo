import type { Metadata } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "./globals.css";
import "./neo.css";
import { Analytics } from "@vercel/analytics/next";
import { SITE_URL } from "./site-url";

const GTM_ID = "GTM-WC2KBFLV";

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
  title: { default: "Papamo Software | Indie Games & Software from the Philippines", template: "%s — Papamo Software" },
  description:
    "Papamo Software makes 1.6 Competitive, ranked Counter-Strike 1.6, and pAutofill, which fills sign-in codes from your texts, email and authenticator.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Papamo Software | Indie Games & Software from the Philippines",
    description: "Explore 1.6 Competitive and pAutofill from Papamo Software in the Philippines.",
    url: SITE_URL,
    images: ["/images/papamo-hero.webp"],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={rajdhani.variable}>
      <body>
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            title="Google Tag Manager"
            className="gtm-noscript-frame"
          />
        </noscript>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
