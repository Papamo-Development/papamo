import { DownloadButton } from "./download-button";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Download } from "lucide-react";
import { SiteHeader, SiteFooter } from "../site-chrome";

const repo = "https://github.com/keenplify/psms";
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
type Plan = { id: string; name: string; monthly_price_cents: number; price_label: string | null; perks: string[]; available: boolean };
// Plans come from the archive service, cached for five minutes and refreshed when an admin saves.
const fallbackPlans: Plan[] = [
  { id: "free", name: "Free", monthly_price_cents: 0, price_label: null, available: true, perks: ["Your latest 100 encrypted messages; the oldest unstarred ones make room for new texts", "Up to 3 phones", "Reply from anywhere with pSMS for Mac", "Contact cards, read status and stars", "Browser autofill for one-time codes", "100 API calls every 30 minutes"] },
  { id: "plus", name: "Plus", monthly_price_cents: 300, price_label: "Coming soon", available: false, perks: ["Unlimited messages, kept until you delete them", "Unlimited phones and Macs", "Unlimited API calls", "Webhooks when a text arrives", "Everything in Free"] },
  { id: "enterprise", name: "Enterprise", monthly_price_cents: 0, price_label: "Contact us", available: false, perks: ["Everything in Plus", "Team inboxes for shared numbers", "Custom retention and data residency", "Priority support"] },
];
async function loadPlans(): Promise<Plan[]> {
  try {
    const res = await fetch("https://na.sms.papamo.dev/free/v1/plans", { next: { revalidate: 300 } });
    if (!res.ok) return fallbackPlans;
    const { plans } = await res.json();
    return Array.isArray(plans) && plans.length ? plans : fallbackPlans;
  } catch {
    return fallbackPlans;
  }
}
const contact = "mailto:16competitive@protonmail.com?subject=";
function price(plan: Plan) {
  const amount = plan.monthly_price_cents ? "$" + (plan.monthly_price_cents / 100).toLocaleString("en-US", { minimumFractionDigits: plan.monthly_price_cents % 100 ? 2 : 0 }) + "/month" : "$0";
  if (plan.id === "free") return amount;
  if (!plan.available) return plan.price_label ? (plan.monthly_price_cents ? amount + " · " + plan.price_label : plan.price_label) : amount;
  return plan.price_label || amount;
}
function planAction(plan: Plan) {
  if (plan.id === "free") return <Link className="sms-primary" href="/sms/inbox">Open pSMS inbox</Link>;
  if (plan.id === "enterprise") return <a href={contact + encodeURIComponent("pSMS " + plan.name)}>Contact sales</a>;
  return <a href={contact + encodeURIComponent("pSMS " + plan.name)}>{plan.available ? "Upgrade" : "Join the waitlist"}</a>;
}
export const metadata: Metadata = {
  title: "pSMS — Encrypted SMS inbox",
  description: "Read encrypted SMS in your browser with a free Papamo account, fill verification codes, or self-host the open-source archive.",
  alternates: { canonical: "/sms" },
  openGraph: { title: "pSMS — Papamo Software", url: "/sms", description: "An open-source encrypted message archive with a REST API and sync webhooks." },
};

export const revalidate = 300;
export default async function SmsPage() {
  const plans = await loadPlans();
  return <main className="sms-page">
    <SiteHeader dark githubUrl={repo} />
    <section className="shell sms-intro">
      <h1><Image src="/images/psms/logo.svg" width={420} height={128} alt="pSMS" priority unoptimized /></h1>
      <div className="sms-intro-copy">
        <h2>Your encrypted SMS inbox.</h2>
        <p>Connect your iPhone and read your messages in a browser on your phone or computer. A free Papamo account keeps your latest 100 encrypted messages, deleting the oldest unstarred ones as new texts arrive. Fill one-time codes in your browser, or self-host pSMS to notify your own service when a text arrives.</p>
        <p className="sms-platforms">iPhone Shortcuts available now. Android capture is coming next.</p>
        <div className="sms-actions"><Link className="sms-primary" href="/sms/inbox">Open pSMS inbox <ArrowUpRight size={17} aria-hidden="true" /></Link>
          <Link href="/docs/papamo-sms">Setup guide <ArrowUpRight size={17} aria-hidden="true" /></Link><a href="#downloads">Self-host pSMS</a></div>
      </div>
    </section>
    <section className="shell sms-autofill" aria-labelledby="autofill">
      <div><h2 id="autofill">Your code, right where you need it.</h2>
        <p>Focus a verification field on a site you’ve enabled. When a matching SMS arrives, click the sender’s suggestion to fill the code.</p>
        <div className="sms-actions"><a href={repo + "/releases/latest/download/psms-chrome.zip"}>Chrome ZIP <Download size={16} aria-hidden="true" /></a>
          <a href={repo + "/releases/latest/download/psms-firefox.zip"}>Firefox ZIP <Download size={16} aria-hidden="true" /></a>
          <Link href="/docs/papamo-sms#browser-autofill">Extension setup <ArrowUpRight size={16} aria-hidden="true" /></Link><Link href="/privacy#psms-autofill">Extension privacy policy</Link></div>
      </div>
      <a className="sms-preview" href="/images/psms/browser-autofill.png"><Image src="/images/psms/browser-autofill.png" width={900} height={650} alt="A GLOBE SMS code suggested beside a verification field in Chrome" unoptimized /></a>
    </section>
    <section className="shell sms-autofill" aria-labelledby="sms-events">
      <div><h2 id="sms-events">Start a workflow when a text arrives.</h2>
        <p>Waiting for a supplier to text that an order is ready? Your self-hosted archive can notify your service by webhook. Use the message ID to fetch the encrypted SMS through the HTTP API, then decrypt it on your trusted system and check the sender before updating the order.</p>
        <div className="sms-actions"><Link href="/docs/papamo-sms#rest-api-and-webhooks">API and webhook guide <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
      </div>
      <div className="sms-event-example"><strong>Incoming webhook</strong><pre><code>{JSON.stringify({event:"message.created",message_id:"9c01aafa-3530-49b3-b96a-3970da8a3cbe",delivery_id:42},null,2)}</code></pre><strong>Retrieve the message</strong><pre><code>GET /v1/messages/&#123;message_id&#125;</code></pre></div>
    </section>
    <section className="shell sms-gallery" aria-label="Hosted inbox screenshots">
      {[["hosted-setup.png","Connect your iPhone and check for your first message."],["hosted-inbox.png","Read a conversation in your browser after unlocking the archive."]].map(([file,caption])=> <figure key={file}><a className="sms-preview" href={"/images/psms/"+file}><Image src={"/images/psms/"+file} width={960} height={800} alt={caption} unoptimized /></a><figcaption>{caption}</figcaption></figure>)}
    </section>
    <section className="shell sms-plans" aria-labelledby="plans">
      <h2 id="plans">Plans</h2>
      <p>Self-hosted pSMS is free and unlimited. Hosted plans:</p>
      <ul>{plans.map((plan) => <li key={plan.id}>
        <h3>{plan.name}</h3><p className="sms-price">{price(plan)}</p>
        <ul>{plan.perks.map((item) => <li key={item}>{item}</li>)}</ul>
        {planAction(plan)}
      </li>)}</ul>
    </section>
    <section className="sms-download-band" aria-labelledby="downloads">
      <div className="shell sms-downloads">
        <div className="sms-install">
          <h2 id="downloads">Self-host pSMS</h2>
          <p>Run the open-source archive on your own computer or server. Choose an installer or a portable archive.</p>
          <DownloadButton className="sms-primary" fallback="#packages" />
          <details><summary>Start your archive</summary>
            <p>In that folder, open a terminal and run:</p><pre><code>psms init</code></pre>
            <p>In Windows PowerShell, use <code>.\psms.exe init</code>.</p>
          </details>
        </div>
        <ul id="packages">{downloads.map(([os, architecture, asset]) => <li key={asset}>
          <a href={repo + "/releases/latest/download/psms-" + asset} aria-label={`Download pSMS for ${os} ${architecture}`}>
            <strong>{os}</strong><span>{architecture}</span><Download aria-hidden="true" size={20}/>
          </a>
        </li>)}</ul>
        <div className="sms-links"><Link href="/docs/papamo-sms#choose-archive-storage">Database setup</Link><Link href="/docs/papamo-sms#connect-claude-or-codex-through-mcp">Connect Claude or Codex</Link><a href={repo + "/releases"}>Release notes</a><a href={repo + "/releases/latest/download/SHA256SUMS"}>SHA-256 checksums</a><a href={repo + "/blob/main/LICENSE"}>MIT license</a><Link href="/docs/papamo-sms#rest-api-and-webhooks">API and webhooks</Link><Link href="/docs/papamo-sms#sync-two-psms-archives">Sync two archives</Link></div>
      </div>
    </section>
    <SiteFooter />
  </main>;
}
