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
          <p className="eyebrow eyebrow--light">Independent studio · Philippines</p>
          <h1><em>Papamo</em><br />games.</h1>
          <p className="hero-deck">We make things we want to exist.<br />Maybe you’ll want them too.</p>
          <Link className="button button--light" href="#releases">See what we made <Arrow /></Link>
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
            <div className="release-card__logo">1.6<small>COMPETITIVE</small></div>
          </div>
          <div className="release-card__copy">
            <div><span className="status-dot" /> Available now</div>
            <h3>Classic aim.<br />Modern competition.</h3>
            <p>Counter-Strike 1.6 with modern matchmaking, ranked 5v5, and weapon skins. Play in your browser or get the Windows and Linux launcher.</p>
            <div className="release-meta"><span>Tactical FPS</span><span>Windows / Linux / Web</span></div>
            <span className="text-link">View 1.6 Competitive <Arrow /></span>
          </div>
        </Link>
      </section>

      <section className="manifesto">
        <div className="shell manifesto__grid">

          <div>
            <h2>Who made it?<br />Papamo.</h2>
            <p>Papamo is a tiny independent software studio from the Philippines. No grand thesis. We release useful tools, good games, and the occasional weird idea that refused to leave us alone.</p>
          </div>
        </div>
      </section>

      <section className="callout">
        <div className="shell callout__grid">

          <h2>Could be useful.<br />Could be unhinged.</h2>
          <p className="callout__note">That’s the fun part.<br />Follow the builds, not the roadmap.</p>
        </div>
      </section>
      <SiteFooter />
    </main>
  );
}
