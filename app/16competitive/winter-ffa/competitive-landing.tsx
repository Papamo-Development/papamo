import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CountryFlag } from "../country-flag";
import { ArrowLeft, ArrowUpRight, ChevronDown, Gift } from "lucide-react";
import { SiteFooter, SiteHeader } from "../../site-chrome";
import { SITE_URL } from "../../site-url";
import { cookies, headers } from "next/headers";
import { LinuxDownloadLink } from "../download-button";
import "../browser-play-modal.css";
import { BrowserPlayLink } from "../browser-play-link";
import { playCopy } from "../play-copy";
import { LadderTabs } from "../ladder-tabs";
import { LanguageSwitcher } from "../language-switcher";
import styles from "./winter.module.css";
import { WinterReel, winterIntro } from "./winter-reel";
import { CommunitySection } from "../community-section";
import {
  interpolate,
  localeTags,
  normalizeLocale,
  resolveLocale,
  translations,
  type CompetitiveCopy,
  type Locale,
} from "../i18n";

type CompetitiveSearchParams = Record<
  string,
  string | string[] | undefined
>;

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function cleanOgOverride(
  value: string | string[] | undefined,
  maxLength: number,
): string | null {
  const trimmed = firstParam(value)?.trim();
  return trimmed ? trimmed.slice(0, maxLength) : null;
}

async function resolvePageLocale(
  params: CompetitiveSearchParams,
): Promise<Locale> {
  const explicitLocale = normalizeLocale(firstParam(params.lang));
  if (explicitLocale) return explicitLocale;

  const savedLocale = normalizeLocale(
    (await cookies()).get("papamo_locale")?.value,
  );
  if (savedLocale) return savedLocale;

  return resolveLocale((await headers()).get("accept-language"));
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<CompetitiveSearchParams>;
}): Promise<Metadata> {
  const params = await searchParams;
  const locale = await resolvePageLocale(params);
  const copy = translations[locale];
  const seoTitles: Record<Locale, string> = {
    en: "1.6 Competitive — Counter-Strike Ranked 5v5 & Matchmaking",
    id: "1.6 Competitive — Counter-Strike 5v5 Berperingkat & Matchmaking",
    ru: "1.6 Competitive — Рейтинговые матчи Counter-Strike 5v5 и подбор игроков",
    vi: "1.6 Competitive — Counter-Strike 5v5 xếp hạng & ghép trận",
    th: "1.6 Competitive — Counter-Strike 5v5 จัดอันดับและจับคู่ผู้เล่น",
    tl: "1.6 Competitive — Counter-Strike Ranked 5v5 at Matchmaking",
    hi: "1.6 Competitive — Counter-Strike रैंक्ड 5v5 और मैचमेकिंग",
    ja: "1.6 Competitive — Counter-Strike ランク5v5・マッチメイキング",
    pt: "1.6 Competitive — Counter-Strike 5v5 ranqueado e matchmaking",
  };
  const title = cleanOgOverride(params.title, 110) ?? seoTitles[locale];
  const description =
    cleanOgOverride(params.subtitle, 260) ??
    copy.hero.description;

  const ogParams = new URLSearchParams({ lang: locale });
  const eyebrow =
    cleanOgOverride(params.eyebrow, 80) ??
    (locale === "pt" ? copy.hero.eyebrow : "Counter-Strike 1.6 by Papamo");
  ogParams.set("eyebrow", eyebrow);
  ogParams.set("title", title);
  ogParams.set("subtitle", description);

  const imageUrl = `/16competitive/og?${ogParams.toString()}`;
  const pageUrl = `${SITE_URL}/16competitive`;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/16competitive" },
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: "1.6 Competitive by Papamo",
      type: "website",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

const Arrow = () => <ArrowUpRight aria-hidden="true" size={16} strokeWidth={2.4} />;

type LeaderboardEntry = {
  rank: number;
  playerId: string;
  username: string;
  flagCountryCode: string | null;
  mmr: number;
};

type Leaderboard = {
  generatedAt: string;
  refreshAt: string;
  entries: LeaderboardEntry[];
};

type FeaturedLadderEntry = LeaderboardEntry & {
  gamesPlayed: number;
  lastPlayedAt: string | null;
};

type PublicRankedLadder = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  rewardText: string | null;
  startsAt: string;
  endsAt: string;
  minimumGames: number;
  publicFrom: string;
  publicUntil: string;
};

type FeaturedRankedLadder = {
  generatedAt: string;
  refreshAt: string;
  ladder: PublicRankedLadder | null;
  entries: FeaturedLadderEntry[];
};

async function getLeaderboard(): Promise<Leaderboard | null> {
  try {
    const response = await fetch("https://16competitive.papamo.dev/leaderboard/top-mmr", {
      next: { revalidate: 1800 },
    });

    if (!response.ok) throw new Error(`Leaderboard request failed: ${response.status}`);

    const leaderboard: Leaderboard = await response.json();
    if (!Array.isArray(leaderboard.entries)) throw new Error("Invalid leaderboard response");

    return leaderboard;
  } catch {
    return null;
  }
}

async function getFeaturedLadder(): Promise<FeaturedRankedLadder | null> {
  try {
    const response = await fetch("https://16competitive.papamo.dev/leaderboard/featured-ladder", {
      next: { revalidate: 60 },
    });

    if (!response.ok) throw new Error(`Featured ladder request failed: ${response.status}`);

    const ladder: FeaturedRankedLadder = await response.json();
    if (!Array.isArray(ladder.entries)) throw new Error("Invalid featured ladder response");
    if (!ladder.ladder) return ladder;

    const now = Date.now();
    const publicFrom = new Date(ladder.ladder.publicFrom).getTime();
    const publicUntil = new Date(ladder.ladder.publicUntil).getTime();
    if (!Number.isFinite(publicFrom) || !Number.isFinite(publicUntil)) return null;
    if (now < publicFrom || now >= publicUntil) return null;

    return ladder;
  } catch {
    return null;
  }
}

function formatLeaderboardTimestamp(value: string, locale: Locale, copy: CompetitiveCopy): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return copy.leaderboard.unknownTime;

  return new Intl.DateTimeFormat(localeTags[locale], {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  }).format(date);
}

function podiumClass(rank: number): string {
  if (rank === 1) return " leaderboard-table__row--gold";
  if (rank === 2) return " leaderboard-table__row--silver";
  if (rank === 3) return " leaderboard-table__row--bronze";
  return "";
}

async function LeaderboardTable({
  copy,
  locale,
}: {
  copy: CompetitiveCopy;
  locale: Locale;
}) {
  const leaderboard = await getLeaderboard();

  if (!leaderboard) {
    return <p className="leaderboard-error">{copy.leaderboard.unavailable}</p>;
  }

  return (
    <div className="leaderboard-data">
      <div className="leaderboard-table" role="table" aria-label={copy.leaderboard.ariaLabel}>
        <div className="leaderboard-table__head" role="row">
          <span role="columnheader">{copy.leaderboard.rank}</span>
          <span role="columnheader">{copy.leaderboard.player}</span>
          <span role="columnheader">{copy.leaderboard.mmr}</span>
        </div>
        {leaderboard.entries.map((entry) => (
          <div className={`leaderboard-table__row${podiumClass(entry.rank)}`} role="row" key={`${entry.rank}-${entry.username}`}>
            <strong role="cell">#{entry.rank}</strong>
            <Link
              role="cell"
              href={`/16competitive/player/${entry.playerId}`}
              className="leaderboard-player"
              aria-label={interpolate(copy.leaderboard.viewProfile, { username: entry.username })}
            >
              {entry.flagCountryCode ? (
                <CountryFlag
                  code={entry.flagCountryCode}
                  alt={interpolate(copy.leaderboard.flagAlt, { country: entry.flagCountryCode })}
                />
              ) : null}
              <span>{entry.username}</span>
            </Link>
            <b role="cell">{entry.mmr.toLocaleString(localeTags[locale])}</b>
          </div>
        ))}
      </div>
      <p className="leaderboard-refresh">
        {copy.leaderboard.updated}{" "}
        <time dateTime={leaderboard.generatedAt}>
          {formatLeaderboardTimestamp(leaderboard.generatedAt, locale, copy)}
        </time>
        <span aria-hidden="true"> · </span>
        {copy.leaderboard.nextRefresh}{" "}
        <time dateTime={leaderboard.refreshAt}>
          {formatLeaderboardTimestamp(leaderboard.refreshAt, locale, copy)}
        </time>
      </p>
    </div>
  );
}

function FeaturedLadderSection({
  featured,
  copy,
  locale,
}: {
  featured: FeaturedRankedLadder;
  copy: CompetitiveCopy;
  locale: Locale;
}) {
  if (!featured.ladder) return null;
  const entries = featured.entries.slice(0, 10);
  const [requirementsBeforeDiscord, requirementsAfterDiscord] =
    copy.leaderboard.prizeRequirements.split("{discord}");

  return (
    <div className="ranked-challenge__panel">
      <div className="ranked-challenge__grid">
        <div className="ranked-challenge__copy">

          <h3 id="ranked-challenge-title">{featured.ladder.title}</h3>
          {featured.ladder.rewardText ? <strong>{featured.ladder.rewardText.replace(/(\d+)\$\s*USD/g, (_, amount: string) => `$${amount} USD`)}</strong> : null}
          <p>{featured.ladder.description ?? copy.leaderboard.description}</p>
          <p className="ranked-challenge__requirements">
            {requirementsBeforeDiscord}
            <a href="https://discord.gg/uZwKyf2EHp" target="_blank" rel="noreferrer">
              {copy.leaderboard.discordServer}
            </a>
            {requirementsAfterDiscord}
          </p>
          <div className="ranked-challenge__meta">
            <span>{interpolate(playCopy[locale].minimum, {
              count: featured.ladder.minimumGames.toLocaleString(localeTags[locale]),
            })}</span>
            <span>
              {copy.leaderboard.ends}{" "}
              <time dateTime={featured.ladder.endsAt}>
                {formatLeaderboardTimestamp(featured.ladder.endsAt, locale, copy)}
              </time>
            </span>
          </div>
        </div>
        <div className="ranked-challenge__table">
          <p className="standings-label">{playCopy[locale].challenge}</p>
              <div className="ranked-challenge__head">
            <span>{copy.leaderboard.rank}</span>
            <span>{copy.leaderboard.player}</span>
            <span>{copy.leaderboard.games}</span>
            <span>{copy.leaderboard.mmr}</span>
          </div>
          {entries.length ? entries.map((entry) => (
            <div className={`ranked-challenge__row${podiumClass(entry.rank)}`} key={entry.playerId}>
              <strong>#{entry.rank}</strong>
              <Link
                href={`/16competitive/player/${entry.playerId}`}
                className="leaderboard-player"
                aria-label={interpolate(copy.leaderboard.viewProfile, { username: entry.username })}
              >
                {entry.flagCountryCode ? (
                  <CountryFlag
                    code={entry.flagCountryCode}
                      alt={interpolate(copy.leaderboard.flagAlt, { country: entry.flagCountryCode })}
                  />
                ) : null}
                <span>{entry.username}</span>
              </Link>
              <span>{entry.gamesPlayed.toLocaleString(localeTags[locale])}</span>
              <b>{entry.mmr.toLocaleString(localeTags[locale])}</b>
            </div>
          )) : (
            <p className="ranked-challenge__empty">{copy.leaderboard.noEligiblePlayers}</p>
          )}
          <p className="leaderboard-refresh">
            {copy.leaderboard.updated}{" "}
            <time dateTime={featured.generatedAt}>
              {formatLeaderboardTimestamp(featured.generatedAt, locale, copy)}
            </time>
            <span aria-hidden="true"> · </span>
            {copy.leaderboard.visibleUntil}{" "}
            <time dateTime={featured.ladder.publicUntil}>
              {formatLeaderboardTimestamp(featured.ladder.publicUntil, locale, copy)}
            </time>
          </p>
        </div>
      </div>
    </div>
  );
}

function LeaderboardFallback({ copy }: { copy: CompetitiveCopy }) {
  return <p className="leaderboard-loading">{copy.leaderboard.loading}</p>;
}

export default async function CompetitivePage({
  searchParams,
}: {
  searchParams: Promise<CompetitiveSearchParams>;
}) {
  const params = await searchParams;
  const rawPartner = firstParam(params.partnerId) ?? firstParam(params.parnerId);
  const partnerId = rawPartner && /^[a-f0-9-]{36}$/i.test(rawPartner) ? rawPartner : undefined;
  const downloadUrl = (platform: "windows" | "linux" | "mac", arch?: string) => {
    const query = new URLSearchParams();
    if (partnerId && platform !== "mac") query.set("partnerId", partnerId);
    if (arch) query.set("arch", arch);
    return `/16competitive/download/${platform}${query.size ? `?${query}` : ""}`;
  };
  const requestHeaders = await headers();
  const locale = await resolvePageLocale(params);
  const copy = translations[locale];

  const userAgent = requestHeaders.get("user-agent") ?? "";
  const isMobile = /android|iphone|ipad|mobile/i.test(userAgent);
  const isLinux = /linux/i.test(userAgent) && !isMobile;
  const play = playCopy[locale];
  const isMac = /macintosh|mac os x/i.test(userAgent) && !isMobile;
  const primaryLabel = isMac ? copy.hero.downloadMac : isLinux ? copy.hero.downloadLinux : copy.hero.downloadWindows;
  const primaryHref = isLinux ? "#linux-downloads" : downloadUrl(isMac ? "mac" : "windows");
  const featuredLadder = await getFeaturedLadder();

  return (
    <main className={`product-page neo-product ${styles.season}`} lang={locale}>
      <style>{`
        .product-actions__other-downloads { display:inline-flex; align-items:center; gap:7px; align-self:center; padding:8px 4px; color:rgba(255,255,255,.66); font-family:var(--font-sans); font-size:13px; font-weight:800; letter-spacing:.07em; text-transform:uppercase; transition:color .2s,transform .2s; }
        .product-actions__other-downloads:hover { color:#fff; transform:translateY(-2px); }
        .product-actions__other-downloads:focus-visible { outline:1px solid rgba(255,255,255,.65); outline-offset:4px; }

        .product-language { position:relative; display:inline-flex; height:30px; align-items:center; gap:6px; padding:0 8px; border:1px solid rgba(255,255,255,.28); background:rgba(0,0,0,.24); color:#fff; font-family:var(--font-sans); backdrop-filter:blur(10px); }
        .product-language svg { width:14px; height:14px; flex:none; }
        .product-language__label { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
        .product-language select { max-width:122px; border:0; outline:0; background:transparent; color:inherit; font:inherit; font-size:12px; font-weight:800; letter-spacing:.03em; cursor:pointer; }
        .product-language option { color:#111; background:#fff; }

        .ranked-challenge { position:relative; overflow:hidden; padding:96px 0; background:linear-gradient(135deg,#061b34 0%,#090b0f 54%,#071018 100%); color:#f5f7fa; border-top:1px solid rgba(34,184,244,.28); border-bottom:1px solid rgba(34,184,244,.18); }
        .ranked-challenge:before { content:""; position:absolute; inset:-30% -10%; pointer-events:none; background:radial-gradient(circle at 18% 45%,rgba(34,184,244,.17),transparent 30%),radial-gradient(circle at 82% 30%,rgba(34,184,244,.1),transparent 26%); }
        .ranked-challenge__grid { position:relative; display:grid; grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr); gap:64px; align-items:start; }
        .ranked-challenge__copy h3 { margin:10px 0 14px; font-size:clamp(32px,4vw,56px); font-weight:950; line-height:.9; letter-spacing:-.04em; text-transform:uppercase; }
        .ranked-challenge__copy>strong { display:inline-block; margin:0 0 18px; padding:8px 11px; border:1px solid rgba(34,184,244,.55); background:rgba(34,184,244,.1); color:#55c3f4; font-family:var(--font-sans); font-size:13px; letter-spacing:.08em; text-transform:uppercase; }
        .ranked-challenge__copy>p { max-width:560px; color:#aeb6c0; font-size:17px; line-height:1.6; }
        .ranked-challenge__copy>.ranked-challenge__requirements { margin-top:16px; font-size:14px; }
        .ranked-challenge__requirements a { color:#55c3f4; text-decoration:underline; text-underline-offset:3px; }
        .ranked-challenge__meta { display:flex; flex-wrap:wrap; gap:8px; margin-top:24px; }
        .ranked-challenge__meta span { padding:8px 10px; border:1px solid #303843; background:rgba(10,14,18,.8); color:#c8d0d9; font-family:var(--font-sans); font-size:13px; letter-spacing:0; }
        .ranked-challenge__table { overflow:hidden; border:1px solid rgba(255,255,255,.12); background:rgba(8,11,15,.88); box-shadow:0 24px 70px rgba(0,0,0,.36); }
        .ranked-challenge__head,.ranked-challenge__row { display:grid; grid-template-columns:64px minmax(0,1fr) 78px 90px; gap:14px; align-items:center; padding:13px 16px; }
        .ranked-challenge__head { border-bottom:1px solid rgba(255,255,255,.1); color:#aeb6c0; font-family:var(--font-sans); font-size:10px; font-weight:900; letter-spacing:.1em; text-transform:uppercase; }
        .ranked-challenge__row { min-height:56px; border-bottom:1px solid rgba(255,255,255,.06); color:#e8edf2; font-size:14px; }
        .ranked-challenge__row:last-of-type { border-bottom:0; }
        .ranked-challenge__row>strong { color:#55c3f4; font-family:var(--font-sans); }
        .ranked-challenge__row>span,.ranked-challenge__row>b { text-align:right; font-family:var(--font-sans); }
        .ranked-challenge__empty { margin:0; padding:34px 18px; color:#89939f; text-align:center; }
        .ranked-challenge .leaderboard-refresh { padding:0 16px 14px; }
        @media(max-width:900px) { .ranked-challenge { padding:68px 0; } .ranked-challenge__grid { grid-template-columns:1fr; gap:30px; } }
        @media(max-width:560px) { .ranked-challenge__head,.ranked-challenge__row { grid-template-columns:42px minmax(0,1fr) 58px 68px; gap:8px; padding-inline:10px; font-size:12px; } .ranked-challenge__head { font-size:12px; } .ranked-challenge__copy h3 { font-size:clamp(32px,11vw,44px); } }

                .leaderboard-data { min-width:0; }
        .leaderboard-player { display:flex; min-width:0; align-items:center; gap:9px; color:inherit; text-decoration:none; }
        .leaderboard-player:hover span:last-child { text-decoration:underline; text-underline-offset:3px; }
        .leaderboard-player__flag { width:20px; height:15px; flex:none; border-radius:2px; object-fit:cover; }
        .leaderboard-refresh { margin:14px 0 0; color:#7f8995; font-family:var(--font-sans); font-size:13px; line-height:1.6; letter-spacing:0; }
        .leaderboard-table__row--gold { background:linear-gradient(90deg,rgba(34,184,244,.28) 0%,rgba(34,184,244,.28) 25%,transparent 78%); }
        .leaderboard-table__row--silver { background:linear-gradient(90deg,rgba(205,214,224,.1),transparent 72%); }
        .leaderboard-table__row--bronze { background:linear-gradient(90deg,rgba(205,127,50,.11),transparent 72%); }
        .leaderboard-table__row--gold>* { color:#55c3f4; }
        .leaderboard-table__row--silver>* { color:#d4dbe3; }
        .leaderboard-table__row--bronze>* { color:#d89452; }

        .server-regions { position:relative; overflow:hidden; padding:64px 0; background:#080b10; color:#eee; }
        .server-regions__header { position:relative; display:flex; align-items:end; justify-content:space-between; gap:48px; margin-bottom:32px; }
        .server-regions__header h2 { margin:0; font-size:clamp(58px,8vw,124px); font-weight:950; line-height:.79; letter-spacing:-.04em; text-transform:uppercase; }
        .server-regions__header>p { max-width:400px; margin:0 0 8px; color:#9299a3; font-size:17px; line-height:1.55; }
        .server-regions__grid { position:relative; display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:14px; }
        .server-region { position:relative; min-height:160px; overflow:hidden; padding:28px; border:1px solid #29313a; background:rgba(12,16,22,.88); transition:transform .25s,border-color .25s,box-shadow .25s; }
        .server-region:after { content:""; position:absolute; right:6px; bottom:10px; width:72%; height:85%; background:var(--region-color); opacity:.2; mask-image:var(--region-map); mask-size:contain; mask-repeat:no-repeat; mask-position:right center; pointer-events:none; }
        .server-region:hover { z-index:1; transform:translateY(-7px); border-color:var(--region-color); box-shadow:0 22px 55px color-mix(in srgb,var(--region-color) 16%,transparent); }
        .server-region--na { --region-color:#22b8f4; --region-map:url('/images/regions/north-america.svg'); }
        .server-region--eue { --region-color:#22b8f4; --region-map:url('/images/regions/europe.svg'); }
        .server-region--sea { --region-color:#8249ff; --region-map:url('/images/regions/asia.svg'); }
        .server-region--sa { --region-color:#67d9ad; --region-map:url('/images/regions/south-america.svg'); }
        .server-region__status { position:relative; z-index:1; display:flex; align-items:center; gap:9px; color:#aeb6c0; font-family:var(--font-sans); font-size:12px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; }
        .server-region__status i { width:8px; height:8px; border-radius:50%; background:#78ff71; box-shadow:0 0 14px #78ff71;  }
        .server-region strong { position:relative; z-index:1; display:block; margin-top:24px; color:var(--region-color); font-size:clamp(40px,4vw,64px); line-height:.7; letter-spacing:-.09em; }
        .server-region h3 { position:relative; z-index:1; margin:22px 0 0; font-family:var(--font-sans); font-size:14px; letter-spacing:.1em; text-transform:uppercase; }
        @keyframes region-pulse { 50% { opacity:.45; transform:scale(.72); } }

        .linux-downloads { margin:0; border-top:1px solid rgba(0,0,0,.5); }
        .linux-downloads__heading { display:flex; min-height:100px; align-items:center; justify-content:space-between; gap:24px; padding:20px 0; list-style:none; }
        .linux-downloads__options { display:grid; grid-template-columns:repeat(2,1fr); gap:8px; padding-bottom:24px; }
        .linux-downloads__options a { display:flex; min-height:106px; flex-direction:column; justify-content:space-between; padding:16px; border:1px solid rgba(0,0,0,.6); font-family:var(--font-sans); transition:transform .2s,background .2s; }
        .linux-downloads__options a:hover { transform:translateY(-4px); background:#e1f5ff; }
        .linux-downloads__options b { font-size:14px; letter-spacing:.03em; }
        .linux-downloads__options small { font-size:13px; font-weight:700; letter-spacing:.05em; text-transform:uppercase; }

        .skin-creators { padding:135px 0; overflow:hidden; background:#11151b; color:#eee; }
        .skin-creators__grid { display:grid; grid-template-columns:.8fr 1.2fr; gap:80px; align-items:center; }
        .skin-creators__visual { min-height:430px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:28px; border:1px solid #29313a; background:radial-gradient(circle at center,rgba(34,184,244,.18),transparent 58%),#0a0d11; }
        .skin-creators__logo { width:min(64%,320px); height:auto; filter:brightness(0) invert(1); }
        .skin-creators__visual span { color:#7f8995; font-family:var(--font-sans); font-size:12px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; }
        .skin-creators .eyebrow { color:var(--blue); }
        .skin-creators h2 { margin:0; font-size:clamp(54px,7vw,108px); font-weight:950; line-height:.82; letter-spacing:-.04em; text-transform:uppercase; }
        .skin-creators__copy>p:last-of-type { max-width:680px; margin:40px 0 34px; color:#a9b0b9; font-size:20px; line-height:1.55; }
        .skin-creators__email { display:flex; width:min(100%,560px); min-height:72px; align-items:center; justify-content:space-between; gap:20px; padding:0 22px; border-top:1px solid #46505b; border-bottom:1px solid #46505b; color:#fff; font-family:var(--font-sans); font-size:12px; font-weight:800; letter-spacing:.06em; transition:background .2s; }
        .skin-creators__email:hover { background:rgba(34,184,244,.08); }
        .skin-creators__email span:first-child { min-width:0; overflow-wrap:anywhere; }
        .skin-creators__email span:last-child { flex:none; }

        @media (max-width:900px) {
          .welcome-gift-callout { position:relative; right:auto; bottom:auto; z-index:auto; width:auto; max-width:420px; margin:18px 0 4px; transform-origin:left center; animation:welcome-gift-glow 2.8s ease-in-out infinite; }
          .welcome-gift-callout:hover,.welcome-gift-callout:focus-visible { transform:translateY(-3px) scale(1.01); }
          .server-regions { padding:56px 0; }
          .server-regions__header { align-items:start; flex-direction:column; }
          .server-regions__grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
          .server-region { min-height:150px; }
          .server-region strong { margin-top:20px; }
          .skin-creators { padding:90px 0; }
          .skin-creators__grid { grid-template-columns:1fr; gap:48px; }
          .skin-creators__visual { min-height:340px; }
        }
        @media (max-width:560px) {
          .server-regions__grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
          .server-region { padding:18px 12px; }
          .server-region h3 { font-size:12px; letter-spacing:0; line-height:1.4; }
          .server-region__status { font-size:11px; letter-spacing:0; }

          .product-language { height:28px; padding-inline:7px; }
          .product-language select { max-width:108px; font-size:12px; }
          .linux-downloads__options { grid-template-columns:1fr; }
          .skin-creators h2 { font-size:clamp(48px,15vw,70px); }
          .skin-creators__visual { min-height:280px; }
          .skin-creators__copy>p:last-of-type { font-size:17px; }
          .skin-creators__email { font-size:12px; }

        }
      `}</style>

      <section className="product-hero">
        <Image src="https://www.papamo.dev/images/16competitive/winter-ffa/glacier.jpg" alt="" unoptimized fill priority sizes="100vw" className="product-hero__bg" />

        <div className="product-hero__overlay" />
        <SiteHeader githubUrl={null}
          copy={copy.chrome}
          action={<><LanguageSwitcher locale={locale} label={copy.language.label} /><a className="product-header-github" href="https://github.com/keenplify/16competitive-client" target="_blank" rel="noopener noreferrer" aria-label={copy.hero.viewSource}><span>GitHub</span><ArrowUpRight aria-hidden="true" size={16} /></a></>}
        />
        <div className={`shell product-hero__content ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
          <h1>1.6 <span>Competitive.</span></h1>
          <h2 className={styles.campaign}>Winter <span>FFA</span></h2>
          <p>{winterIntro[locale]}</p>
          <div className="product-actions">
            {isMobile ? <Link className="button button--gold product-actions__desktop" href="#download">{play.choose}<Arrow /></Link> : isLinux
              ? <LinuxDownloadLink className="button button--gold product-actions__desktop">{primaryLabel} <Arrow /></LinuxDownloadLink>
              : <Link className="button button--gold product-actions__desktop" href={primaryHref}>{primaryLabel} <Arrow /></Link>}
            <BrowserPlayLink partnerId={partnerId} locale={locale} downloadHref={primaryHref} downloadLabel={primaryLabel}
              className="button button--ghost product-actions__browser"
            >
              {copy.hero.playWeb} <Arrow />
            </BrowserPlayLink>
            <Link className="button button--gold product-actions__mobile" href="#download">{play.choose}<Arrow /></Link>
            <Link className="product-actions__other-downloads" href="#download">
              {copy.hero.viewOtherDownloads} <Arrow />
            </Link>
          </div>
          <Link className="product-hero__campaign" href="#operation">
            <Image src="/images/16competitive/operation-first-wave-logo.png" alt="First Wave" width={1774} height={887} sizes="160px" />
            <span>{copy.operation.eyebrow}<b>{copy.operation.jumpToSection}<Arrow /></b></span>
          </Link>
          <div className="product-hero__gift" role="note">
            <Gift className="product-hero__gift-icon" aria-hidden="true" size={20} strokeWidth={2.2} />
            <span>
              <strong>{copy.hero.welcomeGift}</strong>
              <small>{copy.hero.afterFirstGame} · {copy.hero.giftDetail}</small>
            </span>
          </div>
          <p className="requirement">{play.requirement}</p>
          </div>
          <WinterReel />
        </div>
      </section>

      <nav className="product-section-nav shell" aria-label={copy.chrome.mainNavigationAriaLabel}>
        <Link href="#play-guide">{play.choose}</Link>
        <Link href="#operation">First Wave</Link>
        <Link href="#rankings">{copy.leaderboard.eyebrow}</Link>
        <Link href="#community">{copy.community.join}</Link>
      </nav>

      <section className="play-guide" id="play-guide" aria-labelledby="play-guide-title">
        <div className="shell">
          <h2 id="play-guide-title">{play.choose}</h2>
          <div className="play-guide__paths">
            <div><h3>{play.desktop}</h3><p>{play.desktopDetail}</p><Link className="text-link" href="#download">{play.choose}<Arrow /></Link></div>
            <div><h3>{play.browser}</h3><p>{play.browserDetail}</p><BrowserPlayLink partnerId={partnerId} locale={locale} downloadHref={primaryHref} downloadLabel={primaryLabel} className="text-link">{copy.hero.playWeb}<Arrow /></BrowserPlayLink></div>
          </div>
          <p className="play-guide__device">{play.devices}</p>
        </div>
      </section>

      <section className="server-regions" aria-labelledby="server-regions-title">
        <div className="shell">
          <div className="server-regions__header">
            <div>

              <h2 id="server-regions-title">{copy.regions.headlineTop}<br />{copy.regions.headlineBottom}</h2>
            </div>
            <p>{copy.regions.description}</p>
          </div>
          <div className="server-regions__grid">
            <article className="server-region server-region--na"><span className="server-region__status"><i aria-hidden="true" />{copy.regions.available}</span><strong>NA</strong><h3>{copy.regions.northAmerica}</h3></article>
            <article className="server-region server-region--eue"><span className="server-region__status"><i aria-hidden="true" />{copy.regions.available}</span><strong>EU·E</strong><h3>{copy.regions.europeEast}</h3></article>
            <article className="server-region server-region--sea"><span className="server-region__status"><i aria-hidden="true" />{copy.regions.available}</span><strong>SEA</strong><h3>{copy.regions.southeastAsia}</h3></article>
            <article className="server-region server-region--sa"><span className="server-region__status"><i aria-hidden="true" />{copy.regions.available}</span><strong>SA</strong><h3>{copy.regions.southAmerica}</h3></article>
          </div>
        </div>
      </section>

      <section className="operation-highlight" id="operation" aria-labelledby="operation-title">
        <div className="operation-highlight__background" aria-hidden="true" />
        <div className="shell operation-highlight__content">
          <div className="operation-highlight__heading">
            <div>

              <h2 id="operation-title">{copy.operation.headlineTop}<br /><span>{copy.operation.headlineBottom}</span></h2>
            </div>
            <p className="operation-highlight__description">{copy.operation.description}</p>
          </div>
          <div className="operation-highlight__preview">
            <Image
              src="https://www.papamo.dev/images/16competitive/first-wave-progress.png"
              alt={copy.operation.imageAlt}
              unoptimized
              width={1534}
              height={998}
              sizes="(max-width: 900px) 94vw, 80vw"
            />
          </div>
          <div className="operation-highlight__footer">
            <p>{copy.operation.caption}</p>
            <Link href="#download" className="operation-highlight__link">{copy.operation.cta}<Arrow /></Link>
          </div>
        </div>
      </section>

      <section className="leaderboard leaderboard--combined" id="rankings" aria-labelledby="rankings-title">
        <div className="shell">
          <h2 id="rankings-title">{copy.leaderboard.headlineTop} {copy.leaderboard.headlineBottom}</h2>
          <LadderTabs ariaLabel={copy.leaderboard.ariaLabel} items={[
            ...(featuredLadder?.ladder ? [{
              value: "challenge",
              label: play.challenge,
              content: <FeaturedLadderSection featured={featuredLadder} copy={copy} locale={locale} />,
            }] : []),
            {
              value: "overall",
              label: play.overall,
              content: <div className="overall-standings"><p>{copy.leaderboard.description}</p><Suspense fallback={<LeaderboardFallback copy={copy} />}><LeaderboardTable copy={copy} locale={locale} /></Suspense></div>,
            },
          ]} />
        </div>
      </section>

      <section className="product-showcase product-showcase--dark"><div className="shell showcase-grid showcase-grid--reverse">
        <div className="showcase-copy"><h2>{copy.showcase.headlineTop}<br />{copy.showcase.headlineBottom}</h2><p>{copy.showcase.description}</p></div>
        <div className="app-frame app-frame--dark"><div className="app-frame__bar"><i /><i /><i /><span>{copy.showcase.loadout}</span></div><Image src="/images/16competitive/skins.png" alt={copy.showcase.imageAlt} width={1920} height={935} sizes="(max-width: 900px) 94vw, 64vw" /></div>
      </div></section>

      <CommunitySection copy={copy.community} />

      <section className="download-panel" id="download"><div className="shell download-panel__grid">
        <div><h2>{copy.download.headlineTop}<br />{copy.download.headlineBottom}</h2></div>
        <div className="download-options">
          <Link href={downloadUrl("windows")}><span><b>{copy.download.windows}</b><small>{copy.download.windowsDetail}</small></span><Arrow /></Link>
          <a href={downloadUrl("mac")}><span><b>macOS</b><small>Apple Silicon · .dmg</small></span><Arrow /></a>
        <details className="linux-downloads" id="linux-downloads">
          <summary className="linux-downloads__heading"><span><b>{copy.download.linux}</b><small>{copy.download.linuxDetail}</small></span><ChevronDown aria-hidden="true" size={18} /></summary>
          <div className="linux-downloads__options">
            <Link href={downloadUrl("linux", "x64")}><b>x64</b><small>{copy.download.intelAmd}</small></Link>
            <Link href={downloadUrl("linux", "arm64")}><b>ARM64</b><small>{copy.download.armModern}</small></Link>
          </div>
        </details>
          <BrowserPlayLink partnerId={partnerId} locale={locale} downloadHref={primaryHref} downloadLabel={primaryLabel}
          >
            <span><b>{copy.download.web}</b><small>{play.browserDetail}</small></span><Arrow />
          </BrowserPlayLink>
        </div>

        <p className="download-note">{play.latest}</p>
      </div></section>

      <section className="skin-creators">
        <div className="shell skin-creators__grid">
          <div className="skin-creators__visual">
            <Image
              src="https://raw.githubusercontent.com/keenplify/16competitive-client/main/src/renderer/public/favicon.svg"
              alt={copy.creators.logoAlt}
              width={512}
              height={512}
              sizes="(max-width: 900px) 60vw, 320px"
              unoptimized
              className="skin-creators__logo"
            />
            <span>{copy.creators.eyebrow}</span>
          </div>
          <div className="skin-creators__copy">
            <p className="eyebrow">{copy.creators.eyebrow}</p>
            <h2>{copy.creators.headlineTop}<br />{copy.creators.headlineBottom}</h2>
            <p>{copy.creators.description}</p>
            <Link className="skin-creators__email" href={`/16competitive/programs?lang=${locale}`}><span>{copy.creators.program}</span><Arrow /></Link>
          </div>
        </div>
      </section>

      <div className="back-strip"><div className="shell"><Link href="/"><ArrowLeft aria-hidden="true" size={16} strokeWidth={2.2} />{copy.back.more}</Link><span>{copy.back.softwareBy}</span></div></div>
      <SiteFooter showValveNotice copy={copy.chrome} />
    </main>
  );
}
