import type { Metadata } from "next";
import { Download } from "lucide-react";
import { SiteFooter, SiteHeader } from "../site-chrome";
import styles from "./page.module.css";

const repo = "https://github.com/keenplify/pNextClient";
const files = "/downloads/nextclient/";
const packageVersion = "1.0.0";
// The Linux packages fetch their game files from the 1.6 Competitive download servers. Set this
// once that archive (tools/nextclient-installer/base_linux.go) is hosted there.
const linuxPublished = false;

// The Windows installer is an asset of the newest pNextClient release; this link follows it.
const windowsInstaller = repo + "/releases/latest/download/CounterStrike-pNextClient-Setup.exe";

const downloads: { os: string; kind: string; file: string; published: boolean; url?: string }[] = [
  { os: "Windows", kind: "Setup wizard", file: "CounterStrike-pNextClient-Setup.exe", published: true, url: windowsInstaller },
  { os: "Linux", kind: "x86-64 · DEB", file: `pnextclient_${packageVersion}_amd64.deb`, published: linuxPublished },
  { os: "Linux", kind: "x86-64 · RPM", file: `pnextclient-${packageVersion}-1.x86_64.rpm`, published: linuxPublished },
];

const description =
  "pNextClient is the 1.6 Competitive build of NextClient for Counter-Strike 1.6, with a CS2-style crosshair, an advanced radar and widescreen fixes. Installers for Windows and Linux.";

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
        <p>pNextClient is a client based on <a className={styles.link} href="https://github.com/CS-NextClient/NextClient">NextClient</a>, built for 1.6 Competitive. It runs the classic game on Windows and Linux and adds a CS2-style crosshair, an advanced radar and widescreen fixes.</p>
        <p className="sms-platforms">You need Steam running, signed in to an account that owns Counter-Strike 1.6.</p>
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
          <li>Downloads the stock Counter-Strike 1.6 game files (the <code>steam_legacy</code> build, about 340 MB) from the 1.6 Competitive download servers.</li>
          <li>Downloads the latest pNextClient release from GitHub and lays it over those files.</li>
          <li>Checks both downloads against their SHA-256 before unpacking anything.</li>
          <li>Installs into a folder you choose, outside Steam&rsquo;s folders. Steam&rsquo;s copy of the game is not changed.</li>
          <li>Adds a <strong>Counter Strike</strong> shortcut to your desktop and Start menu.</li>
          <li>Checks for a newer pNextClient release each time you start the game from that shortcut, and updates first.</li>
        </ul>
        <p>An existing <code>config.cfg</code> is never read, changed or removed. On Windows, uninstall it from Installed apps; your settings, maps and demos stay in the folder.</p>
      </div>
    </section>

    <section className={`shell ${styles.columns}`} aria-labelledby="requirements">
      <div>
        <h2 id="requirements">Requirements</h2>
        <h3>All systems</h3>
        <ul>
          <li>A purchased copy of Counter-Strike 1.6 on Steam.</li>
          <li>The Steam client running and signed in while you play.</li>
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
          <li>32-bit C++ runtime libraries: <code>libstdc++</code> with <code>GLIBCXX_3.4.32</code> or later, and <code>libgcc</code>. The packages depend on these.</li>
          <li>Steam installed and running, with <strong>Steam Linux Runtime 1.0 (scout)</strong> installed from the Tools section of your Steam library.</li>
          <li>32-bit OpenGL drivers for your graphics card.</li>
        </ul>
        <p>glibc 2.43 means a recent distribution, such as Fedora 44 or Ubuntu 26.04. On Debian and Ubuntu, enable 32-bit packages first with <code>sudo dpkg --add-architecture i386 &amp;&amp; sudo apt update</code>.</p>
        <p>Starting the game through the scout runtime has been verified on one Fedora 44 machine so far.</p>
      </div>
    </section>

    <section className={`shell ${styles.notice}`} aria-labelledby="anticheat">
      <h2 id="anticheat">Anti-cheat notice</h2>
      <p>pNextClient changes the game client. We make no claim that it is compatible with VAC or with any other anti-cheat, and it has not been approved by Valve.</p>
      <p>The NextClient project warns that installing it into the game folder Steam manages risks a VAC ban. The installer keeps pNextClient in a separate folder for that reason. Do not copy its files into Steam&rsquo;s folder.</p>
      <p>Some antivirus engines flag NextClient files, because the client hooks engine functions while the game runs. The project <a className={styles.link} href={repo + "/blob/main/docs/reporting-av-false-positives.md"}>documents these detections</a>. Use it on servers you trust, at your own risk.</p>
    </section>

    <section className="sms-download-band" aria-labelledby="downloads">
      <div className="shell sms-downloads">
        <div className="sms-install">
          <h2 id="downloads">Download pNextClient</h2>
          <p>Each installer fetches the game files and the latest pNextClient release on first run.</p>
          <details><summary>Install and run on Linux</summary>
            <p>Debian and Ubuntu:</p><pre><code>sudo apt install ./pnextclient_{packageVersion}_amd64.deb</code></pre>
            <p>Fedora:</p><pre><code>sudo dnf install ./pnextclient-{packageVersion}-1.x86_64.rpm</code></pre>
            <p>Then start it from your applications menu, or run:</p><pre><code>pnextclient</code></pre>
          </details>
        </div>
        <ul id="packages">{downloads.map(({ os, kind, file, published, url }) => <li key={file}>
          {published
            ? <a href={url ?? files + file} download aria-label={`Download pNextClient for ${os} ${kind}`}><strong>{os}</strong><span>{kind}</span><Download aria-hidden="true" size={20} /></a>
            : <div className={styles.pending}><strong>{os}</strong><span>{kind}</span><span>Not available yet</span></div>}
        </li>)}</ul>
        <div className="sms-links"><a href={repo + "/releases"}>pNextClient releases</a><a href={repo + "#readme"}>README</a><a href="/16competitive">1.6 Competitive</a></div>
      </div>
    </section>
    <SiteFooter showValveNotice />
  </main>;
}
