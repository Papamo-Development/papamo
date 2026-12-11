"use client";

import { useEffect } from "react";

type ScrollCraftApi = { destroy: () => void; layout: () => void };
type ScrollCraftGlobal = { mount: (root: Element) => ScrollCraftApi; reduce: boolean };

declare global {
  interface Window { ScrollCraft?: ScrollCraftGlobal }
}

const ENGINE = "/scrollcraft/scrollcraft.js";

/* The CRT screen in /images/papamo-hero.webp (1672 x 941), as fractions of the image. */
const PLATE = 1672 / 941;
const SCREEN = { left: 0.627, top: 0.317, width: 0.1545, height: 0.3259 };
/* The glass is keystoned: its corners as fractions of that box, clockwise from top left. */
const GLASS = [[0.0906, 0.1034], [1, 0], [0.8967, 1], [0, 0.9348]];
const RECT = [[0, 0], [1, 0], [1, 1], [0, 1]];

/* matrix3d that maps the w x h box onto four corners (perspective warp). */
function warp(w: number, h: number, q: number[][]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, k = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3;
  const d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  // Unit square to quad, then scale the box down to the unit square.
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${k / h},0,0,1,0,${x0},${y0},0,1)`;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => x * x * (3 - 2 * x);
const progress = (el: Element | null) => (el ? parseFloat((el as HTMLElement).style.getPropertyValue("--sc-p")) || 0 : 0);

function loadEngine(): Promise<ScrollCraftGlobal> {
  if (window.ScrollCraft) return Promise.resolve(window.ScrollCraft);
  return new Promise((resolve, reject) => {
    let script = document.querySelector<HTMLScriptElement>(`script[src="${ENGINE}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = ENGINE;
      script.async = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", () => (window.ScrollCraft ? resolve(window.ScrollCraft) : reject()));
    script.addEventListener("error", reject);
  });
}

/**
 * Mounts the scrollcraft engine on the home page and drives the two moves the
 * engine does not have: the push through the CRT, and the scroll-filled code.
 */
export default function HomeMotion() {
  useEffect(() => {
    const root = document.querySelector(".pm-home");
    if (!root) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let api: ScrollCraftApi | null = null;
    let frame = 0;
    let dead = false;

    const dive = root.querySelector<HTMLElement>(".dive");
    const scene = root.querySelector<HTMLElement>("[data-dive-scene]");
    const screen = root.querySelector<HTMLElement>("[data-dive-screen]");
    const still = root.querySelector<HTMLElement>("[data-dive-still]");
    const shade = root.querySelector<HTMLElement>("[data-dive-shade]");
    const chrome = root.querySelector<HTMLElement>("[data-dive-chrome]");
    const intro = root.querySelector<HTMLElement>("[data-dive-intro]");
    const game = root.querySelector<HTMLElement>("[data-dive-game]");
    const fill = root.querySelector<HTMLElement>("[data-fill]");
    const close = root.querySelector<HTMLElement>("[data-close]");
    const digits = fill ? Array.from(fill.querySelectorAll<HTMLElement>("[data-digit]")) : [];

    // Paint the lobby clip into the canvas on the CRT glass, cropped to cover it.
    const canvas = root.querySelector<HTMLCanvasElement>("[data-dive-canvas]");
    const video = root.querySelector<HTMLVideoElement>("[data-dive-video]");
    const ctx = canvas?.getContext("2d") ?? null;
    let lastFrame = -1;
    const paint = (src: CanvasImageSource, sw: number, sh: number) => {
      if (!ctx || !canvas || !sw || !sh) return;
      const cw = canvas.width, ch = canvas.height;
      const s = Math.max(cw / sw, ch / sh);
      ctx.drawImage(src, (cw - sw * s) / 2, (ch - sh * s) / 2, sw * s, sh * s);
    };
    const poster = new window.Image();
    poster.onload = () => { if (lastFrame < 0) paint(poster, poster.naturalWidth, poster.naturalHeight); };
    poster.src = "/images/home/lobby-frame.jpg";

    let lastDive = -1, lastFill = -1;
    let vw = 0, vh = 0, sceneW = 0, sceneH = 0, left = 0, top = 0, maxScale = 1;
    const measure = () => {
      vw = innerWidth; vh = innerHeight; lastDive = -1;
      sceneW = Math.max(vw, vh * PLATE);
      sceneH = sceneW / PLATE;
      // Centre the plate on wide screens. On a phone, keep the monitor in frame near 60% of the width.
      const cx = SCREEN.left + SCREEN.width / 2;
      left = vw >= 700 ? (vw - sceneW) / 2 : Math.min(0, Math.max(vw - sceneW, vw * 0.6 - cx * sceneW));
      top = (vh - sceneH) / 2;
      maxScale = Math.max(vw / (SCREEN.width * sceneW), vh / (SCREEN.height * sceneH)) * 1.04;
      if (scene) {
        scene.style.width = `${sceneW}px`;
        scene.style.height = `${sceneH}px`;
        scene.style.left = `${left}px`;
        scene.style.top = `${top}px`;
        scene.style.transformOrigin = `${(SCREEN.left + SCREEN.width / 2) * 100}% ${(SCREEN.top + SCREEN.height / 2) * 100}%`;
      }
    };

    const draw = () => {
      if (dead) return;
      if (video && video.readyState >= 2 && video.currentTime !== lastFrame) {
        lastFrame = video.currentTime;
        paint(video, video.videoWidth, video.videoHeight);
      }

      const p = progress(dive);
      if (p !== lastDive && scene && screen) {
        lastDive = p;
        const t = ease(clamp01((p - 0.1) / 0.5));
        const w = SCREEN.width * sceneW, h = SCREEN.height * sceneH;
        // Straighten the glass during the last stretch of the push so it fills the frame.
        const k = reduce ? 1 : 1 - clamp01((t - 0.7) / 0.3);
        screen.style.transform = warp(w, h, GLASS.map(([x, y], i) => [(x * k + RECT[i][0] * (1 - k)) * w, (y * k + RECT[i][1] * (1 - k)) * h]));
        if (reduce) {
          if (still) still.style.opacity = String(t);
        } else {
          // Scale geometrically so the push reads at a constant speed.
          const s = Math.pow(maxScale, t);
          const cx = left + (SCREEN.left + SCREEN.width / 2) * sceneW;
          const cy = top + (SCREEN.top + SCREEN.height / 2) * sceneH;
          scene.style.transform = `translate3d(${(vw / 2 - cx) * t}px, ${(vh / 2 - cy) * t}px, 0) scale(${s})`;
          screen.style.setProperty("--glass", String(1 - t));
        }
        if (shade) shade.style.opacity = String(clamp01((p - 0.55) / 0.1));
        // Keep faded-out links out of reach of the pointer and the keyboard.
        intro?.toggleAttribute("inert", p > 0.27);
        game?.toggleAttribute("inert", p < 0.6);
        if (chrome) {
          const c = clamp01(p / 0.18);
          chrome.style.opacity = String(1 - c);
          chrome.style.visibility = c >= 1 ? "hidden" : "visible";
        }
      }

      const q = progress(fill);
      if (q !== lastFill && fill) {
        lastFill = q;
        const typed = Math.round(clamp01((q - 0.42) / 0.3) * digits.length);
        digits.forEach((d, i) => d.classList.toggle("is-on", i < typed));
        fill.dataset.step = q < 0.14 ? "wait" : q < 0.3 ? "text" : q < 0.42 ? "offer" : q < 0.76 ? "fill" : "done";
      }
      // The close slides together as it comes up the screen: fully set when its top reaches 15% of the viewport.
      if (close) {
        const e = clamp01((vh - close.getBoundingClientRect().top) / (vh * 0.85));
        close.style.setProperty("--close-e", (reduce ? (e > 0.4 ? 1 : 0) : ease(e)).toFixed(4));
      }
      frame = requestAnimationFrame(draw);
    };

    // Reduced motion: hold the monitor on a still frame.
    if (reduce) video?.pause();
    else video?.play().catch(() => {});

    measure();
    addEventListener("resize", measure);
    frame = requestAnimationFrame(draw);
    loadEngine().then(sc => { if (!dead) api = sc.mount(root); }).catch(() => root.classList.add("pm-home--static"));

    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      removeEventListener("resize", measure);
      api?.destroy();
      document.documentElement.style.removeProperty("--sc-canvas");
    };
  }, []);

  return null;
}
