"use client";

import { useEffect, useState } from "react";

const INTRO_SEEN_KEY = "papamo-intro-seen";

export function SiteIntro() {
  const [showIntro, setShowIntro] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem(INTRO_SEEN_KEY)) return;

    sessionStorage.setItem(INTRO_SEEN_KEY, "1");
    setShowIntro(true);
  }, []);

  if (!showIntro) return null;

  return (
    <div className="papamo-intro" aria-hidden="true">
      <div className="papamo-intro__brand">PAPA<span>MO</span></div>
      <div className="papamo-intro__roller">
        <span>THEBEST</span>
        <span>GAMES</span>
        <span>TRENDING</span>
        <span>SOFTWARE</span>
      </div>
    </div>
  );
}
