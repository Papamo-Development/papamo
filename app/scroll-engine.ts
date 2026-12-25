// Loads the scrollcraft engine for the pages that use it, and the helpers their own moves share.
export type ScrollCraftApi = { destroy: () => void; layout: () => void };
type ScrollCraftGlobal = { mount: (root: Element) => ScrollCraftApi; reduce: boolean };

declare global {
  interface Window { ScrollCraft?: ScrollCraftGlobal }
}

const ENGINE = "/scrollcraft/scrollcraft.js";

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const ease = (x: number) => x * x * (3 - 2 * x);
export const progress = (el: Element | null) => (el ? parseFloat((el as HTMLElement).style.getPropertyValue("--sc-p")) || 0 : 0);

export function loadEngine(): Promise<ScrollCraftGlobal> {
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
