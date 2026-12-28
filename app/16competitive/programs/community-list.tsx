import Image from "next/image";
import { localeTags, type Locale } from "../i18n";
import { getPartners } from "../partner-showcase";
import { openSlot } from "./open-slot";
import styles from "./programs.module.css";

type Copy = { example: string; ranked: string; open: string; modes: Record<string, string> };
const copy: Record<Locale, Copy> = {
  en: { example: "Example", ranked: "Ranked 5v5 matchmaking for Counter-Strike 1.6.", open: "Bring your community and list your servers.", modes: { pub: "Public", zombie: "Zombie", deathmatch: "Deathmatch", gungame: "GunGame", surf: "Surf", kz: "KZ / Climb", jailbreak: "Jailbreak", awp: "AWP", aim: "Aim" } },
  id: { example: "Contoh", ranked: "Matchmaking ranked 5v5 untuk Counter-Strike 1.6.", open: "Bawa komunitasmu dan tampilkan servermu.", modes: { pub: "Publik", zombie: "Zombi", deathmatch: "Deathmatch", gungame: "GunGame", surf: "Surf", kz: "KZ / Panjat", jailbreak: "Jailbreak", awp: "AWP", aim: "Aim" } },
  ru: { example: "Пример", ranked: "Рейтинговые матчи 5 на 5 в Counter-Strike 1.6.", open: "Приведите своё сообщество и добавьте серверы.", modes: { pub: "Паблик", zombie: "Зомби", deathmatch: "Дезматч", gungame: "GunGame", surf: "Сёрф", kz: "KZ / Прыжки", jailbreak: "Тюрьма", awp: "AWP", aim: "Аим" } },
  vi: { example: "Ví dụ", ranked: "Ghép trận xếp hạng 5v5 cho Counter-Strike 1.6.", open: "Đưa cộng đồng của bạn đến và thêm máy chủ.", modes: { pub: "Công cộng", zombie: "Zombie", deathmatch: "Deathmatch", gungame: "GunGame", surf: "Surf", kz: "KZ / Leo trèo", jailbreak: "Jailbreak", awp: "AWP", aim: "Aim" } },
  th: { example: "ตัวอย่าง", ranked: "จับคู่แข่งแรงก์ 5v5 สำหรับ Counter-Strike 1.6", open: "พาชุมชนของคุณมาและเพิ่มเซิร์ฟเวอร์ของคุณ", modes: { pub: "สาธารณะ", zombie: "ซอมบี้", deathmatch: "เดธแมตช์", gungame: "GunGame", surf: "Surf", kz: "KZ / ปีน", jailbreak: "Jailbreak", awp: "AWP", aim: "ฝึกยิง" } },
  tl: { example: "Halimbawa", ranked: "Ranked 5v5 matchmaking para sa Counter-Strike 1.6.", open: "Dalhin ang community mo at ilista ang servers mo.", modes: { pub: "Public", zombie: "Zombie", deathmatch: "Deathmatch", gungame: "GunGame", surf: "Surf", kz: "KZ / Akyat", jailbreak: "Jailbreak", awp: "AWP", aim: "Aim" } },
  hi: { example: "उदाहरण", ranked: "Counter-Strike 1.6 के लिए रैंक्ड 5v5 मैचमेकिंग।", open: "अपना समुदाय लाएँ और अपने सर्वर सूची में जोड़ें।", modes: { pub: "पब्लिक", zombie: "ज़ॉम्बी", deathmatch: "डेथमैच", gungame: "गनगेम", surf: "सर्फ", kz: "KZ / चढ़ाई", jailbreak: "जेलब्रेक", awp: "AWP", aim: "निशाना" } },
  ja: { example: "サンプル", ranked: "Counter-Strike 1.6の5対5ランクマッチ。", open: "コミュニティを迎えて、サーバーを掲載しましょう。", modes: { pub: "パブリック", zombie: "ゾンビ", deathmatch: "デスマッチ", gungame: "GunGame", surf: "Surf", kz: "KZ / クライム", jailbreak: "Jailbreak", awp: "AWP", aim: "エイム" } },
  pt: { example: "Exemplo", ranked: "Partidas ranqueadas 5v5 de Counter-Strike 1.6.", open: "Traga sua comunidade e liste seus servidores.", modes: { pub: "Público", zombie: "Zumbi", deathmatch: "Mata-mata", gungame: "GunGame", surf: "Surf", kz: "KZ / Escalada", jailbreak: "Jailbreak", awp: "AWP", aim: "Mira" } },
  es: { example: "Ejemplo", ranked: "Partidas clasificatorias 5v5 de Counter-Strike 1.6.", open: "Trae a tu comunidad y publica tus servidores.", modes: { pub: "Público", zombie: "Zombi", deathmatch: "Deathmatch", gungame: "GunGame", surf: "Surf", kz: "KZ / Escalada", jailbreak: "Jailbreak", awp: "AWP", aim: "Puntería" } },
};

// The public partner feed has no description, so these are the partners' own words.
const descriptions: Record<string, string> = {
  "aff3db89-84d2-4024-abc1-c2fe9ca119dc": "OCE Australian Server. PUG (pick up game), no sign up required.",
  "583704ab-6fc5-4b58-8fc2-d91cf1d7c051": "Worldwide Fun",
};

// Invented. They only fill the rows that real communities have not taken yet.
const examples = [
  { name: "Sample Strike Club", initials: "SSC", modes: ["pub", "awp"] },
  { name: "Demo Zombie Night", initials: "DZN", modes: ["zombie"] },
  { name: "Example KZ Climbers", initials: "KZ", modes: ["kz", "surf"] },
  { name: "Mockup Jailbreak", initials: "MJ", modes: ["jailbreak"] },
];
const COLUMNS = 3;

type Details = { modes: string[]; countries: string[] };
async function getDetails(id: string): Promise<Details> {
  try {
    const response = await fetch(`https://16competitive.papamo.dev/partners/branding/public/${id}`, { next: { revalidate: 60 }, signal: AbortSignal.timeout(3000) });
    const servers: unknown = response.ok ? (await response.json())?.branding?.servers : null;
    if (!Array.isArray(servers)) return { modes: [], countries: [] };
    const unique = (key: string, valid: (value: string) => boolean) =>
      [...new Set(servers.map((server) => server?.[key]))].filter((value): value is string => typeof value === "string" && valid(value)).slice(0, 4);
    return { modes: unique("category", (mode) => Object.hasOwn(copy.en.modes, mode)), countries: unique("countryCode", (code) => /^[A-Z]{2}$/.test(code)) };
  } catch {
    return { modes: [], countries: [] };
  }
}

export async function CommunityList({ locale, contactUrl }: { locale: Locale; contactUrl: string }) {
  const c = copy[locale];
  const countryNames = new Intl.DisplayNames([localeTags[locale]], { type: "region" });
  const partners = await Promise.all((await getPartners()).map(async (partner) => ({ ...partner, ...await getDetails(partner.id) })));
  const real = partners.length + 2; // 1.6 Competitive and the open slot
  const total = Math.max(COLUMNS * 2, Math.ceil(real / COLUMNS) * COLUMNS);
  const tags = (modes: string[], countries: string[] = []) => modes.length + countries.length > 0 && (
    <span className={styles.tags}>{countries.map((code) => <span key={code}>{countryNames.of(code)}</span>)}{modes.map((mode) => <span key={mode}>{c.modes[mode]}</span>)}</span>
  );

  return <ul className={styles.communities}>
    {partners.map((partner) => {
      const body = <><span className={styles.communityArt}><Image src={partner.logoUrl} alt="" width={160} height={160} unoptimized /></span><strong>{partner.name}</strong>{descriptions[partner.id] && <span lang="en">{descriptions[partner.id]}</span>}{tags(partner.modes, partner.countries)}</>;
      return <li key={partner.id}>{partner.linkUrl ? <a href={partner.linkUrl} target="_blank" rel="noopener noreferrer">{body}</a> : <div>{body}</div>}</li>;
    })}
    <li><a href="/16competitive"><span className={styles.communityArt}><Image src="/images/16competitive/icon.png" alt="" width={160} height={160} /></span><strong>1.6 Competitive</strong><span>{c.ranked}</span></a></li>
    <li className={styles.openSlot}><a href={contactUrl} target="_blank" rel="noopener noreferrer"><span className={styles.communityArt} aria-hidden="true">+</span><strong>{openSlot[locale]}</strong><span>{c.open}</span></a></li>
    {examples.slice(0, total - real).map((example) => <li key={example.name} className={styles.example}><div><span className={styles.communityArt} aria-hidden="true">{example.initials}</span><strong>{example.name}</strong><span>{c.example}</span>{tags(example.modes)}</div></li>)}
  </ul>;
}
