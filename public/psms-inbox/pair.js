// Reads the private pSMS setup from the URL fragment, removes it from the address bar,
// and lets the user copy it into the pSMS shortcut's import question.
const $ = (id) => document.getElementById(id);

function readSetup() {
  const encoded = new URLSearchParams(location.hash.slice(1)).get("s");
  if (!encoded) return null;
  try {
    const text = new TextDecoder().decode(
      Uint8Array.from(atob(encoded.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)),
    );
    const setup = JSON.parse(text);
    const valid =
      /^https:\/\/[a-z0-9.-]+\.papamo\.dev\/free\/v1\/messages$/.test(setup.endpoint) &&
      /^[0-9a-f]{64}$/.test(setup.token) &&
      /^[\x21-\x7e]{32}$/.test(setup.key);
    return valid ? JSON.stringify({ endpoint: setup.endpoint, token: setup.token, key: setup.key }) : null;
  } catch {
    return null;
  }
}

let setup = readSetup();
history.replaceState(null, "", location.pathname);
$("missing").hidden = !!setup;
$("steps").hidden = !setup;
$("copy").onclick = async () => {
  if (!setup) return;
  try {
    await navigator.clipboard.writeText(setup);
    $("copied").textContent = "Copied. Now add the pSMS shortcut.";
    $("add").focus();
  } catch {
    $("copied").textContent = "Copying failed. Tap Copy setup again.";
  }
};
window.addEventListener("pagehide", () => {
  setup = null;
});
