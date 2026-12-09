"use client";
import { useSyncExternalStore } from "react";

// Which pAutofill for desktop download suits this visitor. The Mac disk image is universal and
// the Windows build is x64, which Windows on Arm also runs. Phones and tablets get none.
type System = "mac" | "windows" | "linux" | null;
type Links = { mac: string; windows: string };

function detect(): System {
  const hints = (navigator as Navigator & { userAgentData?: { platform: string; mobile: boolean } }).userAgentData;
  const os = hints?.platform || navigator.platform || navigator.userAgent;
  const ua = navigator.userAgent;
  if (hints?.mobile || /Android|iPhone|iPad|iPod|CrOS/i.test(ua) || (/Mac/i.test(os) && navigator.maxTouchPoints > 1)) return null;
  if (/Win/i.test(os)) return "windows";
  if (/Mac/i.test(os)) return "mac";
  if (/Linux/i.test(os)) return "linux";
  return null;
}

// The system never changes while the page is open, so there is nothing to subscribe to. The
// server, which cannot tell, renders the neutral buttons.
const never = () => () => {};
function useSystem(): System | undefined {
  return useSyncExternalStore(never, detect, () => undefined);
}

/** The hero's link: straight to this system's download, or to the desktop section. */
export function HeroDesktopLink({ mac, windows }: Links) {
  const system = useSystem();
  if (system === "mac") return <a href={mac}>Download for Mac</a>;
  if (system === "windows") return <a href={windows}>Download for Windows</a>;
  return <a href="#desktop">{system === "linux" ? "Desktop app for Windows and Mac" : "Download for Windows or Mac"}</a>;
}

/** The desktop section's buttons, this system's first and highlighted. */
export function DesktopButtons({ mac, windows }: Links) {
  const system = useSystem();
  const buttons = [
    { key: "windows", href: windows, label: "Download for Windows" },
    { key: "mac", href: mac, label: "Download for Mac" },
  ];
  // Until the system is known, and on others, neither button leads, so no one sees the wrong
  // one highlighted first.
  if (system === "mac") buttons.reverse();
  const lead = system === "mac" || system === "windows" ? buttons[0].key : "";
  return <>
    <div className="sms-actions">
      {buttons.map(b => <a key={b.key} className={b.key === lead ? "sms-primary" : undefined} href={b.href}>{b.label}</a>)}
    </div>
    {system === "linux" && <p>pAutofill for Linux is coming. Until then, the extension works in Chrome and Firefox on Linux.</p>}
  </>;
}
