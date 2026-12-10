import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "../site-chrome";
import { loadPlans, PlansSection } from "../sms/plans";
import Slideshow from "./slideshow";
import DemoVideo from "./demo-video";
import { DesktopButtons, HeroDesktopLink } from "./desktop-download";
import styles from "./page.module.css";

const chromeStoreUrl = "https://chromewebstore.google.com/detail/psms-autofill/kfenemchnddldcdajamkllejlbekfphe";

const firefoxStoreUrl = "https://addons.mozilla.org/en-US/firefox/addon/pautofill/";

const macVersion = "0.4.5";

const windowsVersion = "0.4.5";

const macDownloadUrl = `https://github.com/Papamo-Development/pAutofill/releases/download/desktop-v${macVersion}/pAutofill-${macVersion}-macos.dmg`;

const windowsDownloadUrl = `https://github.com/Papamo-Development/pAutofill/releases/download/desktop-v${windowsVersion}/pAutofill-${windowsVersion}-windows-x64-setup.exe`;

export const metadata: Metadata = {
  title: "pAutofill | Papamo Software",
  description: "Fill verification codes from your email alias, pSMS inbox or authenticator in Chrome, Firefox, and apps on Windows and Mac.",
  icons: { icon: "/images/pautofill/icon.png" },
  alternates: { canonical: "/autofill" },
};

export default async function AutofillPage() {
  return <main className="sms-page">
    <SiteHeader dark githubUrl={null} />
    <section className={`shell ${styles.hero}`}>
      <div>
        <h1 className={styles.productName}><Image src="/images/pautofill/icon.png" alt="" width={64} height={64} />pAutofill</h1>
        <p>Get the verification code from your email, pSMS inbox, or authenticator right in the field that asks for it. Click the suggestion to fill it.</p>
        <div className="sms-actions">
          <a className="sms-primary" href={chromeStoreUrl}><Image src="/images/pautofill/chrome-web-store.png" width={26} height={26} alt="" />Get it on the Chrome Web Store</a>
          <a href={firefoxStoreUrl}><Image src="/images/pautofill/firefox.svg" width={26} height={26} alt="" />Get it on Firefox Add-ons</a>
          <HeroDesktopLink mac={macDownloadUrl} windows={windowsDownloadUrl} />
        </div>
      </div>
      <DemoVideo name="extension-fill" label="A sign-in page asks for a texted code. The pAutofill suggestion appears under the field with the text message code and authenticator codes, and clicking the text message code fills it." />
    </section>
    <section id="desktop" className={`shell ${styles.desktop}`}>
      <div>
        <h2>pAutofill for desktop</h2>
        <p>Codes outside the browser too: in banking apps, VPN clients and terminals. Press <kbd>Ctrl Alt Space</kbd> on Windows or <kbd>⌃ ⌥ Space</kbd> on a Mac in any app to list your recent text, email and authenticator codes beside the field, and press <kbd>Enter</kbd> to type one. When a new code arrives while you are in a field, it is offered right there: press <kbd>Tab</kbd> to fill it.</p>
        <p>It works on its own, or with the extension: whichever is signed in shares its sign-in and authenticator entries with the other.</p>
        <DesktopButtons mac={macDownloadUrl} windows={windowsDownloadUrl} />
        <p className={styles.small}>Windows: version {windowsVersion} for Windows 10 or later, 64-bit. It installs for your account without administrator rights. It is not code-signed yet, so SmartScreen may warn you: choose <b>More info</b>, then <b>Run anyway</b>.</p>
        <p className={styles.small}>Mac: version {macVersion} for macOS 13 or later, Apple silicon and Intel. It is not notarized yet, so the first time you open it macOS refuses: open System Settings → Privacy &amp; Security and choose <b>Open Anyway</b>. Then allow it under Accessibility so it can type codes. Linux is coming.</p>
      </div>
      <div className={styles.shots}>
        <DemoVideo
          name="desktop-demo"
          label="A VPN app asks for an authenticator code. Pressing the pAutofill shortcut opens the picker under the field, typing vpn finds the OpenVPN code, and Return types it into the field."
          moments={[
            { show: 0.9, press: 1.6, release: 1.95, hide: 2.9, mac: ["⌃", "⌥", "Space"], pc: ["Ctrl", "Alt", "Space"] },
            { show: 5.2, press: 5.85, release: 6.15, hide: 7.0, mac: ["↩ Return"], pc: ["↵ Enter"] },
          ]}
        />
        <DemoVideo
          name="desktop-offer"
          label="A bank app asks for a texted code. When the text arrives, a small pAutofill offer appears under the field, and pressing Tab types the code."
          moments={[{ show: 3.6, press: 4.3, release: 4.6, hide: 5.6, mac: ["⇥ Tab"], pc: ["⇥ Tab"] }]}
        />
      </div>
    </section>
    <section className={`shell ${styles.guide}`}>
      <h2>In the browser</h2>
      <Slideshow />
    </section>
    <section className={`shell ${styles.guide}`}>
      <h2>Set it up</h2>
      <p>The <Link href="/docs/autofill/setup">setup guide</Link> covers the authenticator, text message and email codes, sync, and what the receiver keeps.</p>
    </section>
    <PlansSection plans={await loadPlans()} />
    <SiteFooter />
  </main>;
}
