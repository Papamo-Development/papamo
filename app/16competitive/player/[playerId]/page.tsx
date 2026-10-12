import type { Metadata } from "next";
import Link from "next/link";
import Flag from "react-world-flags";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SiteFooter, SiteHeader } from "../../../site-chrome";

type PlayerProfile = {
  id: string;
  username: string;
  mmr: number;
  flagCountryCode: string | null;
  wins: number;
  losses: number;
  kills: number;
  deaths: number;
  assists: number;
  createdAt: string;
};

async function getPlayer(playerId: string): Promise<PlayerProfile | null> {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(playerId)) {
    return null;
  }

  try {
    const response = await fetch(
      `https://16competitive.papamo.dev/profile/public/players/${playerId}`,
      { next: { revalidate: 300 } },
    );
    if (!response.ok) return null;
    const body = (await response.json()) as { player?: PlayerProfile };
    return body.player ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ playerId: string }>;
}): Promise<Metadata> {
  const { playerId } = await params;
  const player = await getPlayer(playerId);
  return {
    title: player ? `${player.username} · 1.6 Competitive` : "Player · 1.6 Competitive",
    robots: { index: false, follow: true },
  };
}

export default async function CompetitivePlayerPage({
  params,
}: {
  params: Promise<{ playerId: string }>;
}) {
  const { playerId } = await params;
  const player = await getPlayer(playerId);
  if (!player) notFound();

  const matches = player.wins + player.losses;
  const winRate = matches > 0 ? Math.round((player.wins / matches) * 100) : 0;

  return (
    <main className="player-profile-page">
      <style>{`
        .player-profile-page { min-height:100vh; background:#090c10; color:#f4f6f8; }
        .player-profile-shell { width:min(1120px,calc(100% - 40px)); margin:0 auto; padding:150px 0 110px; }
        .player-profile-back { display:inline-flex; align-items:center; gap:7px; color:#8f99a5; font-family:var(--font-sans); font-size:12px; font-weight:700; letter-spacing:.08em; text-decoration:none; text-transform:uppercase; }
        .player-profile-back:hover { color:#fff; }
        .player-profile-card { margin-top:28px; overflow:hidden; border:1px solid #29313a; background:#11161d; }
        .player-profile-header { display:flex; align-items:center; gap:18px; padding:34px; border-bottom:1px solid #29313a; background:linear-gradient(110deg,rgba(34,184,244,.11),transparent 55%); }
        .player-profile-flag { width:48px; height:36px; flex:none; border-radius:3px; object-fit:cover; }
        .player-profile-kicker { margin:0 0 8px; color:#22b8f4; font-family:var(--font-sans); font-size:11px; font-weight:800; letter-spacing:.15em; text-transform:uppercase; }
        .player-profile-header h1 { margin:0; font-size:clamp(38px,7vw,72px); line-height:.9; letter-spacing:-.055em; }
        .player-profile-stats { display:grid; grid-template-columns:repeat(5,1fr); }
        .player-profile-stat { padding:26px; border-right:1px solid #29313a; }
        .player-profile-stat:last-child { border-right:0; }
        .player-profile-stat span { display:block; color:#7f8995; font-family:var(--font-sans); font-size:10px; font-weight:800; letter-spacing:.12em; text-transform:uppercase; }
        .player-profile-stat strong { display:block; margin-top:8px; font-size:28px; }
        .player-profile-since { margin:0; padding:18px 26px; border-top:1px solid #29313a; color:#7f8995; font-family:var(--font-sans); font-size:12px; }
        @media(max-width:720px) { .player-profile-stats { grid-template-columns:repeat(2,1fr); } .player-profile-stat { border-bottom:1px solid #29313a; } }
      `}</style>
      <SiteHeader />
      <div className="player-profile-shell">
        <Link className="player-profile-back" href="/16competitive"><ArrowLeft aria-hidden="true" size={15} strokeWidth={2.2} />Back to leaderboard</Link>
        <section className="player-profile-card">
          <header className="player-profile-header">
            {player.flagCountryCode ? (
              <Flag
                code={player.flagCountryCode}
                className="player-profile-flag"
                alt={`${player.flagCountryCode} flag`}
              />
            ) : null}
            <div>
              <p className="player-profile-kicker">Player profile</p>
              <h1>{player.username}</h1>
            </div>
          </header>
          <div className="player-profile-stats">
            <div className="player-profile-stat"><span>MMR</span><strong>{player.mmr.toLocaleString()}</strong></div>
            <div className="player-profile-stat"><span>Wins</span><strong>{player.wins}</strong></div>
            <div className="player-profile-stat"><span>Losses</span><strong>{player.losses}</strong></div>
            <div className="player-profile-stat"><span>Win rate</span><strong>{winRate}%</strong></div>
            <div className="player-profile-stat"><span>K / A / D</span><strong>{player.kills} / {player.assists} / {player.deaths}</strong></div>
          </div>
          <p className="player-profile-since">
            Playing since {new Date(player.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
          </p>
        </section>
      </div>
      <SiteFooter showValveNotice />
    </main>
  );
}
