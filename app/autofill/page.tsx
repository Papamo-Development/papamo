import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "../site-chrome";
import { loadPlans, PlansSection } from "../sms/plans";
import styles from "./page.module.css";

const chromeStoreUrl = "https://chromewebstore.google.com/detail/psms-autofill/kfenemchnddldcdajamkllejlbekfphe";

export const metadata: Metadata = {
  title: "pAutofill | Papamo Software",
  description: "Fill verification codes from your email alias or pSMS inbox in Chrome and Firefox.",
  alternates: { canonical: "/autofill" },
};

export default async function AutofillPage() {
  return <main className="sms-page">
    <SiteHeader dark githubUrl={null} />
    <section className={`shell ${styles.hero}`}>
      <div>
        <h1>pAutofill</h1>
        <p>Get the verification code from your email or pSMS inbox right in the field that asks for it. Click the suggestion to fill it.</p>
        <div className="sms-actions">
          <a className="sms-primary" href={chromeStoreUrl}>Get it on the Chrome Web Store</a>
          <a href="/downloads/pautofill/pautofill-chrome.zip" download>Chrome ZIP</a>
          <a href="/downloads/pautofill/pautofill-firefox.zip" download>Firefox ZIP</a>
        </div>
      </div>
      <figure><Image src="/images/psms/browser-autofill.png" width={900} height={650} alt="A verification code received through pSMS appears below a code field in Chrome." priority /></figure>
    </section>
    <section className={`shell ${styles.guide}`}>
      <h2>Set up pAutofill</h2>
      <ol>
        <li><strong>Install the extension.</strong> Open the <a href={chromeStoreUrl}>Chrome Web Store listing</a> and select <b>Add to Chrome</b>. For the Chrome ZIP, unzip it and use <b>Load unpacked</b> in Developer mode at <code>chrome://extensions</code>. For a temporary Firefox installation, open <code>about:debugging</code>, choose <b>This Firefox → Load Temporary Add-on</b>, and select the ZIP.</li>
        <li><strong>Sign in with Papamo.</strong> Open pAutofill setup and continue with your existing pSMS account.</li>
        <li><strong>Set up SMS.</strong> Connect your pSMS inbox and unlock it with your recovery kit if prompted.</li>
        <li><strong>Set up email.</strong> Copy your account alias. Use it at signup or add it in <a href="https://accounts.google.com/AccountChooser?continue=https%3A%2F%2Fmail.google.com%2Fmail%2F%23settings%2Ffwdandpop">Gmail forwarding settings</a>, click <strong>Next</strong>, and complete Google’s identity check if prompted. Check the alias in the popup and click <strong>Proceed</strong>. Open the confirmation link in pAutofill, then create a Gmail filter for the verification messages you want to forward.</li>
        <li><strong>Finish setup.</strong> Keep the setup tab open for email. Click the suggestion on the site where you want to fill a code.</li>
      </ol>
      <p>You can also enter the alias directly when signing up on a site and skip the Gmail steps. For text messages, follow the <Link href="/docs/sms/autofill">pSMS connection guide</Link>.</p>
      <h2>What the receiver keeps</h2>
      <p>The receiver saves your account-to-alias mapping. It reads incoming mail in memory, encrypts the code or confirmation link for your connected extension, and discards the message. During setup, the receiver keeps the latest Gmail confirmation link in memory so you can reopen the extension. Finishing setup clears it. It also expires after 15 minutes. Codes are delivered only while connected. Gmail manages its own copy.</p>
    </section>
    <PlansSection plans={await loadPlans()} />
    <SiteFooter />
  </main>;
}
