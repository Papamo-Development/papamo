import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Download } from "lucide-react";
import { SiteHeader, SiteFooter } from "../site-chrome";

const repo = "https://github.com/keenplify/psms";
const downloads = [
  ["Windows", "64-bit", "windows-x64.zip"],
  ["macOS", "Apple silicon", "macos-arm64.tar.gz"],
  ["macOS", "Intel", "macos-intel.tar.gz"],
  ["Linux", "x86-64", "linux-x64.tar.gz"],
  ["Linux", "ARM64", "linux-arm64.tar.gz"],
];
export const metadata: Metadata = {
  title: "pSMS downloads",
  description: "Download Papamo SMS for Windows, macOS and Linux. Archive encrypted iPhone messages in SQLite and optionally sync between your own servers.",
  alternates: { canonical: "/sms" },
  openGraph: { title: "pSMS — Papamo Software", url: "/sms", description: "An encrypted SMS archive you can host yourself." },
};

export default function SmsPage() {
  return <main className="sms-page">
    <SiteHeader dark />
    <section className="shell sms-intro">
      <h1><Image src="/images/psms/logo.svg" width={420} height={128} alt="pSMS" priority unoptimized /></h1>
      <div className="sms-intro-copy">
        <h2>Your message archive.</h2>
        <p>Save incoming iPhone messages to your own computer. The shortcut encrypts each message before sending it to your SQLite archive.</p>
        <div className="sms-actions"><a className="sms-primary" href="#downloads">Download pSMS <Download size={19} aria-hidden="true" /></a>
          <Link href="/docs/papamo-sms">Setup guide <ArrowUpRight size={17} aria-hidden="true" /></Link></div>
      </div>
    </section>
    <section className="sms-download-band" aria-labelledby="downloads">
      <div className="shell sms-downloads">
        <div className="sms-install">
          <h2 id="downloads">Downloads</h2>
          <p>Choose your platform and extract both executables into the same folder.</p>
          <details><summary>Start your archive</summary>
            <p>In that folder, open a terminal and run:</p><pre><code>psms init</code></pre>
            <p>In Windows PowerShell, use <code>.\psms.exe init</code>.</p>
          </details>
        </div>
        <ul>{downloads.map(([os, architecture, asset]) => <li key={asset}>
          <a href={repo + "/releases/latest/download/psms-" + asset} aria-label={`Download pSMS for ${os} ${architecture}`}>
            <strong>{os}</strong><span>{architecture}</span><Download aria-hidden="true" size={20}/>
          </a>
        </li>)}</ul>
        <div className="sms-links"><a href={repo + "/releases"}>Release notes</a><a href={repo + "/releases/latest/download/SHA256SUMS"}>SHA-256 checksums</a><a href={repo}>Source on GitHub</a><Link href="/docs/papamo-sms#sync-two-psms-archives">Sync two archives</Link></div>
      </div>
    </section>
    <SiteFooter />
  </main>;
}
