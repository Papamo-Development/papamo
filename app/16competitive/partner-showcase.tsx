import Image from "next/image";
import Link from "next/link";
import type { Locale } from "./i18n";
import styles from "./partner-showcase.module.css";

type Partner = { id: string; name: string; logoUrl: string; linkUrl: string | null };

// Verified against the SG partner records on 2026-10-25. The API replaces this snapshot when available.
const verifiedPartners: Partner[] = [
  { id: "aff3db89-84d2-4024-abc1-c2fe9ca119dc", name: "CSAU - AUSTRALIAN CS 1.6 PUGs", logoUrl: "https://16competitive.papamo.dev/partners/branding/aff3db89-84d2-4024-abc1-c2fe9ca119dc/logo", linkUrl: "https://csau.perthcs.org/" },
  { id: "583704ab-6fc5-4b58-8fc2-d91cf1d7c051", name: "OlagueR.GeyminG", logoUrl: "https://16competitive.papamo.dev/partners/branding/583704ab-6fc5-4b58-8fc2-d91cf1d7c051/logo", linkUrl: null },
];

const labels: Record<Locale, { title: string; action: string }> = {
  en: { title: "Partners", action: "Explore the partner program" },
  id: { title: "Mitra", action: "Lihat program mitra" },
  ru: { title: "Партнёры", action: "О партнёрской программе" },
  vi: { title: "Đối tác", action: "Khám phá chương trình đối tác" },
  th: { title: "พันธมิตร", action: "ดูโครงการพันธมิตร" },
  tl: { title: "Mga partner", action: "Tingnan ang partner program" },
  hi: { title: "साझेदार", action: "साझेदारी कार्यक्रम देखें" },
  ja: { title: "パートナー", action: "パートナープログラムを見る" },
  pt: { title: "Parceiros", action: "Conheça o programa de parcerias" },
  es: { title: "Socios", action: "Conoce el programa de socios" },
};

function safeLink(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.toString() : null;
  } catch { return null; }
}

export async function getPartners(): Promise<Partner[]> {
  try {
    const response = await fetch("https://16competitive.papamo.dev/partners/showcase", { next: { revalidate: 60 } });
    if (!response.ok) return verifiedPartners;
    const data: unknown = await response.json();
    if (!data || typeof data !== "object" || !("communities" in data) || !Array.isArray(data.communities)) return verifiedPartners;
    const partners = data.communities.filter((item): item is Partner =>
      Boolean(item && typeof item.id === "string" && /^[a-f0-9-]{36}$/i.test(item.id) &&
      typeof item.name === "string" && item.name.length > 0 && item.name.length <= 64 &&
      typeof item.logoUrl === "string" && item.logoUrl.startsWith("https://16competitive.papamo.dev/partners/branding/"))
    ).slice(0, 24);
    return partners.map((partner) => ({ ...partner, linkUrl: safeLink(partner.linkUrl) }));
  } catch {
    return verifiedPartners;
  }
}

export async function PartnerShowcase({ locale, showAction = true }: { locale: Locale; showAction?: boolean }) {
  const partners = await getPartners();
  if (!partners.length) return null;
  const copy = labels[locale];
  return (
    <div className={styles.showcase} aria-label={copy.title}>
      <div className={styles.heading}>
        <h2>{copy.title}</h2>
        {showAction ? <Link href={`/16competitive/programs?lang=${locale}#partners`}>{copy.action} <span aria-hidden="true">↗</span></Link> : null}
      </div>
      <ul className={styles.grid}>
        {partners.map((partner) => {
          const content = <><Image src={partner.logoUrl} alt="" width={56} height={56} unoptimized /><span>{partner.name}</span></>;
          return <li key={partner.id} className={styles.partner}>
            {partner.linkUrl ? <a href={partner.linkUrl} target="_blank" rel="noopener noreferrer" aria-label={partner.name}>{content}</a> : <div>{content}</div>}
          </li>;
        })}
      </ul>
    </div>
  );
}
