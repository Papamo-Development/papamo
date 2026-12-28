"use client";
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import type { Locale } from './i18n';
import { liveMatchesCopy } from './live-matches-copy';
import styles from './live-matches.module.css';
const LiveMatchesCards = dynamic(() => import('./live-matches-cards'));

/** Only the small section shell ships initially. The list and pictures wait until it is near view. */
export function LiveMatchesSection({ game, locale }: { game: 'cs16' | 'cs13'; locale: Locale }) {
  const root = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const copy = liveMatchesCopy[locale];
  useEffect(() => {
    if (!root.current) return;
    if (!('IntersectionObserver' in window)) { const timer = setTimeout(() => setVisible(true), 0); return () => clearTimeout(timer); }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { rootMargin: '200px' });
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);
  return <section ref={root} className={styles.section} aria-labelledby="live-matches-title" id="watch-live">
    <div className="shell">
      <p className="eyebrow eyebrow--blue">Counter-Strike {game === 'cs13' ? '1.3' : '1.6'}</p>
      <h2 id="live-matches-title" className={styles.title}>{copy.title}</h2>
      <p className={styles.detail}>{copy.detail}</p>
      <div className={styles.content}>
        {visible ? <LiveMatchesCards game={game} copy={copy} /> : <p role="status">{copy.loading}</p>}
      </div>
    </div>
  </section>;
}
