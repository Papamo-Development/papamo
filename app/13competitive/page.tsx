import type { Metadata } from "next";
import Link from "next/link";
import { cookies, headers } from "next/headers";
import { SITE_URL } from "../site-url";
import { LanguageSwitcher } from "../16competitive/language-switcher";
import { normalizeLocale, resolveLocale, translations, type Locale } from "../16competitive/i18n";
import { cs13Copy } from "./copy";
import { WonMenu } from "./won-menu";

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

async function pageLocale(params: SearchParams): Promise<Locale> {
  return (
    normalizeLocale(first(params.lang)) ??
    normalizeLocale((await cookies()).get("papamo_locale")?.value) ??
    resolveLocale((await headers()).get("accept-language"))
  );
}

/** Macs and phones cannot run CS 1.3, so they are offered the Windows download. Android also calls itself Linux. */
async function visitorPlatform(): Promise<"windows" | "linux" | "linuxArm" | "other"> {
  const agent = (await headers()).get("user-agent") ?? "";
  if (/windows nt/i.test(agent)) return "windows";
  if (!/linux/i.test(agent) || /android/i.test(agent)) return "other";
  return /aarch64|arm64/i.test(agent) ? "linuxArm" : "linux";
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const locale = await pageLocale(await searchParams);
  const copy = cs13Copy[locale];
  const og = new URLSearchParams({ lang: locale, eyebrow: copy.eyebrow, title: copy.seoTitle, subtitle: copy.description });
  const image = `/16competitive/og?${og}`;
  return {
    title: { absolute: copy.seoTitle },
    description: copy.description,
    alternates: { canonical: "/13competitive" },
    openGraph: {
      title: copy.seoTitle,
      description: copy.description,
      url: `${SITE_URL}/13competitive`,
      siteName: "1.3 Competitive by Papamo",
      type: "website",
      images: [{ url: image, width: 1200, height: 630, alt: copy.seoTitle }],
    },
    twitter: { card: "summary_large_image", title: copy.seoTitle, description: copy.description, images: [image] },
  };
}

export default async function Cs13CompetitivePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams;
  const locale = await pageLocale(params);
  const site = translations[locale];
  const copy = cs13Copy[locale];
  const rawPartner = first(params.partnerId) ?? first(params.parnerId);
  const partnerId = rawPartner && /^[a-f0-9-]{36}$/i.test(rawPartner) ? rawPartner : undefined;
  // The installer is named so the launcher starts its setup with Counter-Strike 1.3.
  const downloadUrl = (platform: "windows" | "linux", arch?: "x64" | "arm64") => {
    const query = new URLSearchParams({ game: "cs13" });
    if (partnerId) query.set("partnerId", partnerId);
    if (arch) query.set("arch", arch);
    return `/16competitive/download/${platform}?${query}`;
  };

  return (
    <WonMenu
      locale={locale}
      copy={copy}
      platform={await visitorPlatform()}
      downloads={{ windows: downloadUrl("windows"), linux: downloadUrl("linux", "x64"), linuxArm: downloadUrl("linux", "arm64") }}
      webPlay={`https://16competitive.papamo.dev/web${partnerId ? `?partnerId=${partnerId}` : ""}`}
      details={{
        windows: site.download.windowsDetail,
        linux: `${site.download.intelAmd} · AppImage`,
        linuxArm: `${site.download.armModern} · AppImage`,
      }}
      language={<LanguageSwitcher locale={locale} label={site.language.label} />}
      about={
        <>
          <p>{copy.intro}</p>
          <p>{copy.poweredBy[0]}<Link href={`/16competitive?lang=${locale}`}>1.6 Competitive</Link>{copy.poweredBy[1]}</p>
          <h3>{copy.stepsTitle}</h3>
          <ol>{copy.steps.map((step) => <li key={step}>{step}</li>)}</ol>
          <h3>{copy.featuresTitle}</h3>
          <dl>{copy.features.map(([title, detail]) => <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>)}</dl>
          <h3>Papamo Software</h3>
          <p>
            <Link href="/">papamo.dev</Link> · <Link href={`/16competitive?lang=${locale}`}>{copy.sixteen}</Link> ·{" "}
            <Link href="/privacy">{site.chrome.privacy}</Link> · <Link href="/terms">{site.chrome.terms}</Link>
          </p>
          <p>{site.chrome.valveNotice}</p>
        </>
      }
    />
  );
}
