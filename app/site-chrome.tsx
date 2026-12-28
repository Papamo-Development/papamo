import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";

export type SiteChromeCopy = {
  homeAriaLabel?: string;
  mainNavigationAriaLabel?: string;
  releases?: string;
  programs?: string;
  softwareBy?: string;
  privacy?: string;
  terms?: string;
  valveNotice?: string;
};

const defaultCopy: Required<SiteChromeCopy> = {
  homeAriaLabel: "Papamo Software home",
  mainNavigationAriaLabel: "Main navigation",
  releases: "Releases",
  programs: "Programs",
  softwareBy: "Papamo Software",
  privacy: "Privacy Policy",
  terms: "Terms & Conditions",
  valveNotice:
    "Counter-Strike and Steam are trademarks and/or registered trademarks of Valve Corporation. 1.6 Competitive is an independent project and is not affiliated with or endorsed by Valve Corporation.",
};

function withDefaults(copy?: SiteChromeCopy): Required<SiteChromeCopy> {
  return { ...defaultCopy, ...copy };
}

export function Wordmark({
  light = true,
  homeAriaLabel = defaultCopy.homeAriaLabel,
}: {
  light?: boolean;
  homeAriaLabel?: string;
}) {
  return (
    <Link
      className={`wordmark ${light ? "wordmark--light" : ""}`}
      href="/"
      aria-label={homeAriaLabel}
    >
      <span className="studio-signature" aria-hidden="true" />
    </Link>
  );
}

export function SiteHeader({
  dark = false,
  copy,
  action,
  githubUrl = "https://github.com/Papamo-Development/papamo",
}: {
  dark?: boolean;
  copy?: SiteChromeCopy;
  action?: ReactNode;
  githubUrl?: string | null;
}) {
  const text = withDefaults(copy);

  return (
    <header className={`site-header shell ${dark ? "site-header--dark" : ""}`}>
      <Wordmark light={!dark} homeAriaLabel={text.homeAriaLabel} />
      <nav aria-label={text.mainNavigationAriaLabel}>
        <Link href="/#releases">{text.releases}</Link>

        <Link href="/docs">Docs</Link>
        {githubUrl && <a href={githubUrl}>GitHub</a>}
        {action}
      </nav>
    </header>
  );
}

export function SiteFooter({
  showValveNotice = false,
  copy,
}: {
  showValveNotice?: boolean;
  copy?: SiteChromeCopy;
}) {
  const text = withDefaults(copy);

  return (
    <footer className="site-footer"><div className="shell site-footer__grid">
      <Wordmark homeAriaLabel={text.homeAriaLabel} />
      <p>{text.softwareBy}<br /><Link href="/">papamo.dev</Link></p>
      <div className="site-footer__links">
        <Link href="/16competitive">1.6 Competitive</Link>
        <Link href="/13competitive">1.3 Competitive</Link>
        <Link href="/vault">pVault</Link>
        <Link href="/autofill">pAutofill</Link>

        {showValveNotice ? (
          <>
            <a
              href="https://s.team/chat/On6y2sJ9"
              target="_blank"
              rel="noreferrer"
            >
              Steam <ArrowUpRight aria-hidden="true" size={14} strokeWidth={2.2} />
            </a>
            <a
              href="https://www.facebook.com/share/19Lr7DaTcD/?mibextid=wwXIfr"
              target="_blank"
              rel="noreferrer"
            >
              Facebook <ArrowUpRight aria-hidden="true" size={14} strokeWidth={2.2} />
            </a>
            <a
              href="https://www.instagram.com/1.6competitive?stkn=MWwyMTVjZDNrbWQzdw=="
              target="_blank"
              rel="noreferrer"
            >
              Instagram <ArrowUpRight aria-hidden="true" size={14} strokeWidth={2.2} />
            </a>
          </>
        ) : null}
        <Link href="/docs">Developer docs</Link>
        <Link href="/privacy">{text.privacy}</Link>
        <Link href="/terms">{text.terms}</Link>
        <Link href="/">papamo.dev <ArrowUpRight aria-hidden="true" size={14} strokeWidth={2.2} /></Link>
      </div>
      {showValveNotice && <p className="copyright">{text.valveNotice}</p>}
      <p className="copyright">© {new Date().getFullYear()} Papamo Software</p>
    </div></footer>
  );
}
