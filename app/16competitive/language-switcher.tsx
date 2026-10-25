"use client";

import { ChevronDown, Languages } from "lucide-react";
import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { localeLabels, supportedLocales, type Locale } from "./i18n";

export function LanguageSwitcher({
  locale,
  label,
}: {
  locale: Locale;
  label: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.cookie = `papamo_locale=${locale}; Path=/; Max-Age=31536000; SameSite=Lax`;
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

          const params = new URLSearchParams(searchParams.toString());
          params.set("lang", nextLocale);
          router.replace(`${pathname}?${params.toString()}`, { scroll: false });
        }}
      >
        {supportedLocales.map((option) => (
          <option key={option} value={option}>
            {localeLabels[option]}
          </option>
        ))}
      </select>
      <ChevronDown className="product-language__chevron" size={16} strokeWidth={2.4} aria-hidden="true" />
    </label>
  );
}
