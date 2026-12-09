import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "../site-chrome";
import { loadPlans, PlansSection } from "../sms/plans";
import Slideshow from "./slideshow";
import styles from "./page.module.css";

const chromeStoreUrl = "https://chromewebstore.google.com/detail/psms-autofill/kfenemchnddldcdajamkllejlbekfphe";

const firefoxStoreUrl = "https://addons.mozilla.org/en-US/firefox/addon/pautofill/";

const macVersion = "0.1.2";

const windowsVersion = "0.1.2";

const macDownloadUrl = `https://github.com/Papamo-Development/pAutofill/releases/download/desktop-v${macVersion}/pAutofill-${macVersion}-macos.dmg`;

const windowsDownloadUrl = `https://github.com/Papamo-Development/pAutofill/releases/download/desktop-v${windowsVersion}/pAutofill-${windowsVersion}-windows-x64-setup.exe`;

export const metadata: Metadata = {
  title: "pAutofill | Papamo Software",
  description: "Fill verification codes from your email alias, pVault inbox or authenticator in Chrome, Firefox, and apps on Windows and Mac.",
  icons: { icon: "/images/pautofill/icon.png" },
  alternates: { canonical: "/autofill" },
};

export default async function AutofillPage() {
  return <main className="sms-page">
    <SiteHeader dark githubUrl={null} />
    <section className={`shell ${styles.hero}`}>
      <div>
        <h1 className={styles.productName}><Image src="/images/pautofill/icon.png" alt="" width={64} height={64} />pAutofill</h1>
        <p>Get the verification code from your email, pVault inbox, or authenticator right in the field that asks for it. Click the suggestion to fill it.</p>
        <div className="sms-actions">
          <a className="sms-primary" href={chromeStoreUrl}><Image src="/images/pautofill/chrome-web-store.png" width={26} height={26} alt="" />Get it on the Chrome Web Store</a>
          <a href={firefoxStoreUrl}><Image src="/images/pautofill/firefox.svg" width={26} height={26} alt="" />Get it on Firefox Add-ons</a>
          <a href="#desktop">Download for Windows or Mac</a>
        </div>
      </div>
      <Slideshow />
    </section>
    <section id="desktop" className={`shell ${styles.desktop}`}>
      <div>
        <h2>pAutofill for desktop</h2>
        <p>Codes outside the browser too: in banking apps, VPN clients and terminals. Press <kbd>Ctrl Alt Space</kbd> on Windows or <kbd>⌃ ⌥ Space</kbd> on a Mac in any app to list your recent text, email and authenticator codes beside the field, and press <kbd>Enter</kbd> to type one. When a new code arrives while you are in a field, it is offered right there: press <kbd>Tab</kbd> to fill it.</p>
        <p>It works on its own, or with the extension: whichever is signed in shares its sign-in and authenticator entries with the other.</p>
        <div className="sms-actions">
          <a className="sms-primary" href={windowsDownloadUrl}>Download for Windows</a>
          <a href={macDownloadUrl}>Download for Mac</a>
        </div>
        <p className={styles.small}>Windows: version {windowsVersion} for Windows 10 or later, 64-bit. It installs for your account without administrator rights. It is not code-signed yet, so SmartScreen may warn you: choose <b>More info</b>, then <b>Run anyway</b>.</p>
        <p className={styles.small}>Mac: version {macVersion} for macOS 13 or later, Apple silicon and Intel. It is not notarized yet, so the first time you open it macOS refuses: open System Settings → Privacy &amp; Security and choose <b>Open Anyway</b>. Then allow it under Accessibility so it can type codes. Linux is coming.</p>
      </div>
      <div className={styles.shots}>
        <Image src="/images/pautofill/04-desktop-picker.png" width={1920} height={1200} alt="The pAutofill picker beside a verification code field in a desktop app, listing recent and authenticator codes." sizes="(max-width: 700px) 100vw, 50vw" />
        <Image src="/images/pautofill/05-desktop-offer.png" width={1920} height={1200} alt="A small pAutofill offer under a field showing a text message code that Tab fills." sizes="(max-width: 700px) 100vw, 50vw" />
      </div>
    </section>
    <section className={`shell ${styles.guide}`}>
      <h2>Set it up</h2>
      <p>The <Link href="/docs/autofill/setup">setup guide</Link> covers the authenticator, text message and email codes, sync, and what the receiver keeps.</p>
    </section>
    <PlansSection plans={await loadPlans()} />
    <SiteFooter />
  </main>;
}
