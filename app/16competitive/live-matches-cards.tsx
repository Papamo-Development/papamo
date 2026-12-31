"use client";
import { useEffect, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import type { LiveMatchesCopy } from './live-matches-copy';
import styles from './live-matches.module.css';
const API = 'https://16competitive.papamo.dev';
const UUID = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
/** How many cards the row holds: live matches first, then replays. */
const SHOWN = 6;
const LIVE_SHOWN = 3;
/** The replay list changes when a match ends, so it is read on every tenth refresh: five minutes. */
const REPLAY_EVERY = 10;
/** One request returns both games' matches; this many are read to fill one game's row. */
const REPLAY_PAGES = 3;
type Game = { id: string; map: string; mode: string; region: string; feedUrl: string };
type Replay = Game & { score: { teamA: number; teamB: number } | null; topPlayer: string | null };
type Options = { signal: AbortSignal };

/** A row of the service's list for this page's game, with its pictures on one of the service's own hosts. */
function listed(row: Game, game: 'cs16' | 'cs13'): boolean {
  if (!row || !UUID.test(row.id) || typeof row.map !== 'string' || typeof row.mode !== 'string' || typeof row.region !== 'string') return false;
  try {
    const url = new URL(row.feedUrl);
    return url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash &&
      (url.hostname === '16competitive.papamo.dev' || url.hostname.endsWith('.16competitive.papamo.dev')) &&
      url.pathname === `/live-watch/${row.id}` && row.mode.startsWith('cs13_') === (game === 'cs13');
  } catch { return false; }
}

/** A match nobody watched has no picture of its own: its card shows the map instead, when the service has one. */
function mapPicture(image: HTMLImageElement, map: string): void {
  const fallback = `${API}/partners/map-preview/${encodeURIComponent(map.toLowerCase())}`;
  if (image.src === fallback || !/^[a-z0-9_-]{1,48}$/i.test(map)) { image.style.opacity = '0'; return; }
  image.src = fallback;
}

const whole = (value: unknown): value is number => typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 999;

async function read(path: string, { signal }: Options): Promise<Record<string, unknown>> {
  const response = await fetch(`${API}${path}`, { credentials: 'omit', signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]) });
  if (!response.ok) throw new Error('unavailable');
  return response.json();
}

/** Finished matches of this game whose replay the service still holds, newest first. */
async function readReplays(game: 'cs16' | 'cs13', options: Options): Promise<Replay[]> {
  const replays: Replay[] = [];
  let before: string | null = null;
  for (let page = 0; page < REPLAY_PAGES && replays.length < SHOWN; page++) {
    const body: Record<string, unknown> = await read(`/live-watch/recent?limit=12${before ? `&before=${encodeURIComponent(before)}` : ''}`, options);
    if (!Array.isArray(body.games)) throw new Error('invalid list');
    for (const row of body.games as Replay[]) {
      if (!listed(row, game)) continue;
      const score = row.score && whole(row.score.teamA) && whole(row.score.teamB) ? { teamA: row.score.teamA, teamB: row.score.teamB } : null;
      replays.push({ ...row, score, topPlayer: typeof row.topPlayer === 'string' && row.topPlayer.length <= 64 ? row.topPlayer : null });
    }
    if (typeof body.next !== 'string') break;
    before = body.next;
  }
  return replays;
}

export default function LiveMatchesCards({ game, copy }: { game: 'cs16' | 'cs13'; copy: LiveMatchesCopy }) {
  const [games, setGames] = useState<Game[] | null>(null);
  const [replays, setReplays] = useState<Replay[]>([]);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let running = false;
    let turn = 0;
    const refresh = async () => {
      if (running || document.hidden) return;
      running = true;
      try {
        // Replays are an addition: without them the live matches still show.
        const older = turn++ % REPLAY_EVERY === 0 ? readReplays(game, options).catch(() => null) : null;
        const body = await read('/live-watch', options);
        if (!Array.isArray(body.games)) throw new Error('invalid list');
        const rows = (body.games as Game[]).filter(row => listed(row, game)).slice(0, LIVE_SHOWN);
        const found = await older;
        if (controller.signal.aborted) return;
        setGames(rows); setFailed(false); setRevision(Date.now());
        if (found) setReplays(found);
      } catch { if (!controller.signal.aborted) setFailed(true); }
      finally { running = false; }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 30000);
    const onVisible = () => { if (!document.hidden) void refresh(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { controller.abort(); window.clearInterval(timer); document.removeEventListener('visibilitychange', onVisible); };
  }, [game]);
  const live = games ?? [];
  // A match that just ended can be in both lists for a moment.
  const finished = replays.filter(replay => !live.some(row => row.id === replay.id)).slice(0, SHOWN - live.length);
  if (!live.length && !finished.length) return <p role="status">{failed ? copy.failed : games ? copy.empty : copy.loading}</p>;
  const mode = (row: Game) => row.mode === 'unrated' ? copy.unrated : row.mode.replace(/^cs13_/, '');
  return <div className={styles.cards}>
    {live.map(row => <a key={row.id} className={styles.card}
      href={`${API}/pwa/live/${row.id}`} target="_blank" rel="noopener noreferrer" aria-label={`${copy.watch}: ${row.map}`}>
      <div className={styles.picture}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${row.feedUrl}/shot?at=${revision}`} alt="" loading="lazy" width="640" height="360" onLoad={event => { event.currentTarget.style.opacity = '1'; }} onError={event => { event.currentTarget.style.opacity = '0'; }} />
        <span className={styles.badge}>{copy.live}</span><Play aria-hidden size={32} className={styles.play} />
      </div>
      <div className={styles.cardText}><div><h3>{row.map}</h3><p><span className={styles.mode}>{mode(row)}</span> · {row.region.toUpperCase()}</p></div><ArrowUpRight aria-hidden size={20} /></div>
      <span className={styles.watch}>{copy.watch}</span>
    </a>)}
    {/* The watch page opens a match that is over as its replay, from the top scorer's eyes. */}
    {finished.map(row => <a key={row.id} className={styles.card}
      href={`${API}/pwa/live/${row.id}${row.topPlayer ? `?player=${encodeURIComponent(row.topPlayer)}` : ''}`} target="_blank" rel="noopener noreferrer" aria-label={`${copy.watchReplay}: ${row.map}`}>
      <div className={styles.picture}>
        {/* A replay's picture stays the same, so it is not asked for again on a refresh. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${row.feedUrl}/shot`} alt="" loading="lazy" width="640" height="360" onLoad={event => { event.currentTarget.style.opacity = '1'; }} onError={event => mapPicture(event.currentTarget, row.map)} />
        <span className={`${styles.badge} ${styles.replay}`}>{copy.replay}</span><Play aria-hidden size={32} className={styles.play} />
      </div>
      <div className={styles.cardText}><div><h3>{row.map}{row.score && <span className={styles.score}>{row.score.teamA}–{row.score.teamB}</span>}</h3><p><span className={styles.mode}>{mode(row)}</span> · {row.region.toUpperCase()}</p></div><ArrowUpRight aria-hidden size={20} /></div>
      <span className={styles.watch}>{copy.watchReplay}</span>
    </a>)}
  </div>;
}
