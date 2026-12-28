"use client";
import { useEffect, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import type { LiveMatchesCopy } from './live-matches-copy';
import styles from './live-matches.module.css';
const API = 'https://16competitive.papamo.dev';
const UUID = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
type Game = { id: string; map: string; mode: string; region: string; feedUrl: string };
export default function LiveMatchesCards({ game, copy }: { game: 'cs16' | 'cs13'; copy: LiveMatchesCopy }) {
  const [games, setGames] = useState<Game[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    let running = false;
    const refresh = async () => {
      if (running || document.hidden) return;
      running = true;
      try {
        const response = await fetch(`${API}/live-watch`, { credentials: 'omit', signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]) });
        if (!response.ok) throw new Error('unavailable');
        const body = await response.json();
        if (!Array.isArray(body.games)) throw new Error('invalid list');
        const rows = body.games.filter((row: Game) => {
          if (!row || !UUID.test(row.id) || typeof row.map !== 'string' || typeof row.mode !== 'string' || typeof row.region !== 'string') return false;
          try {
            const url = new URL(row.feedUrl);
            return url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash &&
              (url.hostname === '16competitive.papamo.dev' || url.hostname.endsWith('.16competitive.papamo.dev')) &&
              url.pathname === `/live-watch/${row.id}` && row.mode.startsWith('cs13_') === (game === 'cs13');
          } catch { return false; }
        }).slice(0, 3);
        if (!controller.signal.aborted) { setGames(rows); setFailed(false); setRevision(Date.now()); }
      } catch { if (!controller.signal.aborted) setFailed(true); }
      finally { running = false; }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 30000);
    const onVisible = () => { if (!document.hidden) void refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { controller.abort(); window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, [game]);
  if (!games?.length) return <p role="status">{failed ? copy.failed : games ? copy.empty : copy.loading}</p>;
  return <div className={styles.cards}>{games.map(row => <a key={row.id} className={styles.card}
    href={`${API}/pwa/live/${row.id}`} target="_blank" rel="noopener noreferrer" aria-label={`${copy.watch}: ${row.map}`}>
    <div className={styles.picture}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${row.feedUrl}/shot?at=${revision}`} alt="" loading="lazy" width="640" height="360" onLoad={event => { event.currentTarget.style.opacity = '1'; }} onError={event => { event.currentTarget.style.opacity = '0'; }} />
      <span className={styles.badge}>{copy.live}</span><Play aria-hidden size={32} className={styles.play} />
    </div>
    <div className={styles.cardText}><div><h3>{row.map}</h3><p><span className={styles.mode}>{row.mode === 'unrated' ? copy.unrated : row.mode.replace(/^cs13_/, '')}</span> · {row.region.toUpperCase()}</p></div><ArrowUpRight aria-hidden size={20} /></div>
    <span className={styles.watch}>{copy.watch}</span>
  </a>)}</div>;
}
