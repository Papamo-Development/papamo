"use client";

import { useEffect, useRef } from "react";

export function LobbyHeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const resume = () => {
      const video = videoRef.current;
      if (!video || document.visibilityState !== "visible" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (video.paused) void video.play().catch(() => {});
    };

    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pageshow", resume);
    window.addEventListener("focus", resume);
    resume();

    return () => {
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("pageshow", resume);
      window.removeEventListener("focus", resume);
    };
  }, []);

  return (
    <video ref={videoRef} className="product-hero__video" autoPlay loop muted playsInline preload="metadata" poster="/images/16competitive/five-player-lobby.png" aria-hidden="true">
      <source src="/images/16competitive/five-player-lobby-smooth.mp4" type="video/mp4" />
      <source src="/images/16competitive/five-player-lobby.webm?v=60fps" type="video/webm" />
    </video>
  );
}
