import styles from "./halloween.module.css";

export function HalloweenReel() {
  return (
    <figure className={styles.reel}>
      <video
        controls
        muted
        loop
        playsInline
        preload="none"
        width={720}
        height={1280}
        poster="/images/16competitive/halloween2026/poster.jpg"
        aria-label="Halloween 2026 — 1.6 Competitive"
      >
        <source src="/images/16competitive/halloween2026/halloween2026.mp4" type="video/mp4" />
      </video>
    </figure>
  );
}
