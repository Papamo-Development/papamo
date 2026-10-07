import Image from "next/image";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "./site-chrome";
import { ArrowUpRight } from "lucide-react";

const Arrow = () => <ArrowUpRight aria-hidden="true" size={16} strokeWidth={2.4} />;

export default function Home() {
  return (
    <main>
      <section className="home-hero" id="top">
        <Image src="/images/papamo-hero.png" alt="Retro computers, cables, and tropical plants in a late-night workshop" fill priority sizes="100vw" className="home-hero__image" />
        <div className="home-hero__shade" />
        <SiteHeader />
        <div className="home-hero__content shell">
          <p className="eyebrow eyebrow--light">Papamo Games · Est. 2026</p>
          <h1><em>Papamo</em><br />games.</h1>
          <p className="hero-deck">We make things we want to exist.<br />Maybe you’ll want them too.</p>
          <Link className="button button--light" href="#releases">See what we made <Arrow /></Link>
        </div>
        <div className="hero-index" aria-hidden="true"><span>01</span><span>PAPAMO.DEV</span></div>
      </section>

      <section className="manifesto">
        <div className="shell manifesto__grid">
          <p className="eyebrow">The short version</p>
          <div>
            <h2>Who made it?<br />Papamo.</h2>
            <p>Papamo is a tiny independent software studio from the Philippines. No grand thesis. We release useful tools, good games, and the occasional weird idea that refused to leave us alone.</p>
          </div>
        </div>
      </section>

      <section className="releases" id="releases">
        <div className="shell section-heading">
          <div><p className="eyebrow eyebrow--light">Now shipping</p><h2>Our releases</h2></div>
          <span className="counter">01 title</span>
        </div>
        <Link className="release-card shell" href="/16competitive">
          <div className="release-card__visual">
            <Image src="/images/16competitive/dust.jpg" alt="A classic desert combat arena" fill sizes="(max-width: 800px) 100vw, 58vw" />
            <div className="release-card__scanlines" />
            <div className="release-card__logo">1.6<small>COMPETITIVE</small></div>
          </div>
          <div className="release-card__copy">
            <div><span className="status-dot" /> Available now</div>
            <h3>Classic aim.<br />Modern competition.</h3>
            <p>Play shared Web Play modes in your browser. Ranked 5v5 awards MMR there when enabled by admins. Get the desktop client for exclusive launcher features.</p>
            <div className="release-meta"><span>Tactical FPS</span><span>Windows / Linux</span></div>
            <span className="text-link">View 1.6 Competitive <Arrow /></span>
          </div>
        </Link>
      </section>

      <section className="callout">
        <div className="shell callout__grid">
          <p className="eyebrow">What’s next?</p>
          <h2>Could be useful.<br />Could be unhinged.</h2>
          <p className="callout__note">That’s the fun part.<br />Follow the builds, not the roadmap.</p>
          <Link className="button button--dark" href="/16competitive">See our first release <Arrow /></Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
