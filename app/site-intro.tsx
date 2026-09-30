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
      <div className="papamo-intro__brand">
        <div>PAPA<span>MO</span></div>
        <span className="papamo-intro__games">GAMES</span>
      </div>
    </div>
  );
}
