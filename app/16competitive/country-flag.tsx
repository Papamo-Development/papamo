"use client";

import { useSyncExternalStore } from "react";
import Flag from "react-world-flags";

const subscribe = () => () => {};
const mounted = () => true;
const server = () => false;

// The library lazy-loads SVGs. Keep the first client render identical to SSR.
export function CountryFlag({ code, alt }: { code: string; alt: string }) {
  const isMounted = useSyncExternalStore(subscribe, mounted, server);
  return isMounted
    ? <Flag code={code} className="leaderboard-player__flag" alt={alt} />
    : <span className="leaderboard-player__flag" aria-hidden="true" />;
}
