import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { cookies, headers } from "next/headers";
import { ArrowLeft, ArrowUpRight, ChevronDown } from "lucide-react";
import { SiteFooter, SiteHeader } from "../site-chrome";
import { SITE_URL } from "../site-url";
import { LiveMatchesSection } from "../16competitive/live-matches-section";
import { CommunitySection } from "../16competitive/community-section";
import { LanguageSwitcher } from "../16competitive/language-switcher";
import { normalizeLocale, resolveLocale, translations, type Locale } from "../16competitive/i18n";
import { cs13Copy } from "./copy";
import styles from "./cs13.module.css";

type SearchParams = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

async function pageLocale(params: SearchParams): Promise<Locale> {
  return (
    normalizeLocale(first(params.lang)) ??
    normalizeLocale((await cookies()).get("papamo_locale")?.value) ??
    resolveLocale((await headers()).get("accept-language"))
  );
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

const Arrow = () => <ArrowUpRight aria-hidden="true" size={16} strokeWidth={2.4} />;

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
    <main className={`product-page neo-product ${styles.page}`} lang={locale}>
      <section className="product-hero">
        <Image src="/images/16competitive/dust.jpg" alt="" fill priority sizes="100vw" className="product-hero__bg" />
        <div className="product-hero__overlay" />
        <SiteHeader
          githubUrl={null}
          copy={site.chrome}
          action={<LanguageSwitcher locale={locale} label={site.language.label} />}
        />
        <div className={`shell product-hero__content ${styles.hero}`}>
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <h1>1.3 <span>Competitive.</span></h1>
          <p className={styles.poweredBy}>
            {copy.poweredBy[0]}<Link href={`/16competitive?lang=${locale}`}>1.6 Competitive</Link>{copy.poweredBy[1]}
          </p>
          <p>{copy.intro}</p>
          <div className="product-actions">
            <a className="button button--gold" href={downloadUrl("windows")}>{copy.downloadWindows} <Arrow /></a>
            <Link className={styles.secondary} href="#download">{copy.otherDownloads} <Arrow /></Link>
          </div>
          <p className="requirement">{copy.requirement}</p>
        </div>
      </section>

      <section className={styles.steps} aria-labelledby="cs13-steps-title">
        <div className="shell">
          <h2 id="cs13-steps-title">{copy.stepsTitle}</h2>
          <ol>{copy.steps.map((step) => <li key={step}>{step}</li>)}</ol>
          <p className={styles.note}>{copy.haveLauncher}</p>
        </div>
      </section>

      <section className={styles.features} aria-labelledby="cs13-features-title">
        <div className="shell">
          <h2 id="cs13-features-title">{copy.featuresTitle}</h2>
          <ul>
            {copy.features.map(([title, detail]) => (
              <li key={title}><h3>{title}</h3><p>{detail}</p></li>
            ))}
          </ul>
        </div>
      </section>

      <LiveMatchesSection game="cs13" locale={locale} />
      <CommunitySection copy={site.community} />

      <section className="download-panel" id="download"><div className="shell download-panel__grid">
        <div><h2>{site.download.headlineTop}<br />{site.download.headlineBottom}</h2></div>
        <div className="download-options">
          <a href={downloadUrl("windows")}><span><b>{site.download.windows}</b><small>{site.download.windowsDetail}</small></span><Arrow /></a>
          <details className={styles.linux}>
            <summary><span><b>{site.download.linux}</b><small>{site.download.linuxDetail}</small></span><ChevronDown aria-hidden="true" size={18} /></summary>
            <div className={styles.linuxOptions}>
              <a href={downloadUrl("linux", "x64")}><b>x64</b><small>{site.download.intelAmd}</small></a>
              <a href={downloadUrl("linux", "arm64")}><b>ARM64</b><small>{site.download.armModern}</small></a>
            </div>
          </details>
        </div>
        <p className="download-note">{copy.platformNote} <Link href={`/16competitive?lang=${locale}`}>{copy.sixteen}</Link></p>
      </div></section>

      <div className="back-strip"><div className="shell"><Link href="/"><ArrowLeft aria-hidden="true" size={16} strokeWidth={2.2} />{site.back.more}</Link><span>{site.back.softwareBy}</span></div></div>
      <SiteFooter showValveNotice copy={site.chrome} />
    </main>
  );
}
