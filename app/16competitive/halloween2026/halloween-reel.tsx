import Image from "next/image";
import type { Locale } from "../i18n";
import styles from "./halloween.module.css";

const credits: Record<Locale, string> = {
  en: "Models by", id: "Model oleh", ru: "Модели от", vi: "Mô hình bởi",
  th: "โมเดลโดย", tl: "Mga modelo ni", hi: "मॉडल निर्माता", ja: "モデル制作", pt: "Modelos por", es: "Modelos de",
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
        poster="/images/16competitive/halloween2026/poster-animated-title.jpg"
        aria-label="Halloween 2026 — 1.6 Competitive"
      >
        <source src="/images/16competitive/halloween2026/halloween2026-animated-title.mp4" type="video/mp4" />
      </video>
      <figcaption className={styles.credit}>
        <span>{credits[locale]}</span>
        <a href="https://gamebanana.com/members/2090158" target="_blank" rel="noopener noreferrer">
          <Image
            src="/images/16competitive/halloween2026/apognosis.png"
            alt="Apognosis"
            width={760}
            height={228}
            sizes="180px"
          />
        </a>
      </figcaption>
    </figure>
  );
}
