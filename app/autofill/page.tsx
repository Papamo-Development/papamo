import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "../site-chrome";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "pAutofill | Papamo Software",
  description: "Fill verification codes from your email alias or pSMS inbox in Chrome and Firefox.",
  alternates: { canonical: "/autofill" },
};

export default function AutofillPage() {
  return <main className="sms-page">
    <SiteHeader dark githubUrl={null} />
    <section className={`shell ${styles.hero}`}>
      <div>
        <h1>pAutofill</h1>
        <p>Get the verification code from your email or pSMS inbox right in the field that asks for it. Click the suggestion to fill it.</p>
        <div className="sms-actions">
          <a className="sms-primary" href="/downloads/pautofill/pautofill-chrome.zip" download>Download for Chrome</a>
          <a href="/downloads/pautofill/pautofill-firefox.zip" download>Firefox ZIP</a>
        </div>
      </div>
      <figure><Image src="/images/psms/browser-autofill.png" width={900} height={650} alt="A verification code received through pSMS appears below a code field in Chrome." priority /></figure>
    </section>
    <section className={`shell ${styles.guide}`}>
      <h2>Set up email autofill</h2>
      <ol>
        <li><strong>Load the extension.</strong> In Chrome, unzip the download, open <code>chrome://extensions</code>, enable Developer mode, and choose <b>Load unpacked</b>. For a temporary Firefox installation, open <code>about:debugging</code>, choose <b>This Firefox → Load Temporary Add-on</b>, and select the ZIP.</li>
        <li><strong>Get your site’s alias.</strong> Visit the site where you enter the code. Choose <b>Set up email autofill</b> in the popup. Papamo prepares an alias for the current site and starts listening. Keep the setup tab open. For a private receiver, choose <b>Use a self-hosted receiver</b> and enter its URL and owner token.</li>
        <li><strong>Connect Gmail.</strong> Copy the alias, choose <b>Forward codes from Gmail</b>, open <a href="https://mail.google.com/mail/u/0/#settings/fwdandpop">Gmail forwarding settings</a>, and add it as a forwarding address. In the extension, select <b>Review forwarding request on Google</b> and confirm on Google’s page.</li>
        <li><strong>Choose which messages to forward.</strong> Leave global forwarding off and create a Gmail filter for the site’s verification messages. Request a fresh code on the site and click the suggestion under its code field.</li>
      </ol>
      <p>You can also enter the alias directly when signing up on a site and skip the Gmail steps. For text messages, follow the <Link href="/docs/sms/autofill">pSMS connection guide</Link>.</p>
      <h2>What the receiver keeps</h2>
      <p>The receiver saves your site-to-alias mapping. It reads incoming mail in memory, encrypts the code or confirmation link for your connected extension, and discards the message. Mail received while disconnected is discarded. Gmail manages its own copy.</p>
    </section>
    <SiteFooter />
  </main>;
}
