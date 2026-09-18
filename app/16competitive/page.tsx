import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import Flag from "react-world-flags";
import { SiteFooter, SiteHeader } from "../site-chrome";
import { headers } from "next/headers";
import { LinuxDownloadLink } from "./download-button";

export const metadata: Metadata = {
  title: "1.6 Competitive",
  description: "Classic aim. Modern competition. Counter-Strike 1.6 matchmaking on Windows and Linux, with servers across North America, Europe East, and Southeast Asia.",
  alternates: { canonical: "/16competitive" },
  openGraph: { url: "https://papamo.dev/16competitive" },
  twitter: { card: "summary_large_image" },
};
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

function formatLeaderboardTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown";

  return new Intl.DateTimeFormat("en-US", {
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

async function LeaderboardTable() {
  const leaderboard = await getLeaderboard();

  if (!leaderboard) {
    return <p className="leaderboard-error">Leaderboard is temporarily unavailable. Please check back soon.</p>;
  }

  return (
    <div className="leaderboard-data">
      <div className="leaderboard-table" role="table" aria-label="Top MMR leaderboard">
        <div className="leaderboard-table__head" role="row">
          <span role="columnheader">Rank</span><span role="columnheader">Player</span><span role="columnheader">MMR</span>
        </div>
        {leaderboard.entries.map((entry) => (
          <div className={`leaderboard-table__row${podiumClass(entry.rank)}`} role="row" key={`${entry.rank}-${entry.username}`}>
            <strong role="cell">#{entry.rank}</strong>
            <Link
              role="cell"
              href={`/16competitive/player/${entry.playerId}`}
              className="leaderboard-player"
              aria-label={`View ${entry.username}'s profile`}
            >
              {entry.flagCountryCode ? (
                <Flag
                  code={entry.flagCountryCode}
                  className="leaderboard-player__flag"
                  alt={`${entry.flagCountryCode} flag`}
                />
              ) : null}
              <span>{entry.username}</span>
            </Link>
            <b role="cell">{entry.mmr.toLocaleString()}</b>
          </div>
        ))}
      </div>
      <p className="leaderboard-refresh">
        Updated <time dateTime={leaderboard.generatedAt}>{formatLeaderboardTimestamp(leaderboard.generatedAt)}</time>
        <span aria-hidden="true"> · </span>
        Next refresh <time dateTime={leaderboard.refreshAt}>{formatLeaderboardTimestamp(leaderboard.refreshAt)}</time>
      </p>
    </div>
  );
}

function LeaderboardFallback() {
  return <p className="leaderboard-loading">Loading the leaderboard…</p>;
}

export default async function CompetitivePage() {
  const isLinux = /linux/i.test((await headers()).get("user-agent") ?? "");
  const primaryLabel = isLinux ? "Download for Linux" : "Download for Windows";
  const secondaryLabel = isLinux ? "Windows installer" : "Linux AppImage";
  return (
    <main className="product-page">
      <style>{`
        .welcome-gift-callout { position:fixed; right:28px; bottom:28px; z-index:40; display:flex; width:min(330px,calc(100vw - 56px)); align-items:center; gap:12px; padding:14px 16px; border:1px solid rgba(255,191,0,.72); background:linear-gradient(135deg,rgba(20,16,4,.96),rgba(45,34,3,.92)); box-shadow:0 12px 36px rgba(0,0,0,.38),0 0 28px rgba(255,191,0,.18); color:#fff3c4; font-family:var(--font-mono); font-size:12px; font-weight:900; letter-spacing:.06em; text-transform:uppercase; cursor:default; transform-origin:bottom right; backdrop-filter:blur(12px); animation:welcome-gift-float 3.4s ease-in-out infinite,welcome-gift-glow 2.8s ease-in-out infinite; transition:transform .25s ease,border-color .25s ease,box-shadow .25s ease,background .25s ease; }
        .welcome-gift-callout:hover,.welcome-gift-callout:focus-visible { transform:translateY(-7px) scale(1.025); border-color:#ffca28; background:linear-gradient(135deg,rgba(28,21,3,.98),rgba(63,46,2,.96)); box-shadow:0 20px 46px rgba(0,0,0,.48),0 0 34px rgba(255,191,0,.3); outline:none; animation-play-state:paused; }
        .welcome-gift-callout strong { color:#ffca28; }
        .welcome-gift-callout__icon { flex:none; font-size:22px; line-height:1; filter:drop-shadow(0 0 8px rgba(255,191,0,.42)); animation:welcome-gift-icon 2.6s ease-in-out infinite; }
        .welcome-gift-callout__copy { display:block; min-width:0; }
        .welcome-gift-callout__title { display:block; }
        .welcome-gift-callout__title small { display:block; margin-top:4px; color:#bda94f; font-size:10px; letter-spacing:.07em; }
        .welcome-gift-callout__detail { display:block; max-height:0; margin-top:0; overflow:hidden; color:#fff8dc; font-size:11px; line-height:1.45; letter-spacing:.035em; text-transform:none; opacity:0; transform:translateY(5px); transition:max-height .3s ease,margin-top .3s ease,opacity .22s ease,transform .22s ease; }
        .welcome-gift-callout:hover .welcome-gift-callout__detail,.welcome-gift-callout:focus-visible .welcome-gift-callout__detail { max-height:54px; margin-top:8px; opacity:1; transform:translateY(0); }
        @keyframes welcome-gift-float { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-7px); } }
        @keyframes welcome-gift-glow { 0%,100% { box-shadow:0 12px 36px rgba(0,0,0,.38),0 0 22px rgba(255,191,0,.12); } 50% { box-shadow:0 16px 42px rgba(0,0,0,.42),0 0 34px rgba(255,191,0,.26); } }
        @keyframes welcome-gift-icon { 0%,72%,100% { transform:rotate(0deg) scale(1); } 78% { transform:rotate(-8deg) scale(1.08); } 84% { transform:rotate(8deg) scale(1.08); } 90% { transform:rotate(-4deg) scale(1.04); } }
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
        .server-regions__grid { position:relative; display:grid; grid-template-columns:repeat(3,1fr); gap:14px; }
        .server-region { position:relative; min-height:255px; overflow:hidden; padding:28px; border:1px solid #29313a; background:rgba(12,16,22,.88); transition:transform .25s,border-color .25s,box-shadow .25s; }
        .server-region:after { content:""; position:absolute; right:-45px; bottom:-95px; width:210px; height:210px; border-radius:50%; background:var(--region-color); opacity:.12; filter:blur(3px); }
        .server-region:hover { z-index:1; transform:translateY(-7px); border-color:var(--region-color); box-shadow:0 22px 55px color-mix(in srgb,var(--region-color) 16%,transparent); }
        .server-region--na { --region-color:#ffbf00; }
        .server-region--eue { --region-color:#22b8f4; }
        .server-region--sea { --region-color:#8249ff; }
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
        .linux-downloads__options small { font-size:11px; font-weight:700; letter-spacing:.05em; text-transform:uppercase; }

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
          .server-regions__grid { grid-template-columns:1fr; }
          .server-region { min-height:205px; }
          .server-region strong { margin-top:38px; }
          .linux-downloads { grid-column:1; }
          .skin-creators { padding:90px 0; }
          .skin-creators__grid { grid-template-columns:1fr; gap:48px; }
          .skin-creators__visual { min-height:340px; }
        }
        @media (max-width:560px) {
          .linux-downloads__heading { align-items:start; flex-direction:column; }
          .linux-downloads__options { grid-template-columns:1fr; }
          .skin-creators h2 { font-size:clamp(48px,15vw,70px); }
          .skin-creators__visual { min-height:280px; }
          .skin-creators__copy>p:last-of-type { font-size:17px; }
          .skin-creators__email { font-size:12px; }
        }
      `}</style>

      <section className="product-hero">
        <Image src="/images/16competitive/lobby.png" alt="1.6 Competitive lobby with a full party ready to play" fill priority sizes="100vw" className="product-hero__bg" />
        <div className="product-hero__overlay" /><SiteHeader />
        <div className="shell product-hero__content">
          <div className="product-lockup"><strong>1.6</strong><span>COMPETITIVE</span></div>
          <p className="eyebrow eyebrow--light">1.6 Competitive by Papamo</p>
          <h1>Classic aim.<br />Modern competition.</h1>
          <p>A modern matchmaking launcher for Counter-Strike 1.6. Find your squad, customize your loadout, and queue across North America, Europe East, or Southeast Asia.</p>
          <div className="welcome-gift-callout" role="note" tabIndex={0}><span className="welcome-gift-callout__icon" aria-hidden="true">🎁</span><span className="welcome-gift-callout__copy"><span className="welcome-gift-callout__title"><strong>Welcome Gift</strong><small>After your first game</small></span><span className="welcome-gift-callout__detail">Play your first game and select 1 from 3 random gifts!</span></span></div>
          <div className="product-actions">{isLinux ? <LinuxDownloadLink className="button button--gold">{primaryLabel} <Arrow /></LinuxDownloadLink> : <Link className="button button--gold" href="/16competitive/download/windows">{primaryLabel} <Arrow /></Link>}{isLinux ? <Link className="button button--ghost" href="/16competitive/download/windows">{secondaryLabel} <Arrow /></Link> : <LinuxDownloadLink className="button button--ghost">{secondaryLabel} <Arrow /></LinuxDownloadLink>}</div>
          <p className="requirement">Free download · NA + Europe East + SEA · Counter-Strike 1.6 required</p>
        </div>
      </section>

      <section className="server-regions" aria-labelledby="server-regions-title">
        <div className="shell">
          <div className="server-regions__header">
            <div><p className="eyebrow eyebrow--blue">Global matchmaking</p><h2 id="server-regions-title">Three regions.<br />One ladder.</h2></div>
            <p>Queue closer to home, play with lower latency, and climb the same competitive ladder worldwide.</p>
          </div>
          <div className="server-regions__grid">
            <article className="server-region server-region--na"><span className="server-region__status"><i aria-hidden="true" />Servers available</span><strong>NA</strong><h3>North America</h3></article>
            <article className="server-region server-region--eue"><span className="server-region__status"><i aria-hidden="true" />Servers available</span><strong>EU·E</strong><h3>Europe East</h3></article>
            <article className="server-region server-region--sea"><span className="server-region__status"><i aria-hidden="true" />Servers available</span><strong>SEA</strong><h3>Southeast Asia</h3></article>
          </div>
        </div>
      </section>

      <section className="product-intro"><div className="shell product-intro__grid">
        <p className="eyebrow">Built for the 1.6 player</p>
        <div><h2>The old feeling.<br />A better front door.</h2><p>Keep the movement, the recoil, and the maps you know. Add a clean way to find matches across North America, Europe East, and Southeast Asia, bring a party, track your history, and manage your loadout.</p></div>
        <div className="product-stats"><div><strong>5v5</strong><span>Competitive play</span></div><div><strong>3</strong><span>Global regions</span></div><div><strong>1</strong><span>Shared ladder</span></div></div>
      </div></section>

      <section className="leaderboard"><div className="shell leaderboard__grid">
        <div><p className="eyebrow eyebrow--blue">Top players</p><h2>Climb the<br />ladder.</h2></div>
        <div><p>See the ten highest-rated players in 1.6 Competitive. Your next match could put you on the board.</p><Suspense fallback={<LeaderboardFallback />}><LeaderboardTable /></Suspense></div>
      </div></section>

      <section className="product-showcase product-showcase--dark"><div className="shell showcase-grid showcase-grid--reverse">
        <div className="showcase-copy"><span className="feature-number">02</span><p className="eyebrow eyebrow--blue">Make it yours</p><h2>Bring your<br />own style.</h2><p>Browse your collection and equip weapon skins for Terrorist or Counter-Terrorist loadouts before you connect.</p></div>
        <div className="app-frame app-frame--dark"><div className="app-frame__bar"><i /><i /><i /><span>Loadout</span></div><Image src="/images/16competitive/skins.png" alt="Weapon loadout and skins interface" width={1920} height={935} sizes="(max-width: 900px) 94vw, 64vw" /></div>
      </div></section>

      <section className="skin-creators">
        <div className="shell skin-creators__grid">
          <div className="skin-creators__visual">
            <Image
              src="https://raw.githubusercontent.com/keenplify/16competitive-client/main/src/renderer/public/favicon.svg"
              alt="1.6 Competitive logo"
              width={512}
              height={512}
              sizes="(max-width: 900px) 60vw, 320px"
              unoptimized
              className="skin-creators__logo"
            />
            <span>1.6 Competitive creator program</span>
          </div>
          <div className="skin-creators__copy">
            <p className="eyebrow">Skin creators</p>
            <h2>Release your<br />skin with us.</h2>
            <p>If you create Counter-Strike 1.6 skins, release them with 1.6 Competitive and earn when players buy your work. To talk about publishing and revenue sharing, message us.</p>
            <a className="skin-creators__email" href="mailto:16competitive@protonmail.com"><span>16competitive@protonmail.com</span><Arrow /></a>
          </div>
        </div>
      </section>

      <section className="download-panel" id="download"><div className="shell download-panel__grid">
        <div><p className="eyebrow">Ready?</p><h2>Get in<br />the game.</h2></div>
        <div className="download-options">
          <Link href="/16competitive/download/windows"><span><b>Windows</b><small>64-bit · .exe installer</small></span><Arrow /></Link>
          <LinuxDownloadLink><span><b>Linux</b><small>Choose your architecture · AppImage</small></span><Arrow /></LinuxDownloadLink>
        </div>
        <div className="linux-downloads" id="linux-downloads">
          <div className="linux-downloads__heading"><strong>Linux AppImage</strong><span>Choose your device architecture</span></div>
          <div className="linux-downloads__options">
            <Link href="/16competitive/download/linux?arch=x64"><b>x64</b><small>Intel / AMD 64-bit</small></Link>
            <Link href="/16competitive/download/linux?arch=arm64"><b>ARM64</b><small>Asahi · Modern ARM</small></Link>
          </div>
        </div>
        <p className="download-note">The platform links always resolve to the newest published release, even when versioned filenames change.</p>
      </div></section>
      <div className="back-strip"><div className="shell"><Link href="/">← More from Papamo Software</Link><span>Software by Papamo</span></div></div>
      <SiteFooter showValveNotice />
    </main>
  );
}
