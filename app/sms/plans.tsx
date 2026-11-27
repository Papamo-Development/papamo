import Link from "next/link";
import Image from "next/image";
import { PlusBilling } from "./plus-billing";

export type Plan = { id: string; name: string; monthly_price_cents: number; price_label: string | null; perks: string[]; available: boolean };
// Plans come from the archive service, cached for five minutes and refreshed when an admin saves.
const fallbackPlans: Plan[] = [
  { id: "free", name: "Free", monthly_price_cents: 0, price_label: null, available: true, perks: ["Your latest 100 encrypted messages; the oldest unstarred ones make room for new texts", "Up to 3 phones", "Reply from anywhere with pSMS for Mac", "Contact cards, read status and stars", "Browser autofill for one-time codes", "100 API calls every 30 minutes"] },
  { id: "plus", name: "Plus", monthly_price_cents: 300, price_label: "Coming soon", available: false, perks: ["Your latest 5,000 messages; the oldest unstarred ones make room for new texts", "Connect a self-hosted archive: phones need no tunnel, with a sealed off-site backup and restore", "Read and reply from any browser, even while your Mac is off; replies send when it is back", "Team inboxes for shared numbers", "Managed webhooks with retries, a delivery log and replay", "Unlimited phones, Macs and API calls", "Everything in Free"] },
  { id: "enterprise", name: "Enterprise", monthly_price_cents: 0, price_label: "Contact us", available: false, perks: ["Everything in Plus", "Message capacity sized to your team", "Priority support"] },
];
export async function loadPlans(): Promise<Plan[]> {
  try {
    const res = await fetch("https://na.sms.papamo.dev/free/v1/plans", { next: { revalidate: 300 } });
    if (!res.ok) return fallbackPlans;
    const { plans } = await res.json();
    return Array.isArray(plans) && plans.length ? plans : fallbackPlans;
  } catch {
    return fallbackPlans;
  }
}
const contact = "mailto:16competitive@protonmail.com?subject=";
function price(plan: Plan) {
  const amount = plan.monthly_price_cents ? "$" + (plan.monthly_price_cents / 100).toLocaleString("en-US", { minimumFractionDigits: plan.monthly_price_cents % 100 ? 2 : 0 }) + "/month" : "$0";
  if (plan.id === "free") return amount;
  if (!plan.available) return plan.price_label ? (plan.monthly_price_cents ? amount + " · " + plan.price_label : plan.price_label) : amount;
  return plan.price_label || amount;
}
function planAction(plan: Plan) {
  if (plan.id === "plus" && plan.available) return <PlusBilling />;
  if (plan.id === "free") return <Link className="sms-primary" href="/sms/inbox">Open pSMS inbox</Link>;
  if (plan.id === "enterprise") return <a href={contact + encodeURIComponent("pSMS " + plan.name)}>Contact sales</a>;
  return <a href={contact + encodeURIComponent("pSMS " + plan.name)}>{plan.available ? "Upgrade" : "Join the waitlist"}</a>;
}

// The hosted plans, shared by papamo.dev and papamo.dev/sms.
export function PlansSection({ plans, heading = "Plans" }: { plans: Plan[]; heading?: string }) {
  return <section className="shell sms-plans" aria-labelledby="plans">
    <h2 id="plans">{heading}</h2>
    <p>Self-hosted pSMS is free and unlimited. Plus adds papamo.dev conveniences to a hosted or self-hosted archive; Enterprise adds support.</p>
    <ul>{plans.map((plan) => <li key={plan.id} id={plan.id === "plus" ? "psms-plus" : undefined}>
      <h3>{plan.name}</h3><p className="sms-price">{price(plan)}</p>
      {plan.id === "plus" && plan.monthly_price_cents === 300 && <Image
        src="/images/psms/plus-cover.png" alt="" width={1440} height={810}
        sizes="(max-width: 700px) 90vw, 360px" style={{ width: "100%", height: "auto" }}
      />}
      <ul>{plan.perks.map((item) => <li key={item}>{item}</li>)}</ul>
      {planAction(plan)}
    </li>)}</ul>
  </section>;
}
