import type { Metadata } from "next";
import Image from "next/image";
import { Download } from "lucide-react";
import { SiteFooter, SiteHeader } from "../site-chrome";
import { CopyCommand } from "./copy-command";
import styles from "./page.module.css";

const repo = "https://github.com/keenplify/pNextClient";
// public/nextclient-linux.sh. It detects the distribution, installs the 32-bit libraries and sets the game up.
const linuxScript = "/nextclient-linux.sh";
const linuxCommand = "curl -fsSL https://www.papamo.dev/nextclient-linux.sh | sh";

// The Windows installer is an asset of the newest pNextClient release; this link follows it.
const windowsInstaller = repo + "/releases/latest/download/CounterStrike-pNextClient-Setup.exe";

const downloads: { os: string; kind: string; url: string; download: boolean }[] = [
  { os: "Windows", kind: "Setup wizard", url: windowsInstaller, download: true },
  { os: "Linux", kind: "Install script", url: linuxScript, download: false },
];

const docs = "/docs/nextclient";

const screenshots: { file: string; alt: string; caption: string }[] = [
  { file: "in-game", alt: "de_dust2 in pNextClient with a round textured radar and a green circle crosshair", caption: "Advanced radar and custom crosshair in a match" },
  { file: "crosshair-settings", alt: "The crosshair settings tab with a live preview, presets and a CS:GO / CS2 code field", caption: "Crosshair settings with a live preview and CS2 code import" },
  { file: "radar-settings", alt: "The HUD radar settings window with scale, opacity and map rendering options", caption: "Radar settings: scale, rotation, map rendering, player names" },
];

const description =
  "pNextClient is a bleeding-edge NextClient release for Counter-Strike 1.6: the latest NextClient with the 1.6 Competitive upgrades, including a CS2-style crosshair, an advanced radar and widescreen fixes. Installers for Windows and Linux.";

export const metadata: Metadata = {
  title: "pNextClient — NextClient for Counter-Strike 1.6",
  description,
  alternates: { canonical: "/nextclient" },
  openGraph: { type: "website", siteName: "Papamo Software", title: "pNextClient — NextClient for Counter-Strike 1.6", url: "/nextclient", description },
};

export default function NextClientPage() {
  return <main className="sms-page">
    <SiteHeader dark githubUrl={repo} />
    <section className="shell sms-intro">
      <h1 className={styles.name}>pNextClient</h1>
      <div className="sms-intro-copy">
        <h2>Counter-Strike 1.6 with a newer client.</h2>
        <p><a className={styles.link} href="https://github.com/CS-NextClient/NextClient">NextClient</a> is a Counter-Strike 1.6 modification that adds new features for players and for AMX Mod X server developers.</p>
        <p>pNextClient is its bleeding-edge build, with upgrades made for 1.6 Competitive.</p>
        <div className="sms-actions"><a className="sms-primary" href="#downloads">Download <Download size={17} aria-hidden="true" /></a><a href={repo}>Source on GitHub</a></div>
      </div>
    </section>

    <section className={`shell ${styles.shots}`} aria-label="Screenshots">
      {screenshots.map(({ file, alt, caption }, index) => <figure key={file} className={index === 0 ? styles.wide : undefined}>
        <Image src={`/images/nextclient/${file}.webp`} alt={alt} width={1920} height={1080} sizes={index === 0 ? "(max-width: 1200px) 100vw, 1200px" : "(max-width: 700px) 100vw, 600px"} priority={index === 0} />
        <figcaption>{caption}</figcaption>
      </figure>)}
    </section>

    <section className={`shell ${styles.columns}`} aria-labelledby="features">
      <div>
        <h2 id="features">What it adds</h2>
        <ul>
          <li>CS2-style crosshair. Paste a CS:GO or CS2 code to import yours.</li>
          <li>Advanced radar with generated maps and a full-map view.</li>
          <li>Field of view fix for 16:9 screens.</li>
          <li>Viewmodel position, bob, sway and weapon inspecting.</li>
        </ul>
      </div>
      <div>
        <h2 id="notes">Before you install</h2>
        <ul>
          <li>It follows NextClient&rsquo;s newest development code, so expect rough edges.</li>
          <li>It changes the game client. We make no claim that it is compatible with VAC or any other anti-cheat.</li>
          <li>The Windows installer is not code-signed, so SmartScreen may warn.</li>
        </ul>
        <p><a className={styles.link} href={docs}>Requirements, what the installer does and the full notice →</a></p>
      </div>
    </section>

    <section className="sms-download-band" aria-labelledby="downloads">
      <div className="shell sms-downloads">
        <div className="sms-install">
          <h2 id="downloads">Download pNextClient</h2>
          <p>On Linux, run this in a terminal as your normal user:</p>
          <CopyCommand command={linuxCommand} />
        </div>
        <ul id="packages">{downloads.map(({ os, kind, url, download }) => <li key={os}>
          <a href={url} download={download || undefined} aria-label={`pNextClient for ${os}: ${kind}`}><strong>{os}</strong><span>{kind}</span><Download aria-hidden="true" size={20} /></a>
        </li>)}</ul>
        <div className="sms-links"><a href={docs}>Docs</a><a href={repo + "/releases"}>pNextClient releases</a><a href={repo + "#readme"}>README</a><a href="/16competitive">1.6 Competitive</a></div>
      </div>
    </section>
    <SiteFooter showValveNotice />
  </main>;
}
