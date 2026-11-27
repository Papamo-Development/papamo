"use client";

import { useState } from "react";

export function PlusBilling() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function open() {
    setPending(true);
    setError("");
    try {
      const response = await fetch("/login/api/plus-billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      if (response.status === 401) {
        window.location.assign("/login?product=psms");
        return;
      }
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not open billing.");
      window.location.assign(result.url);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not open billing. Please try again.");
      setPending(false);
    }
  }
  return <>
    <button type="button" onClick={open} disabled={pending} aria-busy={pending}>
      {pending ? "Opening billing…" : "Subscribe or manage Plus"}
    </button>
    {error && <p role="alert">{error}</p>}
  </>;
}
