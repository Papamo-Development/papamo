"use client";
import { useEffect } from "react";
import { clamp01, ease, loadEngine, type ScrollCraftApi } from "../scroll-engine";

// Keep in step with the scroll rules in vault.css.
const LIVE = "(prefers-reduced-motion: no-preference) and (min-height: 540px)";
/* The mark's circle, as a fraction of the icon's width. */
const DOOR = 182 / 256;

const between = (p: number, from: number, to: number) => ease(clamp01((p - from) / (to - from)));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Mounts scrollcraft on the pVault page and drives the door, which the engine has no device for. */
export default function VaultMotion() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".vp-page");
    const act = root?.querySelector<HTMLElement>(".vp-open");
    const stage = act?.querySelector<HTMLElement>(".vp-open__stage");
    const find = (name: string) => stage?.querySelector<HTMLElement>(`[data-door${name}]`);
    const copy = find("-copy"), slot = find("-slot"), room = find("-room"), door = find(""), leaf = find("-leaf"), handle = find("-handle");
    if (!root || !act || !stage || !copy || !slot || !room || !door || !leaf || !handle) return;

    const live = matchMedia(LIVE);
    let api: ScrollCraftApi | null = null;
    let frame = 0, dead = false;
    let p = -1, drawn = -1;
    let vw = 0, vh = 0, size = 0, reach = 0, from = { x: 0, y: 0, d: 0 };

    const measure = () => {
      drawn = -1;
      stage.classList.toggle("is-live", live.matches);
      if (!live.matches) {
        for (const el of [copy, room]) el.removeAttribute("style");
        copy.inert = false;
        return;
      }
      copy.style.transform = "none";
      const box = stage.getBoundingClientRect(), icon = slot.getBoundingClientRect();
      vw = box.width; vh = box.height;
      size = Math.min(vw * 0.74, vh * 0.62);
      reach = Math.hypot(vw, vh) * 1.05;
      from = { x: icon.left - box.left + icon.width / 2, y: icon.top - box.top + icon.height / 2, d: icon.width * DOOR };
      door.style.width = door.style.height = `${size}px`;
      door.style.setProperty("--d", `${size}px`);
    };

    const draw = () => {
      if (dead) return;
      frame = requestAnimationFrame(draw);
      if (!live.matches) return;
      // Ease towards the scroll position, so a mouse wheel doesn't move the door in steps.
      const track = act.getBoundingClientRect();
      const target = clamp01(-track.top / (track.height - vh));
      p = p < 0 || Math.abs(target - p) < 0.0004 ? target : p + (target - p) * 0.16;
      if (p === drawn) return;
      drawn = p;

      const away = between(p, 0.02, 0.18);
      copy.style.opacity = String(1 - away);
      copy.style.transform = `translateY(${-away * 60}px)`;
      copy.inert = p > 0.14;

      const travel = between(p, 0.04, 0.28), burst = between(p, 0.56, 0.84);
      const d = mix(mix(from.d, size, travel), reach, burst * burst);
      const x = mix(from.x, vw / 2, travel), y = mix(from.y, vh / 2, travel);
      door.style.transform = `translate(${x - d / 2}px, ${y - d / 2}px) scale(${d / size})`;
      door.style.visibility = burst >= 1 ? "hidden" : "visible";
      handle.style.transform = `rotate(${-90 * between(p, 0.26, 0.4)}deg)`;
      leaf.style.transform = `rotateY(${-118 * between(p, 0.38, 0.62)}deg)`;
      room.style.clipPath = p < 0.3 ? "circle(0)" : burst >= 1 ? "none" : `circle(${d / 2}px at ${x - room.offsetLeft}px ${y}px)`;
    };

    measure();
    addEventListener("resize", measure);
    live.addEventListener("change", measure);
    void document.fonts?.ready.then(() => { if (!dead) measure(); });
    frame = requestAnimationFrame(draw);
    loadEngine().then((engine) => { if (!dead) api = engine.mount(root); }).catch(() => root.classList.add("vp-page--static"));

    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      removeEventListener("resize", measure);
      live.removeEventListener("change", measure);
      api?.destroy();
    };
  }, []);

  return null;
}
