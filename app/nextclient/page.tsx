import type { Metadata } from "next";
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

const description =
  "pNextClient is a non-Steam Counter-Strike 1.6 client: the latest NextClient with the 1.6 Competitive upgrades, including a CS2-style crosshair, an advanced radar and widescreen fixes. It runs without the Steam client thanks to a bundled emulator. Installers for Windows and Linux.";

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
        <h2>Counter-Strike 1.6 with a newer client — no Steam required.</h2>
        <p>pNextClient is a bleeding-edge <a className={styles.link} href="https://github.com/CS-NextClient/NextClient">NextClient</a> release. We take the latest NextClient, add the 1.6 Competitive upgrades and publish it. It runs the classic game on Windows and Linux and adds a CS2-style crosshair, an advanced radar and widescreen fixes.</p>
        <p>Bleeding edge means it follows NextClient&rsquo;s newest development code, ahead of its stable releases, so expect rough edges.</p>
        <p className="sms-platforms">Steam is not required to play: a bundled Steam API emulator starts the game without the Steam client. With Steam running you keep your real identity, avatars and VAC access.</p>
        <div className="sms-actions"><a className="sms-primary" href="#downloads">Download <Download size={17} aria-hidden="true" /></a><a href={repo}>Source on GitHub</a></div>
      </div>
    </section>

    <section className={`shell ${styles.columns}`} aria-labelledby="features">
      <div>
        <h2 id="features">What it adds</h2>
        <ul>
          <li>A CS2-style crosshair mode. Paste a CS:GO or CS2 share code to import yours.</li>
          <li>An advanced radar with generated maps, player names and a full-map view.</li>
          <li>A field of view fix for 16:9 screens, with a separate setting for the weapon model.</li>
          <li>Viewmodel options: position, bob, sway and weapon inspecting.</li>
          <li>A richer kill feed, with icons for wallbangs, smoke kills and more on servers that send them.</li>
          <li>Protection from malicious commands sent by a server.</li>
        </ul>
        <p>The full list of features, console variables and commands is in the <a className={styles.link} href={repo + "#readme"}>project README</a>.</p>
      </div>
      <div>
        <h2 id="installer">What the installer does</h2>
        <ul>
          <li>Downloads the stock Counter-Strike 1.6 game files (the <code>steam_legacy</code> build, about 340 MB) from the 1.6 Competitive download servers. On Linux, when the servers do not have them, it copies your own Steam game instead.</li>
          <li>Downloads the latest pNextClient release from GitHub and lays it over those files.</li>
          <li>Checks both downloads against their SHA-256 before unpacking anything.</li>
          <li>Installs outside Steam&rsquo;s folders: a folder you choose on Windows, <code>~/.local/share/pnextclient</code> on Linux. Steam&rsquo;s copy of the game is not changed.</li>
          <li>Adds a shortcut: desktop and Start menu on Windows, the applications menu and a <code>pnextclient</code> command on Linux.</li>
          <li>On Windows, checks for a newer pNextClient release each time you start the game from that shortcut. On Linux, run <code>pnextclient --update</code>.</li>
        </ul>
        <p>An existing <code>config.cfg</code> is never read, changed or removed. On Windows, uninstall it from Installed apps; your settings, maps and demos stay in the folder.</p>
      </div>
    </section>

    <section className={`shell ${styles.columns}`} aria-labelledby="requirements">
      <div>
        <h2 id="requirements">Requirements</h2>
        <h3>All systems</h3>
        <ul>
          <li>A purchased copy of Counter-Strike 1.6 on Steam (the installers fetch the stock game files; the license remains Steam&rsquo;s).</li>
          <li>No Steam client required. Without Steam the bundled emulator takes over and the game starts normally; emulated play cannot join VAC-secured servers.</li>
          <li>About 1.3 GB of free disk space during setup.</li>
          <li>For the advanced radar: OpenGL 2.1 with framebuffer object support.</li>
        </ul>
        <h3>Windows</h3>
        <ul>
          <li>64-bit Windows 10 or later.</li>
          <li>The installer is not code-signed, so Windows SmartScreen may warn before it runs.</li>
        </ul>
      </div>
      <div>
        <h3 className={styles.first}>Linux</h3>
        <ul>
          <li>x86-64 Linux that can run 32-bit programs, with 32-bit glibc 2.43 or later.</li>
          <li>32-bit C++ runtime libraries: <code>libstdc++</code> with <code>GLIBCXX_3.4.32</code> or later, and <code>libgcc</code>. The install script installs these for you.</li>
          <li>Steam installed with <strong>Steam Linux Runtime 1.0 (scout)</strong> from the Tools section of your Steam library; it provides the runtime libraries the game needs. The Steam client itself does not have to run.</li>
          <li>32-bit OpenGL drivers for your graphics card. The script installs Mesa; NVIDIA&rsquo;s 32-bit libraries come from your driver packages.</li>
        </ul>
        <p>glibc 2.43 means a recent distribution, such as Fedora 44, Ubuntu 26.04 or an up-to-date Arch. The script recognises Fedora, Debian, Ubuntu, Arch and openSUSE and their derivatives, and asks for <code>sudo</code> only when a package is missing. Flatpak Steam is not supported.</p>
        <p>Starting the game through the scout runtime has been verified on one Fedora 44 machine so far.</p>
      </div>
    </section>

    <section className={`shell ${styles.notice}`} aria-labelledby="anticheat">
      <h2 id="anticheat">Anti-cheat notice</h2>
      <p>pNextClient changes the game client. We make no claim that it is compatible with VAC or with any other anti-cheat, and it has not been approved by Valve.</p>
      <p>Playing without Steam uses an emulated Steam API: the game starts, but there are no real authentication tickets, so VAC-secured servers reject the connection. Only servers that do not enforce VAC accept emulated players.</p>
      <p>The NextClient project warns that installing it into the game folder Steam manages risks a VAC ban. The installer keeps pNextClient in a separate folder for that reason. Do not copy its files into Steam&rsquo;s folder.</p>
      <p>Some antivirus engines flag NextClient files, because the client hooks engine functions while the game runs. The project <a className={styles.link} href={repo + "/blob/main/docs/reporting-av-false-positives.md"}>documents these detections</a>. Use it on servers you trust, at your own risk.</p>
    </section>

    <section className="sms-download-band" aria-labelledby="downloads">
      <div className="shell sms-downloads">
        <div className="sms-install">
          <h2 id="downloads">Download pNextClient</h2>
          <p>Each installer fetches the game files and the latest pNextClient release.</p>
          <p>On Linux, run this in a terminal as your normal user:</p>
          <CopyCommand command={linuxCommand} />
          <p>Then start it from your applications menu, or run <code>pnextclient</code>. You can <a className={styles.link} href={linuxScript}>read the script</a> first.</p>
        </div>
        <ul id="packages">{downloads.map(({ os, kind, url, download }) => <li key={os}>
          <a href={url} download={download || undefined} aria-label={`pNextClient for ${os}: ${kind}`}><strong>{os}</strong><span>{kind}</span><Download aria-hidden="true" size={20} /></a>
        </li>)}</ul>
        <div className="sms-links"><a href={repo + "/releases"}>pNextClient releases</a><a href={repo + "#readme"}>README</a><a href="/16competitive">1.6 Competitive</a></div>
      </div>
    </section>
    <SiteFooter showValveNotice />
  </main>;
}
