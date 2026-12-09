"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./page.module.css";

const slides = [
  ["01-fill-a-code.png", "Fill a verification code", "The pAutofill panel under a verification field lists a text message code and an authenticator code."],
  ["02-recent-codes.png", "Recent codes", "The Codes tab shows messages and copy controls."],
  ["03-authenticator.png", "Authenticator accounts", "The Authenticator tab shows saved accounts and their current codes."],
  ["04-import.png", "Import accounts", "Six accounts found in an import, with three ticked to fit the slots left on the plan."],
];

export default function Slideshow() {
  const [index, setIndex] = useState(0);
  const [file, title, description] = slides[index];
  function move(offset: number) {
    setIndex(current => (current + offset + slides.length) % slides.length);
  }
  return <figure aria-label="pAutofill screenshots">
    <Image src={`/images/pautofill/${file}`} width={1280} height={800} alt={description} sizes="(max-width: 700px) 100vw, 45vw" priority={index === 0} />
    <figcaption className={styles.slideControls}>
      <span aria-live="polite">{index + 1} / {slides.length} · {title}</span>
      <button type="button" onClick={() => move(-1)} aria-label="Previous screenshot">←</button>
      <button type="button" onClick={() => move(1)} aria-label="Next screenshot">→</button>
    </figcaption>
  </figure>;
}
