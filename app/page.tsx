import Image from "next/image";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "./site-chrome";
import { ArrowUpRight } from "lucide-react";
import { SITE_URL } from "./site-url";

const Arrow = () => <ArrowUpRight aria-hidden="true" size={16} strokeWidth={2.4} />;

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Papamo Software",
      url: SITE_URL,
      description: "Independent games and software studio based in the Philippines.",
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Papamo Software",
      url: SITE_URL,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en",
    },
  ],
};

export default function Home() {
  return (
    <main className="neo-home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <section className="home-hero" id="top">
        <Image src="/images/papamo-hero.webp" alt="Retro computers, cables, and tropical plants in a late-night workshop" fill priority sizes="100vw" className="home-hero__image" />
        <div className="home-hero__shade" />
        <SiteHeader action={<Link href="/login">Account</Link>} />
        <div className="home-hero__content shell">
          <div className="home-hero__edition" aria-hidden="true">INDEPENDENT STUDIO / PHILIPPINES</div>
          <h1><em>Papamo</em><br />software.</h1>
          <p className="hero-deck">Independent software from the Philippines. Play ranked Counter-Strike 1.6, or keep an encrypted archive of your messages with pSMS.</p>
          <div className="home-hero__actions">
            <Link className="button button--light" href="/16competitive">Play 1.6 Competitive <Arrow /></Link>
            <Link className="button button--ghost" href="/sms/inbox">Open pSMS <Arrow /></Link>
          </div>
        </div>
        <div className="home-hero__edge" aria-hidden="true">PAPAMO / EST. PHILIPPINES</div>
      </section>

      <section className="home-programs" aria-labelledby="home-programs-title">
        <div className="shell home-programs__heading">
          <h2 id="home-programs-title">Make the next match yours.</h2>
          <p>Build a community around the game or release a skin players can equip.</p>
        </div>
        <div className="shell home-programs__grid">
          <Link href="/16competitive/programs#partners" className="home-programs__item">
            <span>Partner communities</span><strong>Bring your players together.</strong><Arrow />
          </Link>
          <Link href="/16competitive/programs#creators" className="home-programs__item">
            <span>Skin creators</span><strong>Put your work in the game.</strong><Arrow />
          </Link>
        </div>
      </section>

      <section className="releases" id="releases">
        <div className="shell section-heading">
          <div><h2>Our releases</h2></div>
        </div>
        <Link className="release-card shell" href="/16competitive">
          <div className="release-card__visual">
            <Image src="/images/16competitive/dust.jpg" alt="A classic desert combat arena" fill sizes="(max-width: 800px) 100vw, 58vw" />
            <div className="release-card__scanlines" />
            <Image className="release-card__logo" src="/images/16competitive/logo.svg" alt="1.6 Competitive logo" width={160} height={160} unoptimized />
          </div>
          <div className="release-card__copy">
            <div><span className="status-dot" /> Available now</div>
            <h3>Classic aim.<br />Modern competition.</h3>
            <p>Counter-Strike 1.6 with modern matchmaking, ranked 5v5, and weapon skins. Play in your browser or get the Windows and Linux launcher.</p>
            <div className="release-meta"><span>Tactical FPS</span><span>Windows / Linux / Web</span></div>
            <span className="text-link">View 1.6 Competitive <Arrow /></span>
          </div>
        </Link>
        <Link className="sms-release shell" href="/sms"><div><h3><Image className="sms-home-logo" src="/images/psms/logo.svg" width={420} height={128} alt="pSMS" unoptimized /></h3><p>An open-source, encrypted SMS inbox you can use in your browser or host yourself.</p></div><span className="text-link">Explore pSMS <Arrow /></span></Link>
        <Link className="sms-release shell" href="/autofill"><div><h3 style={{display:"flex",alignItems:"center",gap:10}}><Image src="/images/pautofill/icon.png" width={32} height={32} alt="" />pAutofill</h3><p>Fill sign-in codes from your texts, email, or authenticator in Chrome and Firefox.</p></div><span className="text-link">Explore pAutofill <Arrow /></span></Link>
      </section>

      <section className="manifesto">
        <div className="shell manifesto__grid">

          <div>
            <h2>Who made it?<br />Papamo.</h2>
            <p>Papamo is a tiny independent software studio from the Philippines. No grand thesis. We release useful tools, good games, and the occasional weird idea that refused to leave us alone.</p>
            <p>Our first game project, 1.6 Competitive, brings ranked 5v5 matchmaking and weapon skins to Counter-Strike 1.6. Players can join from a browser or use the Windows and Linux launcher. We also work with player communities and skin creators who want to contribute to the game.</p>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
