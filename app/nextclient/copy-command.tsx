"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import styles from "./page.module.css";

/** A terminal command with a button that copies it. The button keeps its size in every state. */
export function CopyCommand({ command }: { command: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setState("copied");
    } catch {
      setState("failed");
    }
    window.setTimeout(() => setState("idle"), 2000);
  };
  return <div className={styles.commandRow}>
    <pre className={styles.command}><code>{command}</code></pre>
    <button type="button" className={styles.copy} onClick={() => void copy()} aria-label="Copy the install command">
      {state === "copied" ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
      <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Select it" : "Copy"}</span>
    </button>
  </div>;
}
