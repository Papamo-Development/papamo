import { source } from "@/lib/docs-source";
import type { MetadataRoute } from "next";
import { SITE_URL } from "./site-url";
import { supportedLocales } from "./16competitive/i18n";

export default function sitemap(): MetadataRoute.Sitemap {
  const programUrl = (locale: string) => new URL(`/16competitive/programs${locale === "en" ? "" : `?lang=${locale}`}`, SITE_URL).href;
  const languages = Object.fromEntries(supportedLocales.map(locale => [locale, programUrl(locale)]));
  return ["/", "/16competitive", "/13competitive", "/vault", "/autofill", "/privacy", "/terms"].map((path) => ({
    url: new URL(path, SITE_URL).href,
  })).concat(source.getPages().map(page => ({ url: new URL(page.url, SITE_URL).href }))).concat(supportedLocales.map(locale => ({ url: programUrl(locale), alternates: { languages } })));
}
