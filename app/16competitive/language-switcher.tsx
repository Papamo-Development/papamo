"use client";

import { Languages } from "lucide-react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { localeLabels, supportedLocales, type Locale } from "./i18n";

export function LanguageSwitcher({
  locale,
  label,
}: {
  locale: Locale;
  label: string;
}) {
  const router = useRouter();

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <label className="product-language">
      <Languages size={14} strokeWidth={1.8} aria-hidden="true" />
      <span className="product-language__label">{label}</span>
      <select
        aria-label={label}
        value={locale}
        onChange={(event) => {
          const nextLocale = event.target.value as Locale;
          if (!supportedLocales.includes(nextLocale)) return;

          document.cookie = `papamo_locale=${nextLocale}; Path=/; Max-Age=31536000; SameSite=Lax`;
          router.refresh();
        }}
      >
        {supportedLocales.map((option) => (
          <option key={option} value={option}>
            {localeLabels[option]}
          </option>
        ))}
      </select>
    </label>
  );
}
