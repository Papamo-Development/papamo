import type { Locale } from "../i18n";
import styles from "./halloween.module.css";

const credits: Record<Locale, string> = {
  en: "Models by", id: "Model oleh", ru: "Модели от", vi: "Mô hình bởi",
  th: "โมเดลโดย", tl: "Mga modelo ni", hi: "मॉडल निर्माता", ja: "モデル制作", pt: "Modelos por",
};

export function HalloweenReel({ locale }: { locale: Locale }) {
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
      <figcaption>{credits[locale]} <strong>Woodenman</strong></figcaption>
    </figure>
  );
}
