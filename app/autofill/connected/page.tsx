import Link from "next/link";
export default function ConnectedPage() {
  return <main className="sms-page" style={{minHeight:"100svh",padding:"10vh 8vw"}}>
    <h1>Papamo account connected</h1><p>Return to the pAutofill extension to continue setup.</p>
    <Link href="/autofill">pAutofill setup guide</Link>
  </main>;
}
