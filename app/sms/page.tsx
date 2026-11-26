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
      <h1><Image src="/images/psms/logo.svg" width={448} height={128} alt="pSMS" priority unoptimized style={{ width: "100%", height: "auto" }} /></h1>
      <div><h2>Your message archive.</h2>
        <p>Save incoming iPhone messages to a computer you control. The shortcut encrypts each message before sending it. pSMS stores it in a local SQLite database.</p>
        <Link className="text-link" href="/docs/papamo-sms">Set up your first archive <ArrowUpRight size={18} /></Link>
      </div>
    </section>
    <section className="shell sms-downloads" aria-labelledby="downloads">
      <h2 id="downloads">Download pSMS</h2>
      <ul>{downloads.map(([os, architecture, asset]) => <li key={asset}>
        <a href={repo + "/releases/latest/download/psms-" + asset}><span><strong>{os}</strong> {architecture}</span><Download aria-hidden="true" size={20}/></a>
      </li>)}</ul>
      <p>Extract the archive, keep the two executables together, and run <code>psms init</code>. On Windows PowerShell, run <code>.\psms.exe init</code>.</p>
      <div className="sms-links"><a href={repo + "/releases"}>Release notes</a><a href={repo + "/releases/latest/download/SHA256SUMS"}>SHA-256 checksums</a><a href={repo}>Source on GitHub</a><Link href="/docs/papamo-sms#sync-two-psms-archives">Sync two archives</Link></div>
    </section>
    <SiteFooter />
  </main>;
}
