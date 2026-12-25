"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, Copy } from "lucide-react";

export function CopyCode({ lines }: { lines: string[] }) {
  const code = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
    } catch {
      // Without clipboard access, select the commands so they can be copied by hand.
      if (code.current) getSelection()?.selectAllChildren(code.current);
    }
  }
  return <div className="vp-code">
    <button type="button" onClick={copy}>
      {copied ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
      <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
    </button>
    <pre><code ref={code}>{lines.map((line, i) => <span key={line} style={{ "--i": i } as CSSProperties}>{line + "\n"}</span>)}</code></pre>
  </div>;
}
