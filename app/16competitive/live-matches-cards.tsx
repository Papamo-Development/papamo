"use client";
import { ArrowUpRight, Play } from 'lucide-react';
import type { LiveMatchesCopy } from './live-matches-copy';
import { API, useLiveMatches, watchUrl, type Game } from './use-live-matches';
import styles from './live-matches.module.css';

/** A match nobody watched has no picture of its own: its card shows the map instead, when the service has one. */
function mapPicture(image: HTMLImageElement, map: string): void {
  const fallback = `${API}/partners/map-preview/${encodeURIComponent(map.toLowerCase())}`;
  if (image.src === fallback || !/^[a-z0-9_-]{1,48}$/i.test(map)) { image.style.opacity = '0'; return; }
  image.src = fallback;
}

export default function LiveMatchesCards({ game, copy }: { game: 'cs16' | 'cs13'; copy: LiveMatchesCopy }) {
  const { live, finished, loaded, failed, revision } = useLiveMatches(game);
  if (!live.length && !finished.length) return <p role="status">{failed ? copy.failed : loaded ? copy.empty : copy.loading}</p>;
  const mode = (row: Game) => row.mode === 'unrated' ? copy.unrated : row.mode.replace(/^cs13_/, '');
  return <div className={styles.cards}>
    {live.map(row => <a key={row.id} className={styles.card}
      href={watchUrl(row)} target="_blank" rel="noopener noreferrer" aria-label={`${copy.watch}: ${row.map}`}>
      <div className={styles.picture}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`${row.feedUrl}/shot?at=${revision}`} alt="" loading="lazy" width="640" height="360" onLoad={event => { event.currentTarget.style.opacity = '1'; }} onError={event => { event.currentTarget.style.opacity = '0'; }} />
        <span className={styles.badge}>{copy.live}</span><Play aria-hidden size={32} className={styles.play} />
      </div>
      <div className={styles.cardText}><div><h3>{row.map}</h3><p><span className={styles.mode}>{mode(row)}</span> · {row.region.toUpperCase()}</p></div><ArrowUpRight aria-hidden size={20} /></div>
      <span className={styles.watch}>{copy.watch}</span>
    </a>)}
    {finished.map(row => <a key={row.id} className={styles.card}
      href={watchUrl(row, row.topPlayer)} target="_blank" rel="noopener noreferrer" aria-label={`${copy.watchReplay}: ${row.map}`}>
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
