"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./page.module.css";

/** Keys pressed in a recording, in seconds: shown from `show`, down at `press`, up at `release`, gone at `hide`. */
export type Moment = { show: number; press: number; release: number; hide: number; mac: string[]; pc: string[] };

/** A looping screen recording of pAutofill, with the keys pressed in it shown as key caps. */
export default function DemoVideo({ name, label, moments = [] }: { name: string; label: string; moments?: Moment[] }) {
  const video = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  const [mac, setMac] = useState(true);

  useEffect(() => {
    const onMac = !/Windows/.test(navigator.userAgent);
    const element = video.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) element.pause();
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
      src={`/videos/pautofill-${name}.mp4`}
      poster={`/images/pautofill/${name}-poster.jpg`}
      width={2176}
      height={1360}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-label={label}
    />
    <div className={`${styles.keys} ${moment ? styles.keysOn : ""}`} aria-hidden="true">
      {(moment ? (mac ? moment.mac : moment.pc) : []).map(key =>
        <kbd key={key} className={down ? styles.keyDown : undefined}>{key}</kbd>)}
    </div>
  </figure>;
}
