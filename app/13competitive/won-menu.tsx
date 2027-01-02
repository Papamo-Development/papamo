"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { liveMatchesCopy } from "../16competitive/live-matches-copy";
import { mapPicture, useLiveMatches, watchUrl, type Game } from "../16competitive/use-live-matches";
import type { Locale } from "../16competitive/i18n";
import type { Cs13Copy } from "./copy";
import styles from "./cs13.module.css";

const DISCORD = "https://discord.gg/uZwKyf2EHp";

/** Rows of buttons.webp, each drawn three times like the game's btns_main.bmp: resting, focused, pressed. */
const BUTTONS = {
  console: [0, "Console"],
  configuration: [1, "Configuration"],
  play: [2, "Play CS 1.3"],
  watch: [3, "Watch Live"],
  discord: [4, "Join Discord"],
  about: [5, "About"],
  quit: [6, "Quit"],
  done: [7, "Done"],
  windows: [8, "Windows"],
  linux: [9, "Linux"],
  linuxArm: [10, "Linux ARM"],
} as const;

/** Rows of buttons-wide.webp, for labels longer than the game's buttons. */
const WIDE_BUTTONS = {
  playWeb: [0, "Play on Web"],
  downloadWindows: [1, "Download Windows"],
  downloadLinux: [2, "Download Linux"],
  downloadOther: [3, "Download Other Platforms"],
} as const;

type ButtonName = keyof typeof BUTTONS | keyof typeof WIDE_BUTTONS;

/** Each page sits behind the address's hash, so the browser's Back button closes it. */
const PAGES: Record<string, "play" | "platforms" | "live" | "about"> = {
  "#play": "play",
  "#platforms": "platforms",
  "#live": "live",
  "#about": "about",
  // Sections of the earlier page.
  "#download": "play",
  "#watch-live": "live",
};

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener("hashchange", onChange);
    window.removeEventListener("popstate", onChange);
  };
};

type Sound = "open" | "back" | "select" | "hover" | "deny";
const sounds = new Map<Sound, HTMLAudioElement>();

/** The game's own launch_*.wav files. */
function playSound(name: Sound) {
  let audio = sounds.get(name);
  if (!audio) {
    audio = new Audio(`/images/13competitive/${name}.wav`);
    audio.volume = name === "hover" ? 0.25 : 0.5;
    sounds.set(name, audio);
  }
  audio.currentTime = 0;
  // Browsers block sound until the first click or key press; the menu works the same without it.
  void audio.play().catch(() => {});
}

/** Touch screens have no hover, so only a mouse plays it. */
const hoverSound = (event: PointerEvent) => { if (event.pointerType === "mouse") playSound("hover"); };

function MenuButton({ name, href, hint, sound, external }: {
  name: ButtonName;
  /** Without an address the button is disabled. */
  href?: string;
  hint?: ReactNode;
  sound?: Sound;
  external?: boolean;
}) {
  const wide = name in WIDE_BUTTONS;
  const [row, label] = { ...BUTTONS, ...WIDE_BUTTONS }[name];
  const content = (
    <>
      <span className={wide ? `${styles.label} ${styles.wide}` : styles.label} style={{ "--row": row * 3 } as CSSProperties} aria-hidden="true" />
      <span className="sr-only">{label}</span>
      {hint && <span className={styles.hint}>{hint}</span>}
    </>
  );
  if (!href) return <span className={styles.button} role="link" aria-disabled="true" onClick={() => playSound("deny")}>{content}</span>;
  return (
    <a className={styles.button} href={href} onPointerEnter={hoverSound} onClick={() => sound && playSound(sound)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      {content}
    </a>
  );
}

function Page({ open, header, title, from, back = "#", children }: {
  open: boolean;
  /** Row of headers.webp. */
  header: number;
  title: string;
  /** Height of the menu button the header grows out of, in menu units. */
  from: number;
  /** Where Done leads: the menu, or the page this one was opened from. */
  back?: string;
  children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (open) heading.current?.focus({ preventScroll: true }); }, [open]);
  return (
    <section className={styles.screen} hidden={!open} aria-label={title}>
      <h2 ref={heading} tabIndex={-1} className={styles.header} style={{ "--header": header, "--from": from } as CSSProperties}>
        <span className="sr-only">{title}</span>
      </h2>
      <div className={styles.body}>{children}</div>
      <div className={styles.done}><MenuButton name="done" href={back} sound="back" /></div>
    </section>
  );
}

/** Live matches and replays as the game's server list, with a picture of the chosen one beside it. */
function MatchList({ locale }: { locale: Locale }) {
  const copy = liveMatchesCopy[locale];
  const { live, finished, loaded, failed, revision } = useLiveMatches("cs13");
  const [chosenId, setChosenId] = useState<string>();
  const openOnTap = useRef(true);
  if (!live.length && !finished.length) return <p role="status">{failed ? copy.failed : loaded ? copy.empty : copy.loading}</p>;
  const mode = (row: Game) => (row.mode === "unrated" ? copy.unrated : row.mode.replace(/^cs13_/, ""));
  const rows = [
    ...live.map((row) => ({ row, status: copy.live, isLive: true, score: "", href: watchUrl(row), action: copy.watch, picture: `${row.feedUrl}/shot?at=${revision}` })),
    ...finished.map((row) => ({
      row, status: copy.replay, isLive: false,
      score: row.score ? `${row.score.teamA}–${row.score.teamB}` : "",
      href: watchUrl(row, row.topPlayer), action: copy.watchReplay,
      picture: `${row.feedUrl}/shot`,
    })),
  ];
  const chosen = rows.find(({ row }) => row.id === chosenId) ?? rows[0];
  return (
    <div className={styles.browser}>
      <ul className={styles.matches}>
        {rows.map(({ row, status, isLive, score, href, action }) => (
          <li key={row.id}>
            <a href={href} target="_blank" rel="noopener noreferrer" title={action} data-chosen={row.id === chosen.row.id || undefined}
              onPointerEnter={(event) => { if (event.pointerType === "mouse") { setChosenId(row.id); playSound("hover"); } }}
              // A finger cannot point first, so its first tap shows the picture and the next one opens the match.
              onPointerDown={(event) => { openOnTap.current = event.pointerType === "mouse" || row.id === chosen.row.id; }}
              onKeyDown={() => { openOnTap.current = true; }}
              onFocus={() => setChosenId(row.id)}
              onClick={(event) => {
                playSound("select");
                if (!openOnTap.current) { event.preventDefault(); setChosenId(row.id); }
              }}>
              <span className={isLive ? styles.live : undefined}>{status}</span>
              <b>{row.map}</b>
              <span>{mode(row)}</span>
              <span>{score}</span>
            </a>
          </li>
        ))}
      </ul>
      <a className={styles.preview} href={chosen.href} target="_blank" rel="noopener noreferrer" onClick={() => playSound("select")}>
        <span className={styles.picture}>
          {/* A new image for each match, so one that failed does not hide the next. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={chosen.row.id} src={chosen.picture} alt="" width="640" height="360"
            onLoad={(event) => { event.currentTarget.style.opacity = "1"; }}
            onError={(event) => mapPicture(event.currentTarget, chosen.row.map)} />
        </span>
        <b>{chosen.row.map} {chosen.score}</b>
        <span>{mode(chosen.row)} · {chosen.row.region.toUpperCase()}</span>
        <span className={styles.open}>{chosen.action}</span>
      </a>
    </div>
  );
}

export function WonMenu({ locale, copy, platform, downloads, webPlay, details, language, about }: {
  locale: Locale;
  copy: Cs13Copy;
  /** The visitor's system, whose download the Play page offers first. */
  platform: "windows" | "linux" | "linuxArm" | "other";
  downloads: { windows: string; linux: string; linuxArm: string };
  webPlay: string;
  details: { windows: string; linux: string; linuxArm: string };
  language: ReactNode;
  about: ReactNode;
}) {
  const page = PAGES[useSyncExternalStore(subscribe, () => window.location.hash, () => "")];

  const stage = useRef<HTMLDivElement>(null);
  const opened = useRef(page);

  // Closing a page returns to the button that opened it. Done can hold the same address, so it is left out.
  useEffect(() => {
    if (opened.current) {
      stage.current?.querySelector<HTMLElement>(`section:not([hidden]) a[href="#${opened.current}"]:not(.${styles.done} a)`)?.focus({ preventScroll: true });
    }
    opened.current = page;
  }, [page]);

  // The game's menus move with the arrow keys and close with Escape.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && page) {
        playSound("back");
        window.location.hash = page === "platforms" ? "play" : "";
        return;
      }
      const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
      // Arrow keys keep changing the language and scrolling the text of About.
      if (!step || page === "about" || (event.target as HTMLElement).closest("select")) return;
      const links = [...stage.current!.querySelectorAll<HTMLAnchorElement>(`section:not([hidden]) :is(a.${styles.button}, li a)`)];
      if (!links.length) return;
      event.preventDefault();
      const at = links.indexOf(document.activeElement as HTMLAnchorElement);
      links[at < 0 ? (step > 0 ? 0 : links.length - 1) : (at + step + links.length) % links.length].focus();
      playSound("hover");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [page]);

  return (
    <main className={styles.page} lang={locale} onDragStart={(event) => event.preventDefault()}>
      <div ref={stage} className={styles.stage} data-page={page}>
        <h1 className="sr-only">1.3 Competitive</h1>
        <div className={styles.language}>{language}</div>
        <div className={styles.window}>
          <span className={styles.minimize} aria-hidden="true" />
          <Link className={styles.close} href="/" aria-label="papamo.dev" />
        </div>

        <section className={styles.screen} hidden={!!page} aria-label="1.3 Competitive">
          <Link className={styles.powered} href={`/16competitive?lang=${locale}`}>{copy.poweredBy[0]}1.6 Competitive{copy.poweredBy[1]}</Link>
          <nav className={styles.menu} aria-label="1.3 Competitive">
            <MenuButton name="console" />
            <MenuButton name="configuration" hint={copy.menu.configuration} />
            <MenuButton name="play" href="#play" sound="open" hint={copy.menu.play} />
            <MenuButton name="watch" href="#live" sound="open" hint={copy.menu.watch} />
            <MenuButton name="discord" href={DISCORD} external sound="select" hint={copy.menu.discord} />
            <MenuButton name="about" href="#about" sound="open" hint={copy.menu.about} />
            <MenuButton name="quit" hint={copy.menu.quit} />
          </nav>
          <span className={styles.version} aria-hidden="true">v45/1.1.0.8</span>
        </section>

        <Page open={page === "play"} header={0} title="Play CS" from={335}>
          <div className={styles.list}>
            <MenuButton name="playWeb" href={webPlay} external sound="select" hint={copy.webPlay} />
            {platform === "linux" || platform === "linuxArm"
              ? <MenuButton name="downloadLinux" href={downloads[platform]} sound="select" hint={details[platform]} />
              : <MenuButton name="downloadWindows" href={downloads.windows} sound="select" hint={details.windows} />}
            <MenuButton name="downloadOther" href="#platforms" sound="open" hint="Windows · Linux · Linux ARM" />
          </div>
          <div className={styles.text}>
            <p>{copy.requirement}</p>
            {platform === "other" && <p>{copy.platformNote}</p>}
            <p>{copy.haveLauncher}</p>
          </div>
        </Page>

        <Page open={page === "platforms"} header={3} title="Platforms" from={186} back="#play">
          <div className={styles.list}>
            <MenuButton name="windows" href={downloads.windows} sound="select" hint={details.windows} />
            <MenuButton name="linux" href={downloads.linux} sound="select" hint={details.linux} />
            <MenuButton name="linuxArm" href={downloads.linuxArm} sound="select" hint={details.linuxArm} />
          </div>
          <p className={styles.text}>{copy.platformNote}</p>
        </Page>

        <Page open={page === "live"} header={1} title="Watch Live" from={363}>
          <p className={styles.detail}>{liveMatchesCopy[locale].detail}</p>
          {page === "live" && <MatchList locale={locale} />}
        </Page>

        <Page open={page === "about"} header={2} title="About" from={419}>
          <div className={`${styles.text} ${styles.scroll}`} tabIndex={0} role="region" aria-label="About">{about}</div>
        </Page>
      </div>
    </main>
  );
}
