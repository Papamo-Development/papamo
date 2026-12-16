// Match the native handle turn, including the pause after it settles.
const turn = [
  { transform: "rotate(-42deg)", offset: 0 },
  { transform: "rotate(-42deg)", offset: 90 / 1600 },
  { transform: "rotate(14deg)", offset: 660 / 1600 },
  { transform: "rotate(0deg)", offset: 1060 / 1600 },
  { transform: "rotate(0deg)", offset: 1 },
].map(frame => ({ ...frame, easing: "cubic-bezier(.333,0,.667,1)" }));

export async function startVault(ready) {
  const splash = document.getElementById("pv-startup");
  const mark = splash.querySelector(".pv-start-mark");
  const handle = mark.querySelector("img");
  const logo = document.querySelector("header .brand img");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  // The server-rendered open dialog covers the first paint. Make the rest of
  // the page inert while the initial request and animation run in parallel.
  splash.close();
  splash.showModal();
  splash.oncancel = event => event.preventDefault();
  try {
    const motion = async () => {
      if (reduced.matches) return;
      await handle.decode();
      if (!reduced.matches) await handle.animate(turn, 1600).finished;
    };
    await Promise.allSettled([ready, motion(), logo.decode()]);
    if (reduced.matches || !logo.naturalWidth) return;

    const target = document.querySelector(".pv-setup-logo") || logo;
    const from = mark.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    if (!to.width || !from.width) return;
    const transform = `translate(${to.x - from.x}px, ${to.y - from.y}px) scale(${to.width / from.width})`;
    const options = { duration: 420, fill: "forwards" };
    await Promise.allSettled([
      mark.animate([{ transform: "none" }, { transform }], {
        ...options, easing: "cubic-bezier(.333,1,.667,1)",
      }).finished,
      splash.querySelector("strong").animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 120, fill: "forwards",
      }).finished,
      splash.animate([{ backgroundColor: getComputedStyle(splash).backgroundColor },
        { backgroundColor: "transparent" }], {
        duration: 175, delay: 245, fill: "forwards",
      }).finished,
    ]);
  } finally {
    splash.close();
    splash.remove();
  }
}
