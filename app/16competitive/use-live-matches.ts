"use client";
import { useEffect, useState } from 'react';
const API = 'https://16competitive.papamo.dev';
const UUID = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
/** How many cards the row holds: live matches first, then replays. */
const SHOWN = 6;
const LIVE_SHOWN = 3;
/** The replay list changes when a match ends, so it is read on every tenth refresh: five minutes. */
const REPLAY_EVERY = 10;
/** One request returns both games' matches; this many are read to fill one game's row. */
const REPLAY_PAGES = 3;
export type Game = { id: string; map: string; mode: string; region: string; feedUrl: string };
export type Replay = Game & { score: { teamA: number; teamB: number } | null; topPlayer: string | null };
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

/** The matches shown for one game: live first, then replays, refreshed while the page is visible. */
export function useLiveMatches(game: 'cs16' | 'cs13') {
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
  return { live, finished, loaded: games !== null, failed, revision };
}

/** The watch page opens a match that is over as its replay, from the top scorer's eyes. */
export const watchUrl = (row: Game, topPlayer?: string | null) =>
  `${API}/pwa/live/${row.id}${topPlayer ? `?player=${encodeURIComponent(topPlayer)}` : ''}`;

/** A match nobody watched has no picture of its own: its card shows the map instead, when the service has one. */
export function mapPicture(image: HTMLImageElement, map: string): void {
  const fallback = `${API}/partners/map-preview/${encodeURIComponent(map.toLowerCase())}`;
  if (image.src === fallback || !/^[a-z0-9_-]{1,48}$/i.test(map)) { image.style.opacity = '0'; return; }
  image.src = fallback;
}
