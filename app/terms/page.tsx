import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "../site-chrome";

export const metadata: Metadata = {
  title: "Terms and Conditions | Papamo Software",
  description: "Terms and Conditions for Papamo Software and 1.6 Competitive.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <main className="legal-page">
      <style>{`
        .legal-page { min-height:100vh; background:var(--paper); color:#111; }
        .legal-hero { padding:92px 0 54px; border-bottom:1px solid #c9c6bc; }
        .legal-hero h1 { max-width:1100px; margin:0; font-size:clamp(54px,8vw,112px); font-weight:950; line-height:.84; letter-spacing:-.07em; text-transform:uppercase; }
        .legal-hero p { margin:28px 0 0; color:#68655f; font-family:var(--font-mono); font-size:11px; letter-spacing:.08em; text-transform:uppercase; }
        .legal-content { display:grid; grid-template-columns:.55fr 1.45fr; gap:70px; padding:80px 0 120px; }
        .legal-toc { position:sticky; top:28px; align-self:start; display:flex; flex-direction:column; gap:10px; font-family:var(--font-mono); font-size:11px; letter-spacing:.06em; text-transform:uppercase; }
        .legal-toc a { color:#666; }
        .legal-toc a:hover { color:#111; }
        .legal-copy { max-width:820px; }
        .legal-copy section { padding:0 0 42px; margin:0 0 42px; border-bottom:1px solid #d2cfc6; }
        .legal-copy section:last-child { border-bottom:0; }
        .legal-copy h2 { margin:0 0 18px; font-size:28px; letter-spacing:-.035em; }
        .legal-copy p,.legal-copy li { color:#3e3c38; font-size:16px; line-height:1.75; }
        .legal-copy ul { padding-left:20px; }
        .legal-copy a { text-decoration:underline; text-underline-offset:3px; }
        @media (max-width:900px) {
          .legal-hero { padding:64px 0 42px; }
          .legal-content { grid-template-columns:1fr; gap:42px; padding:58px 0 90px; }
          .legal-toc { position:static; padding-bottom:28px; border-bottom:1px solid #d2cfc6; }
        }
      `}</style>
      <SiteHeader dark />
      <header className="legal-hero"><div className="shell"><h1>Terms and Conditions</h1><p>Effective September 9, 2026</p></div></header>
      <div className="shell legal-content">
        <nav className="legal-toc" aria-label="Terms sections">
          <a href="#acceptance">Acceptance</a><a href="#accounts">Accounts</a><a href="#conduct">Conduct</a><a href="#purchases">Purchases</a><a href="#creator">Creator content</a><a href="#availability">Availability</a><a href="#liability">Liability</a><a href="#contact">Contact</a>
        </nav>
        <article className="legal-copy">
          <section id="acceptance"><h2>1. Acceptance of these terms</h2><p>These Terms and Conditions govern your use of papamo.dev, 1.6 Competitive, and related software and services operated by Papamo Software. By downloading, accessing, or using the services, you agree to these terms and our <Link href="/privacy">Privacy Policy</Link>. If you do not agree, do not use the services.</p></section>
          <section id="accounts"><h2>2. Accounts and eligibility</h2><p>You are responsible for information and activity associated with your account and for keeping your credentials secure. You must provide accurate information where required and must not impersonate another person, access another user&apos;s account without permission, or use the service in violation of applicable age or consent requirements.</p></section>
          <section id="conduct"><h2>3. Fair play and acceptable use</h2><p>You may not use the services to cheat, manipulate matchmaking or ratings, exploit vulnerabilities, disrupt servers or other users, distribute malware, automate abusive activity, harass others, infringe rights, or evade enforcement. We may investigate suspicious activity and may restrict, suspend, or terminate access when reasonably necessary to protect competitive integrity, users, or the service.</p></section>
          <section><h2>4. Software license</h2><p>Subject to these terms, Papamo Software grants you a limited, revocable, non-exclusive, non-transferable license to install and use 1.6 Competitive for personal use. Except where applicable law permits otherwise, you may not sell, sublicense, reverse engineer, defeat security controls, or redistribute proprietary portions of the software without permission.</p></section>
          <section id="purchases"><h2>5. Purchases, points, and digital items</h2><p>Some features may include paid digital items, points, cosmetics, creator content, or other virtual benefits. Prices, availability, and payment methods may change. Unless required by applicable law or expressly stated otherwise at the time of purchase, digital purchases are non-transferable and are not redeemable for cash. We may correct pricing, technical, or fulfillment errors.</p></section>
          <section id="creator"><h2>6. Creator submissions and revenue sharing</h2><p>If you submit skins or other content for publication, you represent that you have the rights necessary to submit and commercially distribute that content. Specific publishing terms, revenue share, payouts, exclusivity, review requirements, removal rights, and licenses may be agreed separately with you. We may decline or remove creator content that violates law, third-party rights, platform rules, technical requirements, or our quality standards.</p></section>
          <section><h2>7. Intellectual property and third-party games</h2><p>Papamo Software retains rights in its software, branding, website, and original content. Counter-Strike, Valve, Steam, and other third-party names, games, services, and trademarks belong to their respective owners. 1.6 Competitive is an independent service and does not grant you rights to third-party software or content.</p></section>
          <section id="availability"><h2>8. Service availability and changes</h2><p>The services may change over time and may occasionally be unavailable because of maintenance, network issues, updates, security events, capacity, third-party dependencies, or other causes. Features, matchmaking regions, rankings, prices, supported platforms, and digital items may be modified, suspended, or discontinued.</p></section>
          <section><h2>9. Termination</h2><p>You may stop using the services at any time. We may suspend or terminate access for violations of these terms, fraud, abuse, security threats, legal requirements, or other conduct that materially harms the service or its users. Provisions that by their nature should survive termination will continue to apply.</p></section>
          <section id="liability"><h2>10. Disclaimers and limitation of liability</h2><p>To the maximum extent permitted by law, the services are provided on an &quot;as is&quot; and &quot;as available&quot; basis without warranties that they will always be uninterrupted, secure, error-free, or suitable for every purpose. To the maximum extent permitted by law, Papamo Software will not be liable for indirect, incidental, special, consequential, or punitive damages, or for loss of data, profits, goodwill, or access arising from use of the services.</p></section>
          <section><h2>11. Changes to these terms</h2><p>We may update these terms as the services evolve. The effective date at the top of this page identifies the current version. Continued use after updated terms take effect means you accept the revised terms to the extent permitted by law.</p></section>
          <section id="contact"><h2>12. Contact</h2><p>Questions about these terms can be sent to <a href="mailto:16competitive@protonmail.com">16competitive@protonmail.com</a>.</p></section>
        </article>
      </div>
      <SiteFooter />
    </main>
  );
}
