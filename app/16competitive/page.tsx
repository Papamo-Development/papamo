import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { SiteFooter, SiteHeader } from "../site-chrome";

export const metadata: Metadata = {
  title: "1.6 Competitive",
  description: "Classic aim. Modern competition. A matchmaking launcher for Counter-Strike 1.6 on Windows and Linux.",
  alternates: { canonical: "/16competitive" },
  openGraph: { url: "https://papamo.dev/16competitive" },
  twitter: { card: "summary_large_image" },
};
const Arrow = () => <span aria-hidden="true">↗</span>;

type LeaderboardEntry = {
  rank: number;
  username: string;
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

async function LeaderboardTable() {
  const leaderboard = await getLeaderboard();

  if (!leaderboard) {
    return <p className="leaderboard-error">Leaderboard is temporarily unavailable. Please check back soon.</p>;
  }

  return (
    <div className="leaderboard-table" role="table" aria-label="Top MMR leaderboard">
      <div className="leaderboard-table__head" role="row">
        <span role="columnheader">Rank</span><span role="columnheader">Player</span><span role="columnheader">MMR</span>
      </div>
      {leaderboard.entries.map((entry) => (
        <div className="leaderboard-table__row" role="row" key={`${entry.rank}-${entry.username}`}>
          <strong role="cell">#{entry.rank}</strong><span role="cell">{entry.username}</span><b role="cell">{entry.mmr.toLocaleString()}</b>
        </div>
      ))}
    </div>
  );
}

function LeaderboardFallback() {
  return <p className="leaderboard-loading">Loading the leaderboard…</p>;
}

export default function CompetitivePage() {
  return (
    <main className="product-page">
      <section className="product-hero">
        <Image src="/images/16competitive/dust.jpg" alt="A classic desert combat arena" fill priority sizes="100vw" className="product-hero__bg" />
        <div className="product-hero__overlay" /><SiteHeader />
        <div className="shell product-hero__content">
          <div className="product-lockup"><strong>1.6</strong><span>COMPETITIVE</span></div>
          <p className="eyebrow eyebrow--light">1.6 Competitive by Papamo</p>
          <h1>Classic aim.<br />Modern competition.</h1>
          <p>A modern matchmaking launcher for Counter-Strike 1.6. Find your squad, customize your loadout, and get into the action.</p>
          <div className="product-actions"><Link className="button button--gold" href="/16competitive/download/windows">Download for Windows <Arrow /></Link><Link className="button button--ghost" href="/16competitive/download/linux">Linux AppImage <Arrow /></Link></div>
          <p className="requirement">Free download · Counter-Strike 1.6 required</p>
        </div>
      </section>

      <section className="product-intro"><div className="shell product-intro__grid">
        <p className="eyebrow">Built for the 1.6 player</p>
        <div><h2>The old feeling.<br />A better front door.</h2><p>Keep the movement, the recoil, and the maps you know. Add a clean way to find matches, bring a party, track your history, and manage your loadout.</p></div>
        <div className="product-stats"><div><strong>5v5</strong><span>Competitive play</span></div><div><strong>2</strong><span>Desktop platforms</span></div><div><strong>1.6</strong><span>Still undefeated</span></div></div>
      </div></section>

      <section className="leaderboard"><div className="shell leaderboard__grid">
        <div><p className="eyebrow eyebrow--blue">Top players</p><h2>Climb the<br />ladder.</h2></div>
        <div><p>See the ten highest-rated players in 1.6 Competitive. Your next match could put you on the board.</p><Suspense fallback={<LeaderboardFallback />}><LeaderboardTable /></Suspense></div>
      </div></section>

      <section className="product-showcase product-showcase--blue"><div className="shell showcase-grid">
        <div className="showcase-copy"><span className="feature-number">01</span><p className="eyebrow">Squad up</p><h2>From lobby<br />to server.</h2><p>Create a party, invite players by username, and follow every step from queue to match found to connect.</p></div>
        <div className="app-frame"><div className="app-frame__bar"><i /><i /><i /><span>1.6 Competitive</span></div><Image src="/images/16competitive/lobby.png" alt="1.6 Competitive lobby and party interface" width={1920} height={1048} sizes="(max-width: 900px) 94vw, 64vw" /></div>
      </div></section>

      <section className="product-showcase product-showcase--dark"><div className="shell showcase-grid showcase-grid--reverse">
        <div className="showcase-copy"><span className="feature-number">02</span><p className="eyebrow eyebrow--blue">Make it yours</p><h2>Bring your<br />own style.</h2><p>Browse your collection and equip weapon skins for Terrorist or Counter-Terrorist loadouts before you connect.</p></div>
        <div className="app-frame app-frame--dark"><div className="app-frame__bar"><i /><i /><i /><span>Loadout</span></div><Image src="/images/16competitive/skins.png" alt="Weapon loadout and skins interface" width={1920} height={935} sizes="(max-width: 900px) 94vw, 64vw" /></div>
      </div></section>

      <section className="download-panel" id="download"><div className="shell download-panel__grid">
        <div><p className="eyebrow">Ready?</p><h2>Get in<br />the game.</h2></div>
        <div className="download-options">
          <Link href="/16competitive/download/windows"><span><b>Windows</b><small>64-bit · .exe installer</small></span><Arrow /></Link>
          <Link href="/16competitive/download/linux"><span><b>Linux</b><small>64-bit · AppImage</small></span><Arrow /></Link>
        </div>
        <p className="download-note">The platform links always resolve to the newest published release, even when versioned filenames change.</p>
      </div></section>
      <div className="back-strip"><div className="shell"><Link href="/">← More from Papamo Software</Link><span>Software by Papamo</span></div></div>
      <SiteFooter />
    </main>
  );
}
