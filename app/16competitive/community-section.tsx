import { ArrowUpRight } from "lucide-react";
import type { CompetitiveCopy } from "./i18n";
import styles from "./community-section.module.css";

export function CommunitySection({ copy }: { copy: CompetitiveCopy["community"] }) {
  return (
    <section className={styles.section} id="community" aria-labelledby="community-title">
      <div className={`shell ${styles.grid}`}>
        <div className={styles.copy}>
          <p className="eyebrow eyebrow--blue">{copy.eyebrow}</p>
          <h2 id="community-title">{copy.headlineTop}<br />{copy.headlineBottom}</h2>
          <p className={styles.description}>{copy.description}</p>
          <div className={styles.actions}>
            <a
              className={styles.join}
              href="https://discord.gg/uZwKyf2EHp"
              target="_blank"
              rel="noopener noreferrer"
            >
              {copy.join}
              <ArrowUpRight aria-hidden="true" size={16} strokeWidth={2.4} />
            </a>
            <a
              className={`${styles.join} ${styles.steam}`}
              href="https://s.team/chat/On6y2sJ9"
              target="_blank"
              rel="noopener noreferrer"
            >
              {copy.joinSteam}
              <ArrowUpRight aria-hidden="true" size={16} strokeWidth={2.4} />
            </a>
          </div>
        </div>
        <iframe
          className={styles.widget}
          src="https://discord.com/widget?id=1552032752562339981&theme=dark"
          title={copy.widgetTitle}
          width={350}
          height={500}
          loading="lazy"
          sandbox="allow-popups allow-popups-to-escape-sandbox allow-same-origin allow-scripts"
        />
      </div>
    </section>
  );
}
