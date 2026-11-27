const report = (value) => parent.postMessage(value, location.origin);
// The renderer calls this when a message bubble is clicked, to star or unstar it.
window.psmsStar = (index) => report({ type: "star", index });
try {
  const wasm = await import("./wasm/psms_web_inbox.js");
  await wasm.default();
  wasm.run();
  const until = performance.now() + 15000;
  while (!wasm.set_transcript('{"messages":[],"dark":false}')) {
    if (performance.now() > until) throw Error("Graphics timeout");
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  window.addEventListener("message", (e) => {
    if (
      e.source !== parent ||
      e.origin !== location.origin ||
      e.data?.type !== "transcript"
    )
      return;
    try {
      wasm.set_transcript(JSON.stringify(e.data));
    } catch {
      report("psms-fallback");
    }
  });
  report("psms-ready");
} catch {
  report("psms-fallback");
}
