"use client";

import { useCallback, useEffect, useState } from "react";
import "../login/style.css";

export function PlusBilling() {
  const [error, setError] = useState("");
  const open = useCallback(async () => {
    setError("");
    try {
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
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not open billing. Please try again.");
    }
  }, []);
  useEffect(() => { void open(); }, [open]);
  return <main className="identity-shell"><section>
    <h1>pSMS Plus</h1>
    {error ? <p role="alert">{error}</p>
      : <p role="status">Opening Polar billing…</p>}
    <div className="billing-actions">
      {error && <button type="button" onClick={open}>Retry billing</button>}
      <a href="/sms#psms-plus">Back to plans</a>
    </div>
  </section></main>;
}
