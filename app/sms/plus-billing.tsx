"use client";

import { useEffect, useState } from "react";
import "../login/style.css";

async function openBilling() {
  const response = await fetch("/login/api/plus-billing", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  if (response.status === 401) {
    window.location.replace("/login?product=psms-plus");
    return;
  }
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Could not open billing.");
  window.location.replace(result.url);
}

const billingError = (cause: unknown) =>
  cause instanceof Error ? cause.message : "Could not open billing. Please try again.";

export function PlusBilling() {
  const [error, setError] = useState("");
  const retry = () => {
    setError("");
    openBilling().catch((cause) => setError(billingError(cause)));
  };
  useEffect(() => { openBilling().catch((cause) => setError(billingError(cause))); }, []);
  return <main className="identity-shell"><section>
    <h1>Papamo Plus</h1>
    {error ? <p role="alert">{error}</p>
      : <p role="status">Opening Polar billing…</p>}
    <div className="billing-actions">
      {error && <button type="button" onClick={retry}>Retry billing</button>}
      <a href="/vault#psms-plus">Back to plans</a>
    </div>
  </section></main>;
}
