import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import Flag from "react-world-flags";
import { SiteFooter, SiteHeader } from "../site-chrome";
import { cookies, headers } from "next/headers";
import { LinuxDownloadLink } from "./download-button";
import { BrowserPlayLink } from "./browser-play-link";
import { LanguageSwitcher } from "./language-switcher";
import {
  interpolate,
  localeTags,
  normalizeLocale,
  resolveLocale,
  translations,
  type CompetitiveCopy,
  type Locale,
} from "./i18n";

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
  const title =
    cleanOgOverride(params.title, 110) ??
    `${copy.hero.headlineTop} ${copy.hero.headlineBottom}`;
  const description =
    cleanOgOverride(params.subtitle, 260) ?? copy.hero.description;

  const ogParams = new URLSearchParams({ lang: locale });
  const eyebrow = cleanOgOverride(params.eyebrow, 80);
  const customTitle = cleanOgOverride(params.title, 110);
  const customSubtitle = cleanOgOverride(params.subtitle, 260);
  if (eyebrow) ogParams.set("eyebrow", eyebrow);
  if (customTitle) ogParams.set("title", customTitle);
  if (customSubtitle) ogParams.set("subtitle", customSubtitle);

  const imageUrl = `/16competitive/og?${ogParams.toString()}`;
  const pageUrl = `https://papamo.dev/16competitive?lang=${locale}`;

  return {
    title: "1.6 Competitive",
    description,
    alternates: { canonical: "/16competitive" },
    openGraph: {
      title,
      description,
      url: pageUrl,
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

const Arrow = () => <span aria-hidden="true">↗</span>;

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
                <Flag
                  code={entry.flagCountryCode}
                  className="leaderboard-player__flag"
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
    <section className="ranked-challenge" aria-labelledby="ranked-challenge-title">
      <div className="shell ranked-challenge__grid">
        <div className="ranked-challenge__copy">
          <p className="eyebrow">{copy.leaderboard.eyebrow}</p>
          <h2 id="ranked-challenge-title">{featured.ladder.title}</h2>
          {featured.ladder.rewardText ? <strong>{featured.ladder.rewardText}</strong> : null}
          <p>{featured.ladder.description ?? copy.leaderboard.description}</p>
          <p className="ranked-challenge__requirements">
            {requirementsBeforeDiscord}
            <a href="https://discord.gg/7wshVSAXh" target="_blank" rel="noreferrer">
              {copy.leaderboard.discordServer}
            </a>
            {requirementsAfterDiscord}
          </p>
          <div className="ranked-challenge__meta">
            <span>Minimum {featured.ladder.minimumGames} ranked games</span>
            <span>
              Ends{" "}
              <time dateTime={featured.ladder.endsAt}>
                {formatLeaderboardTimestamp(featured.ladder.endsAt, locale, copy)}
              </time>
            </span>
          </div>
        </div>
        <div className="ranked-challenge__table">
          <div className="ranked-challenge__head">
            <span>{copy.leaderboard.rank}</span>
            <span>{copy.leaderboard.player}</span>
            <span>Games</span>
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
                  <Flag
                    code={entry.flagCountryCode}
                    className="leaderboard-player__flag"
                    alt={interpolate(copy.leaderboard.flagAlt, { country: entry.flagCountryCode })}
                  />
                ) : null}
                <span>{entry.username}</span>
              </Link>
              <span>{entry.gamesPlayed.toLocaleString(localeTags[locale])}</span>
              <b>{entry.mmr.toLocaleString(localeTags[locale])}</b>
            </div>
          )) : (
            <p className="ranked-challenge__empty">No players have met the eligibility requirement yet.</p>
          )}
          <p className="leaderboard-refresh">
            {copy.leaderboard.updated}{" "}
            <time dateTime={featured.generatedAt}>
              {formatLeaderboardTimestamp(featured.generatedAt, locale, copy)}
            </time>
            <span aria-hidden="true"> · </span>
            Visible until{" "}
            <time dateTime={featured.ladder.publicUntil}>
              {formatLeaderboardTimestamp(featured.ladder.publicUntil, locale, copy)}
            </time>
          </p>
        </div>
      </div>
    </section>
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
  const requestHeaders = await headers();
  const locale = await resolvePageLocale(params);
  const copy = translations[locale];

  const isLinux = /linux/i.test(requestHeaders.get("user-agent") ?? "");
  const primaryLabel = isLinux ? copy.hero.downloadLinux : copy.hero.downloadWindows;
  const featuredLadder = await getFeaturedLadder();

  return (
    <main className="product-page" lang={locale}>
      <style>{`
        .welcome-gift-callout { position:fixed; right:28px; bottom:28px; z-index:40; display:flex; width:min(330px,calc(100vw - 56px)); align-items:center; gap:12px; padding:14px 16px; border:1px solid rgba(255,191,0,.72); background:linear-gradient(135deg,rgba(20,16,4,.96),rgba(45,34,3,.92)); box-shadow:0 12px 36px rgba(0,0,0,.38),0 0 28px rgba(255,191,0,.18); color:#fff3c4; font-family:var(--font-mono); font-size:12px; font-weight:900; letter-spacing:.06em; text-transform:uppercase; cursor:default; transform-origin:bottom right; backdrop-filter:blur(12px); animation:welcome-gift-float 3.4s ease-in-out infinite,welcome-gift-glow 2.8s ease-in-out infinite; transition:transform .25s ease,border-color .25s ease,box-shadow .25s ease,background .25s ease; }
        .welcome-gift-callout:hover,.welcome-gift-callout:focus-visible { transform:translateY(-7px) scale(1.025); border-color:#ffca28; background:linear-gradient(135deg,rgba(28,21,3,.98),rgba(63,46,2,.96)); box-shadow:0 20px 46px rgba(0,0,0,.48),0 0 34px rgba(255,191,0,.3); outline:none; animation-play-state:paused; }
        .welcome-gift-callout strong { color:#ffca28; }
        .welcome-gift-callout__icon { flex:none; font-size:22px; line-height:1; filter:drop-shadow(0 0 8px rgba(255,191,0,.42)); animation:welcome-gift-icon 2.6s ease-in-out infinite; }
        .welcome-gift-callout__copy { display:block; min-width:0; }
        .welcome-gift-callout__title { display:block; }
        .welcome-gift-callout__title small { display:block; margin-top:4px; color:#bda94f; font-size:12px; letter-spacing:.07em; }
        .welcome-gift-callout__detail { display:block; max-height:0; margin-top:0; overflow:hidden; color:#fff8dc; font-size:13px; line-height:1.45; letter-spacing:.035em; text-transform:none; opacity:0; transform:translateY(5px); transition:max-height .3s ease,margin-top .3s ease,opacity .22s ease,transform .22s ease; }
        .welcome-gift-callout:hover .welcome-gift-callout__detail,.welcome-gift-callout:focus-visible .welcome-gift-callout__detail { max-height:54px; margin-top:8px; opacity:1; transform:translateY(0); }
        @keyframes welcome-gift-float { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-7px); } }
        @keyframes welcome-gift-glow { 0%,100% { box-shadow:0 12px 36px rgba(0,0,0,.38),0 0 22px rgba(255,191,0,.12); } 50% { box-shadow:0 16px 42px rgba(0,0,0,.42),0 0 34px rgba(255,191,0,.26); } }
        @keyframes welcome-gift-icon { 0%,72%,100% { transform:rotate(0deg) scale(1); } 78% { transform:rotate(-8deg) scale(1.08); } 84% { transform:rotate(8deg) scale(1.08); } 90% { transform:rotate(-4deg) scale(1.04); } }

        .product-actions__other-downloads { display:inline-flex; align-items:center; gap:7px; align-self:center; padding:8px 4px; color:rgba(255,255,255,.66); font-family:var(--font-mono); font-size:13px; font-weight:800; letter-spacing:.07em; text-transform:uppercase; transition:color .2s,transform .2s; }
        .product-actions__other-downloads:hover { color:#fff; transform:translateY(-2px); }
        .product-actions__other-downloads:focus-visible { outline:1px solid rgba(255,255,255,.65); outline-offset:4px; }

        .browser-play-modal__backdrop { position:fixed; inset:0; z-index:100; display:grid; place-items:center; padding:24px; background:rgba(2,3,5,.84); backdrop-filter:blur(12px); }
        .browser-play-modal { position:relative; width:min(720px,100%); max-height:calc(100vh - 48px); overflow:auto; padding:34px; border:1px solid rgba(255,191,0,.5); background:linear-gradient(145deg,#10141a 0%,#090c10 70%); box-shadow:0 28px 90px rgba(0,0,0,.65),0 0 42px rgba(255,191,0,.08); color:#f2f4f7; }
        .browser-play-modal__close { position:absolute; top:16px; right:16px; display:grid; width:38px; height:38px; place-items:center; border:1px solid #303843; background:#10151b; color:#aeb6c0; font-size:22px; cursor:pointer; transition:border-color .2s,color .2s,transform .2s; }
        .browser-play-modal__close:hover { border-color:#6d7885; color:#fff; transform:rotate(4deg); }
        .browser-play-modal__kicker { margin:0 48px 10px 0; color:#ffca28; font-family:var(--font-mono); font-size:13px; font-weight:900; letter-spacing:.12em; text-transform:uppercase; }
        .browser-play-modal h2 { max-width:620px; margin:0; font-size:clamp(34px,5vw,58px); font-weight:950; line-height:.9; letter-spacing:-.055em; text-transform:uppercase; }
        .browser-play-modal__lead { max-width:620px; margin:18px 0 0; color:#aeb6c0; font-size:16px; line-height:1.6; }
        .browser-play-modal__limit { display:flex; align-items:center; justify-content:space-between; gap:18px; margin-top:24px; padding:14px 16px; border:1px solid rgba(255,191,0,.34); background:rgba(255,191,0,.08); font-family:var(--font-mono); }
        .browser-play-modal__limit span { color:#b7bec7; font-size:12px; font-weight:800; letter-spacing:.08em; text-transform:uppercase; }
        .browser-play-modal__limit strong { color:#ffca28; font-size:13px; letter-spacing:.04em; text-transform:uppercase; }
        .browser-play-modal__missing { margin-top:28px; }
        .browser-play-modal__missing h3 { margin:0 0 12px; color:#dce1e7; font-family:var(--font-mono); font-size:13px; letter-spacing:.09em; text-transform:uppercase; }
        .browser-play-modal__missing ul { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; margin:0; padding:0; list-style:none; }
        .browser-play-modal__missing li { min-height:66px; padding:13px 14px; border:1px solid #28313b; background:#0c1015; color:#d2d7dd; font-size:13px; line-height:1.45; }
        .browser-play-modal__missing li:before { content:"×"; margin-right:9px; color:#ff6b5f; font-family:var(--font-mono); font-weight:950; }
        .browser-play-modal__nosteam { margin-top:18px; padding:16px; border-left:3px solid #22b8f4; background:rgba(34,184,244,.08); }
        .browser-play-modal__nosteam strong { display:block; color:#8ddcff; font-family:var(--font-mono); font-size:13px; letter-spacing:.08em; text-transform:uppercase; }
        .browser-play-modal__nosteam p { margin:6px 0 0; color:#cbd2da; font-size:13px; line-height:1.55; }
        .browser-play-modal__actions { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:28px; }
        .browser-play-modal__action { display:flex; min-height:52px; align-items:center; justify-content:center; padding:0 16px; border:1px solid #3c4652; background:#11161c; color:#fff; font-family:var(--font-mono); font-size:13px; font-weight:900; letter-spacing:.06em; text-align:center; text-transform:uppercase; cursor:pointer; text-decoration:none; transition:transform .2s,border-color .2s,background .2s,color .2s; }
        .browser-play-modal__action:hover { transform:translateY(-2px); border-color:#697583; }
        .browser-play-modal__action--primary { border-color:#ffbf00; background:#ffbf00; color:#090b0e; }
        .browser-play-modal__action--primary:hover { border-color:#ffcf3f; background:#ffcf3f; }
        .browser-play-modal__action--forget { grid-column:1/-1; min-height:auto; padding:9px; border:0; background:transparent; color:#7f8995; font-size:12px; }
        .browser-play-modal__action--forget:hover { color:#cfd5dc; background:rgba(255,255,255,.03); transform:none; }

        .product-language { position:relative; display:inline-flex; height:30px; align-items:center; gap:6px; padding:0 8px; border:1px solid rgba(255,255,255,.28); background:rgba(0,0,0,.24); color:#fff; font-family:var(--font-mono); backdrop-filter:blur(10px); }
        .product-language svg { width:14px; height:14px; flex:none; }
        .product-language__label { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }
        .product-language select { max-width:122px; border:0; outline:0; background:transparent; color:inherit; font:inherit; font-size:12px; font-weight:800; letter-spacing:.03em; cursor:pointer; }
        .product-language option { color:#111; background:#fff; }

        .ranked-challenge { position:relative; overflow:hidden; padding:96px 0; background:linear-gradient(135deg,#161103 0%,#090b0f 54%,#071018 100%); color:#f5f7fa; border-top:1px solid rgba(255,191,0,.28); border-bottom:1px solid rgba(255,191,0,.18); }
        .ranked-challenge:before { content:""; position:absolute; inset:-30% -10%; pointer-events:none; background:radial-gradient(circle at 18% 45%,rgba(255,191,0,.17),transparent 30%),radial-gradient(circle at 82% 30%,rgba(34,184,244,.1),transparent 26%); }
        .ranked-challenge__grid { position:relative; display:grid; grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr); gap:64px; align-items:start; }
        .ranked-challenge__copy h2 { margin:10px 0 14px; font-size:clamp(46px,6vw,86px); font-weight:950; line-height:.9; letter-spacing:-.06em; text-transform:uppercase; }
        .ranked-challenge__copy>strong { display:inline-block; margin:0 0 18px; padding:8px 11px; border:1px solid rgba(255,191,0,.55); background:rgba(255,191,0,.1); color:#ffca28; font-family:var(--font-mono); font-size:13px; letter-spacing:.08em; text-transform:uppercase; }
        .ranked-challenge__copy>p { max-width:560px; color:#aeb6c0; font-size:17px; line-height:1.6; }
        .ranked-challenge__copy>.ranked-challenge__requirements { margin-top:16px; font-size:14px; }
        .ranked-challenge__requirements a { color:#ffca28; text-decoration:underline; text-underline-offset:3px; }
        .ranked-challenge__meta { display:flex; flex-wrap:wrap; gap:8px; margin-top:24px; }
        .ranked-challenge__meta span { padding:8px 10px; border:1px solid #303843; background:rgba(10,14,18,.8); color:#c8d0d9; font-family:var(--font-mono); font-size:11px; letter-spacing:.05em; text-transform:uppercase; }
        .ranked-challenge__table { overflow:hidden; border:1px solid rgba(255,255,255,.12); background:rgba(8,11,15,.88); box-shadow:0 24px 70px rgba(0,0,0,.36); }
        .ranked-challenge__head,.ranked-challenge__row { display:grid; grid-template-columns:64px minmax(0,1fr) 78px 90px; gap:14px; align-items:center; padding:13px 16px; }
        .ranked-challenge__head { border-bottom:1px solid rgba(255,255,255,.1); color:#747f8b; font-family:var(--font-mono); font-size:10px; font-weight:900; letter-spacing:.1em; text-transform:uppercase; }
        .ranked-challenge__row { min-height:56px; border-bottom:1px solid rgba(255,255,255,.06); color:#e8edf2; font-size:14px; }
        .ranked-challenge__row:last-of-type { border-bottom:0; }
        .ranked-challenge__row>strong { color:#ffca28; font-family:var(--font-mono); }
        .ranked-challenge__row>span,.ranked-challenge__row>b { text-align:right; font-family:var(--font-mono); }
        .ranked-challenge__empty { margin:0; padding:34px 18px; color:#89939f; text-align:center; }
        .ranked-challenge .leaderboard-refresh { padding:0 16px 14px; }
        @media(max-width:900px) { .ranked-challenge { padding:68px 0; } .ranked-challenge__grid { grid-template-columns:1fr; gap:30px; } }
        @media(max-width:560px) { .ranked-challenge__head,.ranked-challenge__row { grid-template-columns:42px minmax(0,1fr) 58px 68px; gap:8px; padding-inline:10px; font-size:12px; } .ranked-challenge__head { font-size:9px; } .ranked-challenge__copy h2 { font-size:clamp(42px,14vw,62px); } }

                .leaderboard-data { min-width:0; }
        .leaderboard-player { display:flex; min-width:0; align-items:center; gap:9px; color:inherit; text-decoration:none; }
        .leaderboard-player:hover span:last-child { text-decoration:underline; text-underline-offset:3px; }
        .leaderboard-player__flag { width:20px; height:15px; flex:none; border-radius:2px; object-fit:cover; }
        .leaderboard-refresh { margin:14px 0 0; color:#7f8995; font-family:var(--font-mono); font-size:12px; line-height:1.6; letter-spacing:.05em; text-transform:uppercase; }
        .leaderboard-table__row--gold { background:linear-gradient(90deg,rgba(255,191,0,.28) 0%,rgba(255,191,0,.28) 25%,transparent 78%); }
        .leaderboard-table__row--silver { background:linear-gradient(90deg,rgba(205,214,224,.1),transparent 72%); }
        .leaderboard-table__row--bronze { background:linear-gradient(90deg,rgba(205,127,50,.11),transparent 72%); }
        .leaderboard-table__row--gold>* { color:#ffca28; }
        .leaderboard-table__row--silver>* { color:#d4dbe3; }
        .leaderboard-table__row--bronze>* { color:#d89452; }

        .server-regions { position:relative; overflow:hidden; padding:115px 0; background:#080b10; color:#eee; }
        .server-regions:before { content:""; position:absolute; inset:0; opacity:.11; background:linear-gradient(rgba(255,255,255,.15) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.15) 1px,transparent 1px); background-size:42px 42px; mask-image:linear-gradient(to bottom,transparent,#000 24%,#000 76%,transparent); }
        .server-regions__header { position:relative; display:flex; align-items:end; justify-content:space-between; gap:48px; margin-bottom:54px; }
        .server-regions__header h2 { margin:0; font-size:clamp(58px,8vw,124px); font-weight:950; line-height:.79; letter-spacing:-.075em; text-transform:uppercase; }
        .server-regions__header>p { max-width:400px; margin:0 0 8px; color:#9299a3; font-size:17px; line-height:1.55; }
        .server-regions__grid { position:relative; display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:14px; }
        .server-region { position:relative; min-height:255px; overflow:hidden; padding:28px; border:1px solid #29313a; background:rgba(12,16,22,.88); transition:transform .25s,border-color .25s,box-shadow .25s; }
        .server-region:after { content:""; position:absolute; right:-45px; bottom:-95px; width:210px; height:210px; border-radius:50%; background:var(--region-color); opacity:.12; filter:blur(3px); }
        .server-region:hover { z-index:1; transform:translateY(-7px); border-color:var(--region-color); box-shadow:0 22px 55px color-mix(in srgb,var(--region-color) 16%,transparent); }
        .server-region--na { --region-color:#ffbf00; }
        .server-region--eue { --region-color:#22b8f4; }
        .server-region--sea { --region-color:#8249ff; }
        .server-region--in { --region-color:#ff815c; }
        .server-region__status { display:flex; align-items:center; gap:9px; color:#aeb6c0; font-family:var(--font-mono); font-size:12px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; }
        .server-region__status i { width:8px; height:8px; border-radius:50%; background:#78ff71; box-shadow:0 0 14px #78ff71; animation:region-pulse 1.8s ease-in-out infinite; }
        .server-region strong { position:relative; z-index:1; display:block; margin-top:52px; color:var(--region-color); font-size:clamp(64px,7vw,108px); line-height:.7; letter-spacing:-.09em; }
        .server-region h3 { position:relative; z-index:1; margin:22px 0 0; font-family:var(--font-mono); font-size:14px; letter-spacing:.1em; text-transform:uppercase; }
        @keyframes region-pulse { 50% { opacity:.45; transform:scale(.72); } }

        .linux-downloads { grid-column:2; margin-top:8px; border-top:1px solid rgba(0,0,0,.5); }
        .linux-downloads__heading { display:flex; align-items:baseline; justify-content:space-between; gap:20px; padding:22px 0; }
        .linux-downloads__heading strong { font-size:20px; letter-spacing:-.04em; text-transform:uppercase; }
        .linux-downloads__heading span { font-family:var(--font-mono); font-size:12px; letter-spacing:.06em; text-transform:uppercase; }
        .linux-downloads__options { display:grid; grid-template-columns:repeat(2,1fr); gap:8px; }
        .linux-downloads__options a { display:flex; min-height:106px; flex-direction:column; justify-content:space-between; padding:16px; border:1px solid rgba(0,0,0,.6); font-family:var(--font-mono); transition:transform .2s,background .2s; }
        .linux-downloads__options a:hover { transform:translateY(-4px); background:#fff2bd; }
        .linux-downloads__options b { font-size:14px; letter-spacing:.03em; }
        .linux-downloads__options small { font-size:13px; font-weight:700; letter-spacing:.05em; text-transform:uppercase; }

        .skin-creators { padding:135px 0; overflow:hidden; background:#11151b; color:#eee; }
        .skin-creators__grid { display:grid; grid-template-columns:.8fr 1.2fr; gap:80px; align-items:center; }
        .skin-creators__visual { min-height:430px; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:28px; border:1px solid #29313a; background:radial-gradient(circle at center,rgba(34,184,244,.18),transparent 58%),#0a0d11; }
        .skin-creators__logo { width:min(64%,320px); height:auto; filter:brightness(0) invert(1); }
        .skin-creators__visual span { color:#7f8995; font-family:var(--font-mono); font-size:12px; font-weight:700; letter-spacing:.1em; text-transform:uppercase; }
        .skin-creators .eyebrow { color:var(--blue); }
        .skin-creators h2 { margin:0; font-size:clamp(54px,7vw,108px); font-weight:950; line-height:.82; letter-spacing:-.075em; text-transform:uppercase; }
        .skin-creators__copy>p:last-of-type { max-width:680px; margin:40px 0 34px; color:#a9b0b9; font-size:20px; line-height:1.55; }
        .skin-creators__email { display:flex; width:min(100%,560px); min-height:72px; align-items:center; justify-content:space-between; gap:20px; padding:0 22px; border-top:1px solid #46505b; border-bottom:1px solid #46505b; color:#fff; font-family:var(--font-mono); font-size:12px; font-weight:800; letter-spacing:.06em; transition:padding .2s,background .2s; }
        .skin-creators__email:hover { padding-inline:30px; background:rgba(34,184,244,.08); }
        .skin-creators__email span:first-child { min-width:0; overflow-wrap:anywhere; }
        .skin-creators__email span:last-child { flex:none; }

        @media (max-width:900px) {
          .welcome-gift-callout { position:relative; right:auto; bottom:auto; z-index:auto; width:auto; max-width:420px; margin:18px 0 4px; transform-origin:left center; animation:welcome-gift-glow 2.8s ease-in-out infinite; }
          .welcome-gift-callout:hover,.welcome-gift-callout:focus-visible { transform:translateY(-3px) scale(1.01); }
          .server-regions { padding:90px 0; }
          .server-regions__header { align-items:start; flex-direction:column; }
          .server-regions__grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
          .server-region { min-height:205px; }
          .server-region strong { margin-top:38px; }
          .linux-downloads { grid-column:1; }
          .skin-creators { padding:90px 0; }
          .skin-creators__grid { grid-template-columns:1fr; gap:48px; }
          .skin-creators__visual { min-height:340px; }
        }
        @media (max-width:560px) {
          .server-regions__grid { grid-template-columns:1fr; }
          .product-actions__browser { display:none; }
          .product-language { height:28px; padding-inline:7px; }
          .product-language select { max-width:108px; font-size:9px; }
          .linux-downloads__heading { align-items:start; flex-direction:column; }
          .linux-downloads__options { grid-template-columns:1fr; }
          .skin-creators h2 { font-size:clamp(48px,15vw,70px); }
          .skin-creators__visual { min-height:280px; }
          .skin-creators__copy>p:last-of-type { font-size:17px; }
          .skin-creators__email { font-size:12px; }
          .browser-play-modal__backdrop { padding:12px; }
          .browser-play-modal { max-height:calc(100vh - 24px); padding:26px 18px 20px; }
          .browser-play-modal__limit { align-items:flex-start; flex-direction:column; gap:4px; }
          .browser-play-modal__missing ul { grid-template-columns:1fr; }
          .browser-play-modal__actions { grid-template-columns:1fr; }
          .browser-play-modal__action--forget { grid-column:1; }
        }
      `}</style>

      <section className="product-hero">
        <Image src="/images/16competitive/lobby.png" alt={copy.alt.lobby} fill priority sizes="100vw" className="product-hero__bg" />
        <video className="product-hero__video" autoPlay loop muted playsInline preload="metadata" aria-hidden="true">
          <source src="/videos/16competitive-hero.mp4" type="video/mp4" />
        </video>
        <div className="product-hero__overlay" />
        <SiteHeader
          copy={copy.chrome}
          action={<LanguageSwitcher locale={locale} label={copy.language.label} />}
        />
        <div className="shell product-hero__content">
          <div className="product-lockup"><strong>1.6</strong><span>COMPETITIVE</span></div>
          <p className="eyebrow eyebrow--light">{copy.hero.eyebrow}</p>
          <h1>{copy.hero.headlineTop}<br />{copy.hero.headlineBottom}</h1>
          <p>{copy.hero.description}</p>
          <div className="welcome-gift-callout" role="note" tabIndex={0}>
            <span className="welcome-gift-callout__icon" aria-hidden="true">🎁</span>
            <span className="welcome-gift-callout__copy">
              <span className="welcome-gift-callout__title">
                <strong>{copy.hero.welcomeGift}</strong>
                <small>{copy.hero.afterFirstGame}</small>
              </span>
              <span className="welcome-gift-callout__detail">{copy.hero.giftDetail}</span>
            </span>
          </div>
          <a className="operation-float" href="#operation" aria-label={copy.operation.jumpToSection}>
            <Image
              src="/images/16competitive/operation-first-wave-logo.png"
              alt=""
              width={1774}
              height={887}
              sizes="(max-width: 900px) 110px, 210px"
            />
            <span>{copy.operation.jumpToSection} {'>'} </span>
          </a>
          <div className="product-actions">
            {isLinux
              ? <LinuxDownloadLink className="button button--gold">{primaryLabel} <Arrow /></LinuxDownloadLink>
              : <Link className="button button--gold" href="/16competitive/download/windows">{primaryLabel} <Arrow /></Link>}
            <BrowserPlayLink
              className="button button--ghost product-actions__browser"
              locale={locale}
              downloadHref={isLinux ? "#linux-downloads" : "/16competitive/download/windows"}
              downloadLabel={primaryLabel}
            >
              {copy.hero.playWeb} <Arrow />
            </BrowserPlayLink>
            <Link className="product-actions__other-downloads" href="#download">
              {copy.hero.viewOtherDownloads} <Arrow />
            </Link>
          </div>
          <p className="requirement">{copy.hero.requirement}</p>
        </div>
      </section>

      <section className="server-regions" aria-labelledby="server-regions-title">
        <div className="shell">
          <div className="server-regions__header">
            <div>
              <p className="eyebrow eyebrow--blue">{copy.regions.eyebrow}</p>
              <h2 id="server-regions-title">{copy.regions.headlineTop}<br />{copy.regions.headlineBottom}</h2>
            </div>
            <p>{copy.regions.description}</p>
          </div>
          <div className="server-regions__grid">
            <article className="server-region server-region--na"><span className="server-region__status"><i aria-hidden="true" />{copy.regions.available}</span><strong>NA</strong><h3>{copy.regions.northAmerica}</h3></article>
            <article className="server-region server-region--eue"><span className="server-region__status"><i aria-hidden="true" />{copy.regions.available}</span><strong>EU·E</strong><h3>{copy.regions.europeEast}</h3></article>
            <article className="server-region server-region--sea"><span className="server-region__status"><i aria-hidden="true" />{copy.regions.available}</span><strong>SEA</strong><h3>{copy.regions.southeastAsia}</h3></article>
            <article className="server-region server-region--in"><span className="server-region__status"><i aria-hidden="true" />{copy.regions.available}</span><strong>IN</strong><h3>{copy.regions.india}</h3></article>
          </div>
        </div>
      </section>

      <section className="product-intro"><div className="shell product-intro__grid">
        <p className="eyebrow">{copy.intro.eyebrow}</p>
        <div><h2>{copy.intro.headlineTop}<br />{copy.intro.headlineBottom}</h2><p>{copy.intro.description}</p></div>
        <div className="product-stats">
          <div><strong>5v5</strong><span>{copy.intro.competitivePlay}</span></div>
          <div><strong>90</strong><span>{copy.intro.globalRegions}</span></div>
          <div><strong>MMR</strong><span>{copy.intro.sharedLadder}</span></div>
        </div>
      </div></section>

      <section className="operation-highlight" id="operation" aria-labelledby="operation-title">
        <div className="operation-highlight__background" aria-hidden="true" />
        <div className="shell operation-highlight__content">
          <div className="operation-highlight__heading">
            <div>
              <p className="eyebrow eyebrow--blue">{copy.operation.eyebrow}</p>
              <h2 id="operation-title">{copy.operation.headlineTop}<br /><span>{copy.operation.headlineBottom}</span></h2>
            </div>
            <p className="operation-highlight__description">{copy.operation.description}</p>
          </div>
          <div className="operation-highlight__preview">
            <Image
              src="/images/16competitive/operation-first-wave.png"
              alt={copy.operation.imageAlt}
              width={1919}
              height={1079}
              sizes="(max-width: 900px) 94vw, 80vw"
            />
          </div>
          <div className="operation-highlight__footer">
            <p>{copy.operation.caption}</p>
            <Link href="#download" className="operation-highlight__link">{copy.operation.cta}<Arrow /></Link>
          </div>
        </div>
      </section>

      {featuredLadder?.ladder ? <FeaturedLadderSection featured={featuredLadder} copy={copy} locale={locale} /> : null}

      <section className="leaderboard"><div className="shell leaderboard__grid">
        <div><p className="eyebrow eyebrow--blue">{copy.leaderboard.eyebrow}</p><h2>{copy.leaderboard.headlineTop}<br />{copy.leaderboard.headlineBottom}</h2></div>
        <div><p>{copy.leaderboard.description}</p><Suspense fallback={<LeaderboardFallback copy={copy} />}><LeaderboardTable copy={copy} locale={locale} /></Suspense></div>
      </div></section>

      <section className="product-showcase product-showcase--dark"><div className="shell showcase-grid showcase-grid--reverse">
        <div className="showcase-copy"><span className="feature-number">02</span><p className="eyebrow eyebrow--blue">{copy.showcase.eyebrow}</p><h2>{copy.showcase.headlineTop}<br />{copy.showcase.headlineBottom}</h2><p>{copy.showcase.description}</p></div>
        <div className="app-frame app-frame--dark"><div className="app-frame__bar"><i /><i /><i /><span>{copy.showcase.loadout}</span></div><Image src="/images/16competitive/skins.png" alt={copy.showcase.imageAlt} width={1920} height={935} sizes="(max-width: 900px) 94vw, 64vw" /></div>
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
            <span>{copy.creators.program}</span>
          </div>
          <div className="skin-creators__copy">
            <p className="eyebrow">{copy.creators.eyebrow}</p>
            <h2>{copy.creators.headlineTop}<br />{copy.creators.headlineBottom}</h2>
            <p>{copy.creators.description}</p>
            <a className="skin-creators__email" href="mailto:16competitive@protonmail.com"><span>16competitive@protonmail.com</span><Arrow /></a>
          </div>
        </div>
      </section>

      <section className="download-panel" id="download"><div className="shell download-panel__grid">
        <div><p className="eyebrow">{copy.download.eyebrow}</p><h2>{copy.download.headlineTop}<br />{copy.download.headlineBottom}</h2></div>
        <div className="download-options">
          <Link href="/16competitive/download/windows"><span><b>{copy.download.windows}</b><small>{copy.download.windowsDetail}</small></span><Arrow /></Link>
          <LinuxDownloadLink><span><b>{copy.download.linux}</b><small>{copy.download.linuxDetail}</small></span><Arrow /></LinuxDownloadLink>
          <BrowserPlayLink
            locale={locale}
            downloadHref={isLinux ? "#linux-downloads" : "/16competitive/download/windows"}
            downloadLabel={primaryLabel}
          >
            <span><b>{copy.download.web}</b><small>{copy.download.webDetail}</small></span><Arrow />
          </BrowserPlayLink>
        </div>
        <div className="linux-downloads" id="linux-downloads">
          <div className="linux-downloads__heading"><strong>{copy.download.appImageHeading}</strong><span>{copy.download.chooseArchitecture}</span></div>
          <div className="linux-downloads__options">
            <Link href="/16competitive/download/linux?arch=x64"><b>x64</b><small>{copy.download.intelAmd}</small></Link>
            <Link href="/16competitive/download/linux?arch=arm64"><b>ARM64</b><small>{copy.download.armModern}</small></Link>
          </div>
        </div>
        <p className="download-note">{copy.download.note}</p>
      </div></section>

      <div className="back-strip"><div className="shell"><Link href="/">{copy.back.more}</Link><span>{copy.back.softwareBy}</span></div></div>
      <SiteFooter showValveNotice copy={copy.chrome} />
    </main>
  );
}
