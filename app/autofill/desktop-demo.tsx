"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./page.module.css";

// When keys are pressed in the recording, in seconds: the keys show from `show`, go down at
// `press`, come back up at `release` and fade at `hide`. Timed to
// public/videos/pautofill-desktop-demo.mp4: the picker opens at 1.8s and Return fills at 6.0s.
const moments = [
  { show: 0.9, press: 1.6, release: 1.95, hide: 2.9, mac: ["⌃", "⌥", "Space"], pc: ["Ctrl", "Alt", "Space"] },
  { show: 5.2, press: 5.85, release: 6.15, hide: 7.0, mac: ["↩ Return"], pc: ["↵ Enter"] },
];

export default function DesktopDemo() {
  const video = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  const [mac, setMac] = useState(true);

  useEffect(() => {
    const onMac = !/Windows/.test(navigator.userAgent);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const element = video.current;
    if (!element) return;
    if (reduce) element.pause();
    let frame = 0;
    const tick = () => {
      setMac(onMac);
      setTime(element.currentTime);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const moment = moments.find(m => time >= m.show && time < m.hide);
  const down = moment && time >= moment.press && time < moment.release;

  return <figure className={styles.demo}>
    <video
      ref={video}
      src="/videos/pautofill-desktop-demo.mp4"
      poster="/images/pautofill/desktop-demo-poster.jpg"
      width={2176}
      height={1360}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-label="A VPN app asks for an authenticator code. Pressing the pAutofill shortcut opens the picker under the field, typing vpn finds the OpenVPN code, and Return types it into the field."
    />
    <div className={`${styles.keys} ${moment ? styles.keysOn : ""}`} aria-hidden="true">
      {(moment ? (mac ? moment.mac : moment.pc) : []).map(key =>
        <kbd key={key} className={down ? styles.keyDown : undefined}>{key}</kbd>)}
    </div>
  </figure>;
}
