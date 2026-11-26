import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "../site-chrome";

export const metadata: Metadata = {
  title: "Privacy Policy | Papamo Software",
  description: "Privacy practices for Papamo Software, pSMS Autofill, and 1.6 Competitive.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <style>{`
        .legal-page { min-height:100vh; background:var(--paper); color:#111; }
        .legal-hero { padding:92px 0 54px; border-bottom:1px solid #c9c6bc; }
        .legal-hero h1 { max-width:980px; margin:0; font-size:clamp(54px,8vw,112px); font-weight:950; line-height:.84; letter-spacing:-.07em; text-transform:uppercase; }
        .legal-hero p { margin:28px 0 0; color:#68655f; font-family:var(--font-sans); font-size:11px; letter-spacing:.08em; text-transform:uppercase; }
        .legal-content { display:grid; grid-template-columns:.55fr 1.45fr; gap:70px; padding:80px 0 120px; }
        .legal-toc { position:sticky; top:28px; align-self:start; display:flex; flex-direction:column; gap:10px; font-family:var(--font-sans); font-size:11px; letter-spacing:.06em; text-transform:uppercase; }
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
      <header className="legal-hero"><div className="shell"><h1>Privacy Policy</h1><p>Updated November 27, 2026</p></div></header>
      <div className="shell legal-content">
        <nav className="legal-toc" aria-label="Privacy Policy sections">
          <a href="#psms-autofill">pSMS Autofill</a><a href="#scope">Scope</a><a href="#collect">Information we collect</a><a href="#use">How we use it</a><a href="#share">How we share it</a><a href="#retention">Retention</a><a href="#choices">Your choices</a><a href="#contact">Contact</a>
        </nav>
        <article className="legal-copy">
          <section id="psms-autofill">
            <h2>pSMS Autofill privacy policy</h2>
            <p>Papamo Software publishes pSMS Autofill to help you fill a verification code from your encrypted SMS archive on a site you enable.</p>
            <h3>What happens on your device</h3>
            <p>When you open the extension, it reads the active tab address to check whether you enabled that site. It can also check your computer for a local pSMS service. On enabled sites, it examines the focused input and its label to recognize a verification field. It decrypts recent SMS messages in your browser and matches their contents to the current hostname. The suggestion shows the code and sender, which can be a name, phone number, or sender ID. When you select it, the website receives the code in its form.</p>
            <h3>What reaches your server</h3>
            <p>You choose a Papamo-hosted, local, or custom archive. The extension sends its browser access token to that archive to request recent encrypted messages and receive arrival notifications. The archive receives connection information such as the request time and connecting IP address. Remote connections use HTTPS. Your recovery key stays in the browser. Site matching happens on your device.</p>
            <h3>Storage and controls</h3>
            <p>The extension remembers your selected archive address and enabled sites in local browser storage. The extension keeps its active token and recovery key in session storage until you lock it or end the browser session. With hosted sign-in, the extension opens your Papamo inbox to obtain a scoped token and your device’s archive key. If you choose to remember the archive on this browser profile, the inbox saves an encrypted copy of the key in browser storage with a non-exportable wrapping key. Select Account → Forget archive key on this device to remove that copy. Your printable recovery kit is generated locally and stays wherever you save it. You can disable autofill for an individual site, revoke the token in pSMS, or uninstall the extension to remove its local settings. Your archive stores its own copy of encrypted messages. For a hosted archive deletion request, contact <a href="mailto:16competitive@protonmail.com">16competitive@protonmail.com</a>. For another archive, contact its operator.</p>
            <h3>Limited use</h3>
            <p>Papamo uses extension data solely to provide and secure the autofill feature. The extension contains no advertising or analytics trackers. Papamo’s use and transfer of information received from Chrome APIs follows the <a href="https://developer.chrome.com/docs/webstore/program-policies/policies#limited-use">Chrome Web Store User Data Policy, including its Limited Use requirements</a>.</p>
          </section>
          <section id="scope"><h2>1. Scope</h2><p>This Privacy Policy explains how Papamo Software handles information when you use papamo.dev, 1.6 Competitive, and related services, features, support channels, and downloads.</p></section>
          <section id="collect"><h2>2. Information we collect</h2><p>Depending on how you use the services, we may collect:</p><ul><li>Account and contact information, such as username, email address, and account identifiers.</li><li>Gameplay and matchmaking information, including rating, match history, party activity, loadout choices, leaderboard placement, and related game events.</li><li>Technical and diagnostic information, such as IP address, device and operating system information, application version, network events, crash details, and logs used to operate and troubleshoot the service.</li><li>Messages and support information you send to us.</li><li>Transaction or creator-program information when you participate in purchases, skin publishing, payouts, or revenue sharing.</li></ul><p>Some information, such as usernames, ranking, and rating, may be displayed publicly as part of leaderboard or competitive features.</p></section>
          <section id="use"><h2>3. How we use information</h2><p>We use information to provide accounts, matchmaking, parties, leaderboards, downloads, loadouts, support, security, abuse prevention, diagnostics, service improvement, and creator or transaction features. We may also use aggregated or de-identified information to understand service performance and usage.</p></section>
          <section id="share"><h2>4. How we share information</h2><p>We do not sell your personal information. We may share information with service providers that help us host, secure, operate, distribute, or support the services; when required by law or necessary to protect users, the service, or others; in connection with a business reorganization or transfer; or when you direct or authorize the sharing. Public competitive features may expose information such as username, rank, and rating.</p></section>
          <section id="retention"><h2>5. Retention and security</h2><p>We keep information for as long as reasonably necessary to provide the services, maintain legitimate operational or legal records, resolve disputes, enforce agreements, and protect the service. Retention periods vary by data type. We use reasonable technical and organizational safeguards, but no online system can be guaranteed completely secure.</p></section>
          <section><h2>6. International processing</h2><p>The services may be operated using infrastructure in more than one country. Your information may therefore be processed outside the country where you live, subject to applicable legal requirements.</p></section>
          <section id="choices"><h2>7. Your choices and rights</h2><p>Depending on where you live, you may have rights to request access, correction, deletion, restriction, objection, portability, or other controls over personal information. You can contact us to make a request. We may need to verify your identity before completing certain requests.</p></section>
          <section><h2>8. Children</h2><p>The services are not intended to bypass age or parental-consent requirements that apply where you live. If local law requires parental or guardian consent for your use of the services, you should not use them without that consent.</p></section>
          <section><h2>9. Changes to this policy</h2><p>We may update this Privacy Policy as the services change. When we do, we will revise the effective date on this page. Material changes may also be communicated through the service when appropriate.</p></section>
          <section id="contact"><h2>10. Contact</h2><p>For privacy questions or requests, email <a href="mailto:16competitive@protonmail.com">16competitive@protonmail.com</a>. You can also review our <Link href="/terms">Terms and Conditions</Link>.</p></section>
        </article>
      </div>
      <SiteFooter />
    </main>
  );
}
