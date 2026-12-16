import { DownloadButton } from "../sms/download-button";
import { PlansSection, loadPlans } from "../sms/plans";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Download } from "lucide-react";
import { SiteHeader, SiteFooter } from "../site-chrome";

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
const shots: [string, number, number, string][] = [
  ["inbox-web.webp", 2400, 1520, "Your inbox in any browser at papamo.dev"],
  ["inbox-mac.webp", 1800, 1304, "pSMS for Mac, replying through Messages"],
  ["inbox-phone.webp", 780, 1560, "On your phone"],
];
const description = "Keep passwords, texts and authenticator accounts encrypted with your own key. Try free password health checks in the pVault desktop preview.";
export const metadata: Metadata = {
  title: "pVault — Encrypted passwords, texts and authenticators",
  description,
  keywords: ["pVault", "password manager", "password breach check", "pSMS", "encrypted SMS", "self-hosted authenticator vault", "TOTP sync", "SMS inbox", "read texts on computer", "iPhone SMS to browser", "OTP autofill", "self-hosted SMS archive", "SMS webhook", "Mac Messages reply"],
  alternates: { canonical: "/vault" },
  openGraph: { type: "website", siteName: "Papamo Software", title: "pVault — Encrypted passwords, texts and authenticators", url: "/vault", description },
  twitter: { card: "summary_large_image", title: "pVault — Encrypted passwords, texts and authenticators", description },
  appleWebApp: { title: "pVault" },
};
const structured = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "pVault",
  alternateName: ["pSMS", "Papamo SMS"],
  applicationCategory: "CommunicationApplication",
  operatingSystem: "Web, macOS, Windows, Linux, iOS, Android",
  description,
  url: "https://www.papamo.dev/vault",
  image: "https://www.papamo.dev/vault/opengraph-image",
  screenshot: shots.map(([file]) => "https://www.papamo.dev/images/psms/" + file),
  downloadUrl: repo + "/releases/latest",
  license: repo + "/blob/main/LICENSE",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: { "@type": "Organization", name: "Papamo Software", url: "https://www.papamo.dev" },
};

export const revalidate = 300;
export default async function SmsPage() {
  const plans = await loadPlans();
  return <main className="sms-page">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />
    <SiteHeader dark githubUrl={repo} />
    <section className="shell sms-intro">
      <h1 className="vault-wordmark"><Image src="/vault/icon.svg" width={128} height={128} alt="" priority unoptimized />pVault</h1>
      <div className="sms-intro-copy">
        <h2>Your passwords, texts and authenticators, sealed with your key.</h2>
        <p>Read your texts in a browser and fill verification codes with pAutofill. In the desktop preview, you can also sync passwords for free and see which ones need changing.</p>
        <p className="sms-platforms">Your pSMS recovery words unlock all three in the desktop preview.</p>
        <div className="sms-actions"><Link className="sms-primary" href="/login?product=pvault">Open pVault <ArrowUpRight size={17} aria-hidden="true" /></Link>
          <a href="#password-health">Check password health</a><Link href="/docs/sms">Setup guide <ArrowUpRight size={17} aria-hidden="true" /></Link><a href="#downloads">Self-host pVault</a></div>
      </div>
    </section>
    <section className="shell sms-autofill" aria-labelledby="password-health">
      <div>
        <h2 id="password-health">Which passwords should you change first?</h2>
        <p>In the desktop preview, open <strong>Passwords → Password health</strong>. pVault flags weak and reused passwords on your device. Choose <strong>Check for breaches</strong> to see which passwords have appeared in known leaks.</p>
        <p>pVault sends <a href="https://haveibeenpwned.com/Passwords">Have I Been Pwned</a> only the first five characters of each password hash. The match happens on your device. A match alone can’t tell you which account was breached.</p>
      </div>
      <div className="sms-event-example">
        <strong>Free</strong>
        <p>Sync passwords across devices and run a breach check whenever you like. Local vaults can run checks too.</p>
        <strong>Papamo Plus</strong>
        <p>Turn on daily checks while your vault is unlocked. See new exposures in the app and review your last 30 checks in encrypted history on this device.</p>
        <div className="sms-actions"><a className="sms-primary" href="#plans">Compare plans <ArrowUpRight size={16} aria-hidden="true" /></a></div>
      </div>
    </section>
    <section className="shell sms-autofill" aria-labelledby="autofill">
      <div><h2 id="autofill">Your code, right where you need it.</h2>
        <p>Focus a verification field on a site you’ve enabled. When a matching SMS arrives, click the sender’s suggestion to fill the code.</p>
        <div className="sms-actions"><Link className="sms-primary" href="/autofill">Get pAutofill <ArrowUpRight size={16} aria-hidden="true" /></Link><Link href="/docs/sms/autofill">SMS setup guide</Link></div>
      </div>
      <a className="sms-preview" href="/images/pautofill/01-fill-a-code.png"><Image src="/images/pautofill/01-fill-a-code.png" width={1280} height={800} alt="A text message code and an authenticator code suggested under a verification field" unoptimized /></a>
    </section>
    <section className="shell sms-autofill" aria-labelledby="vault">
      <div><h2 id="vault">Keep your authenticators in your own vault.</h2>
        <p>Connect pAutofill to your self-hosted pVault and your authenticator accounts sync to it, in the browser extension and the desktop app. Each one is encrypted on your device before it leaves, so your server only ever stores ciphertext. No Papamo account needed, and no limit on how many you keep.</p>
        <div className="sms-actions"><a className="sms-primary" href="#downloads">Self-host pVault <ArrowUpRight size={16} aria-hidden="true" /></a><Link href="/autofill">Get pAutofill</Link></div>
      </div>
      <a className="sms-preview" href="/images/pautofill/03-authenticator.png"><Image src="/images/pautofill/03-authenticator.png" width={1280} height={800} alt="Authenticator accounts in the pAutofill extension, synced with pVault" unoptimized /></a>
    </section>
    <section className="shell sms-autofill" aria-labelledby="sms-events">
      <div><h2 id="sms-events">Start a workflow when a text arrives.</h2>
        <p>Waiting for a supplier to text that an order is ready? Your self-hosted archive can notify your service by webhook. Use the message ID to fetch the encrypted SMS through the HTTP API, then decrypt it on your trusted system and check the sender before updating the order.</p>
        <div className="sms-actions"><Link href="/docs/sms/api">API and webhook guide <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
      </div>
      <div className="sms-event-example"><strong>Incoming webhook</strong><pre><code>{JSON.stringify({event:"message.created",message_id:"9c01aafa-3530-49b3-b96a-3970da8a3cbe",delivery_id:42},null,2)}</code></pre><strong>Retrieve the message</strong><pre><code>GET /v1/messages/&#123;message_id&#125;</code></pre></div>
    </section>
    <section className="shell sms-gallery" aria-labelledby="sms-shots">
      <h2 id="sms-shots">Your texts, wherever you are.</h2>
      <p>The same encrypted inbox in your browser, in the desktop app and on your phone, with contact names and photos. Add pSMS for Mac to reply from any of them: your Mac sends each reply through Messages.</p>
      <div className="sms-shots">
        {shots.map(([file, width, height, caption]) => <figure key={file} className={"sms-shot-" + file.slice(6, -5)}>
          <a className="sms-preview" href={"/images/psms/" + file}><Image src={"/images/psms/" + file} width={width} height={height} alt={caption} unoptimized /></a>
          <figcaption>{caption}</figcaption>
        </figure>)}
      </div>
    </section>
    <PlansSection plans={plans} />
    <section className="sms-download-band" aria-labelledby="downloads">
      <div className="shell sms-downloads">
        <div className="sms-install">
          <h2 id="downloads">Self-host pVault</h2>
          <p>Run the open-source vault on your own computer or server for your texts and authenticators. Choose an installer or a portable archive.</p>
          <DownloadButton className="sms-primary" fallback="#packages" />
          <details><summary>Start your archive</summary>
            <p>In that folder, open a terminal and run:</p><pre><code>psms init</code></pre>
            <p>In Windows PowerShell, use <code>.\psms.exe init</code>.</p>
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
