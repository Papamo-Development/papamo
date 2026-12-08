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
      <h2>Set it up</h2>
      <p>The <Link href="/docs/autofill/setup">setup guide</Link> covers the authenticator, text message and email codes, sync, and what the receiver keeps.</p>
    </section>
    <PlansSection plans={await loadPlans()} />
    <SiteFooter />
  </main>;
}
