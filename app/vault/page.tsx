import { DownloadButton } from "../sms/download-button";
import { PlansSection, loadPlans } from "../sms/plans";
import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Download } from "lucide-react";
import { SiteHeader, SiteFooter } from "../site-chrome";
import { CopyCode } from "./copy-code";
import VaultMotion from "./vault-motion";
import "../scrollcraft.css";
import "./vault.css";

const repo = "https://github.com/Papamo-Development/pvault";
const downloads = [
  ["Windows", "64-bit installer", "windows-x64-setup.exe"],
  ["macOS", "Apple Silicon · installer", "macos-arm64.dmg"],
  ["Windows", "Portable ZIP", "windows-x64.zip"],
  ["Linux", "x86-64 · DEB", "linux-x64.deb"],
  ["Linux", "x86-64 · RPM", "linux-x64.rpm"],
  ["Linux", "x86-64 · tar.gz", "linux-x64.tar.gz"],
  ["Linux", "ARM64 · DEB", "linux-arm64.deb"],
  ["Linux", "ARM64 · RPM", "linux-arm64.rpm"],
  ["Linux", "ARM64 · tar.gz", "linux-arm64.tar.gz"],
  ["macOS", "Apple Silicon · tar.gz", "macos-arm64.tar.gz"],
];
const kept = ["Groups", "Key files", "Attachments", "Entry history", "Custom fields", "Authenticator codes", "Recycle bin"];
const screenshots = ["pvault/vault.webp", "psms/inbox-web.webp", "psms/inbox-phone.webp"];
const description = "Keep passwords, sign-in codes and texts in one open-source vault, encrypted with your key. Open it in any browser and bring your KeePass file.";
export const metadata: Metadata = {
  title: "pVault — Passwords, codes and texts in one vault",
  description,
  keywords: ["pVault", "password manager", "KeePassXC alternative", "KDBX", "KeePass web", "Rust password manager", "password breach check", "pSMS", "encrypted SMS", "self-hosted authenticator vault", "TOTP sync", "SMS inbox", "read texts on computer", "iPhone SMS to browser", "OTP autofill", "self-hosted SMS archive", "SMS webhook", "Mac Messages reply"],
  alternates: { canonical: "/vault" },
  openGraph: { type: "website", siteName: "Papamo Software", title: "pVault — Passwords, codes and texts in one vault", url: "/vault", description },
  twitter: { card: "summary_large_image", title: "pVault — Passwords, codes and texts in one vault", description },
  appleWebApp: { title: "pVault" },
};
const structured = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "pVault",
  alternateName: ["pSMS", "Papamo SMS"],
  applicationCategory: "SecurityApplication",
  operatingSystem: "Web, macOS, Windows, Linux, iOS, Android",
  description,
  url: "https://www.papamo.dev/vault",
  image: "https://www.papamo.dev/vault/opengraph-image",
  screenshot: screenshots.map((file) => "https://www.papamo.dev/images/" + file),
  downloadUrl: repo + "/releases/latest",
  license: repo + "/blob/main/LICENSE",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: { "@type": "Organization", name: "Papamo Software", url: "https://www.papamo.dev" },
};

export const revalidate = 300;
export default async function VaultPage() {
  const plans = await loadPlans();
  return <main className="sms-page vp-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
    <VaultMotion />
    <noscript><style>{".vp-page [data-sc-in]{opacity:1!important;transform:none!important}"}</style></noscript>
    {/* The mark is a vault door. Scrolling turns its handle, swings it open and lets the app out. */}
    <div className="vp-open" data-sc-act="pin" data-sc-span="3.6"><div className="vp-open__stage" data-sc-stage>
    <div className="vp-hero" data-door-copy>
      <SiteHeader dark githubUrl={repo} />
      <section className="shell vp-hero__copy">
        <div className="vp-hero__title">
          <h1>Passwords, codes and texts. <span>One vault.</span></h1>
          <p className="vp-mark"><Image src="/vault/icon.svg" width={256} height={256} alt="" priority unoptimized data-door-slot /><span>pVault</span></p>
        </div>
        <div className="vp-hero__offer">
          <p>Encrypted with your key, and ready in any browser. Already use KeePass? Bring your file.</p>
          <div className="vp-actions">
            <Link className="vp-button" href="/login?product=pvault">Open pVault <ArrowUpRight size={19} aria-hidden="true" /></Link>
            <a href={repo}>View the source</a>
          </div>
        </div>
      </section>
    </div>
    <div className="shell vp-stage" data-door-room>
      <div className="vp-stage__intro">
        <h2>All your logins, in one place.</h2>
        <p>pVault is a password manager that opens in your browser. Search your vault, copy a password or get a sign-in code.</p>
      </div>
      <picture>
        <source media="(max-width:700px)" srcSet="/images/pvault/vault-phone.webp" width={800} height={1280} />
        <img src="/images/pvault/vault.webp" width={2480} height={1720} fetchPriority="high" alt="A KeePass file, Personal.kdbx, open in pVault with its groups, logins and the selected login’s details" />
      </picture>
    </div>
    <div className="vp-door" data-door aria-hidden="true">
      <span className="vp-door__rim" />
      <span className="vp-door__hinge" /><span className="vp-door__hinge" />
      <span className="vp-door__leaf" data-door-leaf><Image src="/images/pvault/handle.svg" width={546} height={546} alt="" unoptimized data-door-handle /></span>
    </div>
    </div></div>
    <section className="shell vp-file" data-sc-act="flow" aria-labelledby="kdbx">
      <div data-sc-in>
        <h2 id="kdbx">Bring your KeePass file.</h2>
        <p>pVault reads KDBX 3.1, 4.0 and 4.1, and exports your vault whenever you like.</p>
        <p className="vp-note">A Rust remake of KeePassXC. Independent, not affiliated.</p>
      </div>
      <ul aria-label="What pVault keeps from your KeePass file">{kept.map((item, i) => <li key={item} style={{ "--i": i } as CSSProperties}>{item}</li>)}</ul>
    </section>
    <section className="vp-health" aria-labelledby="password-health">
      <div className="shell">
        <div data-sc-in>
          <h2 id="password-health">Know which passwords to change.</h2>
          <p>pVault finds weak and reused passwords on your device. To check for leaks, it sends <a href="https://haveibeenpwned.com/Passwords">Have I Been Pwned</a> only the first five characters of each password’s hash.</p>
        </div>
        <div className="vp-scan" data-sc-act="flow">
          <picture>
            <source media="(max-width:700px)" srcSet="/images/pvault/health-before-phone.webp" width={800} height={770} />
            <img src="/images/pvault/health-before.webp" width={2480} height={1104} loading="lazy" alt="" />
          </picture>
          <picture>
            <source media="(max-width:700px)" srcSet="/images/pvault/health-phone.webp" width={800} height={770} />
            <img src="/images/pvault/health.webp" width={2480} height={1104} loading="lazy" alt="pVault listing three weak passwords, with two reused ones counted beside them" />
          </picture>
          <span className="vp-scan__line" aria-hidden="true" />
        </div>
      </div>
    </section>
    <section className="shell vp-rust" data-sc-act="flow" aria-labelledby="rust">
      <div data-sc-in>
        <h2 id="rust">One Rust engine.</h2>
        <p>It runs in your browser as WebAssembly, and natively in the desktop app. You can also build the command line tool from source.</p>
      </div>
      <figure>
        <CopyCode lines={["git clone " + repo, "cd pvault", "cargo run --locked --bin pvault -- create demo.kdbx"]} />
        <figcaption>Creates a new KDBX vault.</figcaption>
      </figure>
    </section>
    <section className="shell vp-texts" data-sc-act="flow" aria-labelledby="sms-shots">
      <div data-sc-in>
        <h2 id="sms-shots">Your texts, sealed too.</h2>
        <p>Your phone encrypts each text before sending it to pVault. Read them in any browser, and let pAutofill fill the codes.</p>
        <div className="vp-actions"><Link href="/docs/sms">Connect a phone</Link><Link href="/autofill">Get pAutofill</Link></div>
      </div>
      <Image className="vp-texts__web" src="/images/pvault/inbox-laptop.webp" width={1800} height={1098} alt="Text conversations in pVault on a laptop" unoptimized />
      <Image className="vp-texts__phone" src="/images/pvault/inbox-hand.webp" width={1200} height={1439} alt="The same conversations on a phone held in one hand" unoptimized />
    </section>
    <PlansSection plans={plans} />
    <section className="sms-download-band" aria-labelledby="downloads">
      <div className="shell sms-downloads">
        <div className="sms-install">
          <h2 id="downloads">Host it yourself</h2>
          <p>Open your KeePass file in the desktop app, and keep your texts and authenticators on your own computer or server. The app installs as pSMS.</p>
          <DownloadButton className="sms-primary" fallback="#packages" />
          <details><summary>Open it for the first time</summary>
            <p>Open pSMS and choose “Open Database…” for your KeePass file, or “Create Database” to start a new one.</p>
            <p>If your Mac blocks it, go to System Settings, then Privacy &amp; Security, and choose “Open Anyway”.</p>
            <p>From a ZIP or tar.gz, open a terminal in its folder and run:</p><pre><code>./psms desktop</code></pre>
            <p>In Windows PowerShell, use <code>.\psms.exe desktop</code>.</p>
          </details>
        </div>
        <ul id="packages">{downloads.map(([os, architecture, asset]) => <li key={asset}>
          <a href={repo + "/releases/latest/download/pvault-" + asset} aria-label={`Download pVault for ${os} ${architecture}`}>
            <strong>{os}</strong><span>{architecture}</span><Download aria-hidden="true" size={20}/>
          </a>
        </li>)}</ul>
        <div className="sms-links"><Link href="/docs/sms/storage">Database setup</Link><Link href="/docs/sms/mcp">Connect Claude or Codex</Link><a href={repo + "/releases"}>Release notes</a><a href={repo + "/releases/latest/download/SHA256SUMS"}>SHA-256 checksums</a><a href={repo + "/blob/main/LICENSE"}>AGPL-3.0 license</a><Link href="/docs/sms/api">REST API</Link><Link href="/docs/sms/webhooks">Webhooks</Link><Link href="/docs/sms/sync">Sync two archives</Link></div>
      </div>
    </section>
    <SiteFooter />
  </main>;
}
