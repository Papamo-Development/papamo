import Link from "next/link";

export function Wordmark({ light = true }: { light?: boolean }) {
  return <Link className={`wordmark ${light ? "wordmark--light" : ""}`} href="/" aria-label="Papamo Software home"><span>PAPA</span><span>MO</span><small>SOFTWARE</small></Link>;
}

export function SiteHeader({ dark = false }: { dark?: boolean }) {
  return (
    <header className={`site-header shell ${dark ? "site-header--dark" : ""}`}>
      <Wordmark light={!dark} />
      <nav aria-label="Main navigation"><Link href="/#releases">Releases</Link><Link href="/16competitive">1.6 Competitive ↗</Link></nav>
    </header>
  );
}

export function SiteFooter({ showValveNotice = false }: { showValveNotice?: boolean }) {
  return (
    <footer className="site-footer"><div className="shell site-footer__grid">
      <Wordmark />
      <p>Software by Papamo.<br /><a href="https://papamo.dev">papamo.dev</a></p>
      <div className="site-footer__links"><Link href="/16competitive">1.6 Competitive</Link><Link href="/privacy">Privacy Policy</Link><Link href="/terms">Terms &amp; Conditions</Link><a href="https://papamo.dev">papamo.dev ↗</a></div>
      {showValveNotice && <p className="copyright">Counter-Strike and Steam are trademarks and/or registered trademarks of Valve Corporation. 1.6 Competitive is an independent project and is not affiliated with or endorsed by Valve Corporation.</p>}
      <p className="copyright">© {new Date().getFullYear()} Papamo Software</p>
    </div></footer>
  );
}
