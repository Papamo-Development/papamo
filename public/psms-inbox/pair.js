// Reads the private pSMS setup from the URL fragment, removes it from the address bar,
// and lets the user copy it into the pSMS shortcut's import question.
const $ = (id) => document.getElementById(id);
// A Mac adds the shortcut itself and syncs it to the iPhone through iCloud. An Android phone
// uses the pSMS for Android app instead of a shortcut.
// The inbox adds ?d=android when Android was chosen there, so the Android steps also show when
// the link is opened on a computer first. &go=1 comes from the inbox's second code, for a phone
// that already has the app: it goes straight to the app.
const query = new URLSearchParams(location.search);
const onAndroid = /Android/i.test(navigator.userAgent);
const android = onAndroid || query.get("d") === "android";
const straightToApp = onAndroid && query.get("go") === "1";
document.body.dataset.device = android
  ? "android"
  : navigator.platform === "MacIntel" && navigator.maxTouchPoints < 2 ? "mac" : "phone";

function readSetup() {
  const encoded = new URLSearchParams(location.hash.slice(1)).get("s");
  if (!encoded) return null;
  try {
    const text = new TextDecoder().decode(
      Uint8Array.from(atob(encoded.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)),
    );
    const setup = JSON.parse(text);
    const valid =
      /^https:\/\/(na|sg|ws|sa)\.sms\.papamo\.dev\/free\/v1\/messages$/.test(setup.endpoint) &&
      /^[0-9a-f]{64}$/.test(setup.token) &&
      (/^[\x21-\x7e]{32}$/.test(setup.key) || (android && /^[0-9a-f]{64}$/.test(setup.key)));
    return valid ? JSON.stringify({ endpoint: setup.endpoint, token: setup.token, key: setup.key }) : null;
  } catch {
    return null;
  }
}

let setup = readSetup();
history.replaceState(null, "", location.pathname);
$("missing").hidden = !!setup;
$("steps").hidden = !setup || android;
$("android-steps").hidden = !setup || !android;

// Every region stores into the same archive, so pick the one this phone reaches fastest.
// Some networks block North America but reach the others.
const names = { na: "North America", sg: "Singapore", ws: "Warsaw", sa: "South America" };
const endpoint = (region) => `https://${region}.sms.papamo.dev/free/v1/messages`;
function pickRegion(region) {
  $("region").value = region;
}
async function probe(region) {
  const start = performance.now();
  const timeout = AbortSignal.timeout(5000);
  await fetch(`https://${region}.sms.papamo.dev/free/v1/readyz`, { mode: "no-cors", cache: "no-store", signal: timeout });
  return performance.now() - start;
}
async function chooseRegion() {
  const results = await Promise.all(
    Object.keys(names).map((region) => probe(region).then((ms) => [region, ms], () => [region, Infinity])),
  );
  const reachable = results.filter(([, ms]) => ms < Infinity).sort((a, b) => a[1] - b[1]);
  if (!reachable.length) {
    $("region-note").textContent = "No server answered. Check this iPhone's connection, or choose one and try anyway.";
    return;
  }
  pickRegion(reachable[0][0]);
  const blocked = results.filter(([, ms]) => ms === Infinity).map(([region]) => names[region]);
  $("region-note").textContent = `${names[reachable[0][0]]} is the fastest from here.` +
    (blocked.length ? ` Not reachable: ${blocked.join(", ")}.` : "");
}
if (setup) {
  // Lets the computer's pairing dialog move to the next step.
  void fetch("/sms/pair/seen", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ token: JSON.parse(setup).token }),
  }).catch(() => {});
  // Scanning the code on an Android phone starts the app download at once. The address bar no
  // longer holds the setup, so a reload does not download again.
  if (straightToApp) setTimeout(() => $("open-app").click(), 300);
  else if (onAndroid) setTimeout(() => location.assign($("android-download").href), 800);
  $("android-status").textContent = onAndroid ? "Waiting for the app on this phone…" : "Waiting for the app on your phone…";
  pickRegion(new URL(JSON.parse(setup).endpoint).hostname.split(".")[0]);
  void chooseRegion();
}
$("region").onchange = () => {
  pickRegion($("region").value);
  $("region-note").textContent = `Uploads go to ${names[$("region").value]}.`;
};
$("copy").onclick = async () => {
  if (!setup) return;
  try {
    const chosen = { ...JSON.parse(setup), endpoint: endpoint($("region").value) };
    await navigator.clipboard.writeText(JSON.stringify(chosen));
    $("copy").closest("li").classList.add("done");
    $("copied").textContent = "Copied. Now add the pSMS shortcut.";
    $("add").focus();
  } catch {
    $("copied").textContent = "Copying failed. Tap Copy setup again.";
  }
};
// The app takes the same setup as the shortcut, in a link it registers for. The setup stays in
// the fragment, so it reaches the app without being sent anywhere.
const appLink = () => {
  const chosen = JSON.stringify({ ...JSON.parse(setup), endpoint: endpoint($("region").value) });
  return "psms://pair#s=" + btoa(chosen).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
// For a phone that cannot open the link from here: paste it in pSMS under Paste a setup instead.
$("copy-android").onclick = async () => {
  if (!setup) return;
  try {
    await navigator.clipboard.writeText(appLink());
    $("android-copied").textContent = "Copied. In the Android app, tap Paste a setup instead and paste it. Then clear your clipboard.";
  } catch {
    $("android-copied").textContent = "Copying failed. Tap Copy pairing code again.";
  }
};
$("open-app").onclick = (event) => {
  event.preventDefault();
  if (!setup) return;
  location.href = appLink();
  $("android-status").textContent = "If nothing opened, install the Android app first, then tap Open the app again.";
};
// Steps whose button was used tick themselves, like Copy setup above.
for (const link of document.querySelectorAll('#steps a.button'))
  link.addEventListener("click", () => link.closest("li")?.classList.add("done"));
window.addEventListener("pagehide", () => {
  setup = null;
});

// Once pSMS stores its first message, tick off the finished steps and leave the automation open.
function finish() {
  const items = [...document.querySelectorAll("#steps > li")];
  for (const item of items.slice(0, -1)) item.classList.add("done");
  $("done").hidden = false;
  $("run-status").textContent = "Setup check received.";
  $("done").scrollIntoView({ block: "start" });
}
async function waitForFirstRun() {
  const token = setup && JSON.parse(setup).token;
  let finished = false;
  const check = async () => {
    if (finished || !token) return;
    try {
      const res = await fetch("/sms/pair/status", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token }),
        cache: "no-store",
      });
      if (res.ok && (await res.json()).used && !finished) {
        finished = true;
        // The app needs no automation step, so its first message finishes the setup.
        if (android) return void complete();
        finish();
        worked = true;
        updateFinish();
      }
    } catch {
      // Try again on the next check.
    }
  };
  // Returning from Shortcuts makes this page visible again, so check straight away.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") void check();
  });
  while (!finished && setup) {
    await check();
    await new Promise((done) => setTimeout(done, 3000));
  }
}
let worked = false;
function updateFinish() {
  $("finish").disabled = !(worked && $("auto-done").checked);
  $("finish-note").textContent = !worked ? "Run the shortcut once first." : $("auto-done").checked ? "" : "Tick the box when the automation is saved.";
}
$("auto-done").onchange = updateFinish;
// Tells the computer's pairing dialog this phone is done, so it can show the recovery kit.
async function markReady() {
  const res = await fetch("/sms/pair/ready", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ token: JSON.parse(setup).token }),
  });
  if (!res.ok) throw Error();
}
function congratulate() {
  $("steps").hidden = $("android-steps").hidden = $("finish-box").hidden = $("done").hidden = true;
  $("congrats").hidden = false;
  scrollTo(0, 0);
  $("congrats-title").focus();
}
async function complete() {
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      await markReady();
      break;
    } catch {
      await new Promise((done) => setTimeout(done, 2000));
    }
  }
  congratulate();
}
$("finish").onclick = async () => {
  if (!setup) return;
  $("finish").disabled = true;
  try {
    await markReady();
  } catch {
    $("finish-note").textContent = "Couldn't reach Papamo. Tap Next again.";
    $("finish").disabled = false;
    return;
  }
  congratulate();
};
if (setup) {
  $("finish-box").hidden = android;
  void waitForFirstRun();
}
