import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "../site-chrome";
import { loadPlans, PlansSection } from "../sms/plans";
import Slideshow from "./slideshow";
import styles from "./page.module.css";

const chromeStoreUrl = "https://chromewebstore.google.com/detail/psms-autofill/kfenemchnddldcdajamkllejlbekfphe";

const firefoxStoreUrl = "https://addons.mozilla.org/en-US/firefox/addon/pautofill/";

export const metadata: Metadata = {
  title: "pAutofill | Papamo Software",
  description: "Fill verification codes from your email alias or pSMS inbox in Chrome and Firefox.",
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
        </div>
      </div>
      <Slideshow />
    </section>
    <section className={`shell ${styles.guide}`}>
      <h2>Use pAutofill as your authenticator</h2>
      <p>When a website shows its two-step verification QR code, open <strong>Authenticator → + → Scan this page</strong>. Review the account title and save it. You can also paste a setup key, upload a QR image, or import a Google Authenticator transfer.</p>
      <p>Link the account to its sign-in site to see the current code beside the verification field. You can also copy a code from the Authenticator tab. Its countdown shows when the next code arrives.</p>
      <h2>Set up SMS and email codes</h2>
      <ol>
        <li><strong>Install the extension.</strong> Open the <a href={chromeStoreUrl}>Chrome Web Store listing</a> and select <b>Add to Chrome</b>. Chrome keeps the extension up to date automatically. In Firefox, open the <a href={firefoxStoreUrl}>Firefox Add-ons listing</a> and select <b>Add to Firefox</b>.</li>
        <li><strong>Sign in with Papamo.</strong> Open pAutofill setup and continue with your existing pSMS account.</li>
        <li><strong>Set up SMS.</strong> Connect your pSMS inbox and unlock it with your recovery kit if prompted.</li>
        <li><strong>Set up email.</strong> Copy your account alias. Use it at signup or add it in <a href="https://accounts.google.com/AccountChooser?continue=https%3A%2F%2Fmail.google.com%2Fmail%2F%23settings%2Ffwdandpop">Gmail forwarding settings</a>, click <strong>Next</strong>, and complete Google’s identity check if prompted. Check the alias in the popup and click <strong>Proceed</strong>. Open the confirmation link in pAutofill, then create a Gmail filter for the verification messages you want to forward.</li>
        <li><strong>Finish setup.</strong> Keep the setup tab open for email. Click the suggestion on the site where you want to fill a code.</li>
      </ol>
      <p>You can also enter the alias directly when signing up on a site and skip the Gmail steps. To receive codes on your own domain, <Link href="/docs/autofill/self-host-email">set up a self-hosted email receiver</Link>. For text messages, follow the <Link href="/docs/sms/autofill">pSMS connection guide</Link>.</p>
      <h2>Sync up to 5 authenticators free or 5,000 with Papamo Plus</h2>
      <p>In Settings, choose <strong>Enable encrypted authenticator sync</strong>. On a new browser, sign in to the same Papamo account, unlock pSMS with your existing recovery kit, and enable sync. Accounts saved with sync and export enabled return with their titles and linked sites.</p>
      <h2>What the receiver keeps</h2>
      <p>The receiver saves your account-to-alias mapping. If you enable authenticator sync, it also stores your encrypted authenticator backup. The recovery key stays on your device. It reads incoming mail in memory, encrypts the code or confirmation link for your connected extension, and discards the message. During setup, the receiver keeps the latest Gmail confirmation link in memory so you can reopen the extension. Finishing setup clears it. It also expires after 15 minutes. Codes are delivered only while connected. Gmail manages its own copy.</p>
    </section>
    <PlansSection plans={await loadPlans()} />
    <SiteFooter />
  </main>;
}
