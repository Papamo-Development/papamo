"use client";

import { usePathname } from "next/navigation";

export function SiteIntro() {
  const pathname = usePathname();

  return (
    <div className="papamo-intro" key={pathname} aria-hidden="true">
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
