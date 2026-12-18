import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteFooter, SiteHeader } from "./site-chrome";
import { SITE_URL } from "./site-url";
import HomeMotion from "./home-motion";
import "./scrollcraft.css";
import "./home.css";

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

/* Sample code shown in the pAutofill demo. Not a real code. */
const CODE = "482916";

export default function Home() {
  return (
    <main className="pm-home neo-home" id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }} />
      <HomeMotion />
      <noscript><style>{".pm-home [data-sc-cue],.pm-home [data-sc-in],.pm-home [data-sc-stagger]>*{opacity:1!important;transform:none!important}"}</style></noscript>
      <span data-sc-progress aria-hidden="true" />

      {/* Act 1: the studio, then a push through the CRT into the game. */}
      <section className="dive" data-sc-act="pin" data-sc-span="3.2" aria-labelledby="dive-title">
        <div data-sc-stage className="dive__stage">
          {/* The clip's source. Full size behind the opaque plate: Safari pauses autoplay video it considers invisible. */}
          <video className="dive__source" src="/videos/home-lobby.mp4" poster="/images/home/lobby-frame.jpg" autoPlay muted loop playsInline preload="auto" aria-hidden="true" tabIndex={-1} data-dive-video />
          <div className="dive__scene" data-dive-scene>
            <Image src="/images/papamo-hero.webp" alt="" fill priority sizes="250vw" className="dive__plate" />
            <div className="dive__screen" data-dive-screen>
              {/* Safari drops the perspective from a warped <video>, so the clip is painted into a canvas, which warps everywhere. */}
              <canvas width={606} height={720} aria-hidden="true" data-dive-canvas />
              <span className="dive__glass" aria-hidden="true" />
            </div>
          </div>
          <Image src="/images/home/lobby-frame.jpg" alt="" fill sizes="100vw" className="dive__still" data-dive-still />
          <div className="dive__shade" data-dive-shade aria-hidden="true" />

          <div className="dive__chrome" data-dive-chrome>
            <SiteHeader action={<Link href="/login">Account</Link>} />
          </div>

          <div className="dive__intro shell" data-sc-cue="0 0.26 0" data-dive-intro>
            <h1 id="dive-title"><em>Papamo</em><br />software.</h1>
            <p className="dive__deck">We make games worth playing and software that gets out of your way.</p>
            <div className="dive__actions">
              <Link className="button button--cyan" href="/16competitive">Play 1.6 Competitive <Arrow /></Link>
              <Link className="button button--light" href="/autofill">Get pAutofill <Arrow /></Link>
            </div>
          </div>

          <div className="game shell" id="releases">
            <div className="game__copy" data-sc-cue="0.62" data-dive-game>
              <Image className="game__logo" src="/images/16competitive/logo.svg" alt="" width={96} height={96} unoptimized />
              <h2>1.6 Competitive</h2>
              <p>Ranked 5v5 Counter-Strike 1.6, with matchmaking and weapon skins.</p>
              <ul className="pm-tags" aria-label="Platforms"><li>Browser</li><li>Windows</li><li>Linux</li></ul>
              <div className="game__actions">
                <Link className="button button--cyan" href="/16competitive">Play now <Arrow /></Link>
                <Link className="button button--ghost" href="/13competitive">Play 1.3 Competitive <Arrow /></Link>
              </div>
              <p className="game__more">
                <Link href="/16competitive/programs#partners">Partner communities</Link>
                <Link href="/16competitive/programs#creators">Skin creators</Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Act 2: pAutofill. Scrolling fills a sample sign-in code. */}
      <section className="fill" data-sc-act="pin" data-sc-span="2.6" aria-labelledby="fill-title" data-fill>
        <div data-sc-stage className="fill__stage">
          <div className="fill__grid shell">
            <div className="fill__copy">
              <h2 id="fill-title"><Image src="/images/pautofill/icon.png" width={64} height={64} alt="" />pAutofill</h2>
              <p>The code you were sent, in the field that asks for it. One click.</p>
              <ul className="pm-tags" aria-label="Works in"><li>Chrome</li><li>Firefox</li><li>Windows</li><li>Mac</li></ul>
              <Link className="button button--ink" href="/autofill">Get pAutofill <Arrow /></Link>
            </div>

            <figure className="signin" aria-label="Sample: pAutofill offers a texted code under a sign-in field and fills it">
              <div className="signin__toast" aria-hidden="true">
                <strong>New text</strong>
                <span>Your sign-in code is {CODE}</span>
              </div>
              <div className="signin__card" aria-hidden="true">
                <span className="signin__sample">Sample</span>
                <p className="signin__title">Verify it&apos;s you</p>
                <p className="signin__hint">Enter the 6-digit code we sent to your phone.</p>
                <div className="signin__field">
                  {CODE.split("").map((digit, i) => <span key={i} className="signin__digit" data-digit={i}>{digit}</span>)}
                </div>
                <div className="signin__suggest">
                  <div className="signin__row signin__row--hot">
                    <Image src="/images/pautofill/icon.png" width={22} height={22} alt="" />
                    <b>{CODE.slice(0, 3)} {CODE.slice(3)}</b><small>Text message · now</small>
                  </div>
                  <div className="signin__row">
                    <Image src="/images/pautofill/icon.png" width={22} height={22} alt="" />
                    <b>105 337</b><small>Authenticator</small>
                  </div>
                </div>
                <div className="signin__button"><span className="signin__verify">Verify</span><span className="signin__done">Signed in ✓</span></div>
              </div>
              <figcaption>Codes from texts, email and authenticators.</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Act 3: the rest of the shelf. */}
      <section className="more" aria-labelledby="more-title">
        <div className="shell">
          <h2 id="more-title" className="more__title" data-sc-in>Also from Papamo</h2>
          <div className="more__grid" data-sc-in data-sc-stagger="90">
            <Link href="/vault" className="more__item">
              <Image src="/images/psms/icon.svg" width={56} height={56} alt="" unoptimized />
              <span><strong>pVault</strong>An open-source, encrypted vault for texts and authenticators.</span>
              <Arrow />
            </Link>
          </div>
        </div>
      </section>

      {/* Close: the two headliners, side by side. */}
      <section className="close" aria-labelledby="close-title" data-close>
        <div className="close__stage">
          <div className="shell close__inner">
            <h2 id="close-title"><span className="close__line close__line--a">Play a match.</span><span className="close__line close__line--b">Skip the typing.</span></h2>
            <div className="close__actions close__rise">
              <Link className="button button--cyan button--big" href="/16competitive" data-sc-magnet="0.22">Play 1.6 Competitive <Arrow /></Link>
              <Link className="button button--light button--big" href="/autofill" data-sc-magnet="0.22">Get pAutofill <Arrow /></Link>
            </div>
            <p className="close__studio close__rise">Made by a tiny independent studio in the Philippines.</p>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
