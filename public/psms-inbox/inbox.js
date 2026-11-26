import { remember, recall, forget } from "./device-key.js";
const $ = (id) => document.getElementById(id);
const note = (text) => {
  $("status").textContent = text;
};
const date = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});
const SETUP_SENDER = "pSMS setup";
let restoringEmpty = false;
let subject = null, sessionRecovery = null, autoRestore = true;
let key = null,
  records = [],
  groups = new Map(),
  selected = null,
  next = null,
  generation = 0,
  loading = false,
  total = null;
let textOnly = matchMedia("(forced-colors: active)").matches,
  graphic = false,
  frameOpen = false;
let currentLines = [],
  urls = [];
document.body.dataset.pane = "detail";
async function request(action, data = {}) {
  const res = await fetch("/login/api/" + action, {
    method: "POST",
    credentials: "same-origin",
    redirect: "error",
    cache: "no-store",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(data),
  });
  if (res.status === 401) {
    lock();
    location.replace("/login?product=psms");
    throw Error("Sign in to continue.");
  }
  if (!res.ok)
    throw Error("Papamo could not complete the request. Please try again.");
  return res.json();
}
async function decode(rows, cipher) {
  const list = await Promise.all(
    rows.map(async (row) => {
      try {
        if (row.sender !== "papamo:encrypted:v1") return null;
        const bytes = Uint8Array.from(atob(row.body), (c) => c.charCodeAt(0));
        const clear = await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: bytes.subarray(0, 12) },
          cipher,
          bytes.subarray(12),
        );
        const m = JSON.parse(new TextDecoder().decode(clear));
        if (typeof m.sender !== "string" || typeof m.body !== "string")
          return null;
        // Older shortcuts sent an empty message when run by hand during setup.
        if (!m.sender.trim() && !m.body.trim()) {
          m.sender = SETUP_SENDER;
          m.body =
            "Setup check: this shortcut can reach your inbox. Incoming texts will appear as their own conversations.";
        }
        return {
          sender: m.sender,
          body: m.body,
          id: row.id,
          time: row.received_at,
        };
      } catch {
        return null;
      }
    }),
  );
  return list.filter(Boolean);
}
function frameMessage() {
  if (frameOpen)
    $("canvas").contentWindow?.postMessage(
      {
        type: "transcript",
        messages: currentLines,
        dark: matchMedia("(prefers-color-scheme: dark)").matches,
      },
      location.origin,
    );
}
function layout() {
  const visual = graphic && !textOnly && currentLines.length > 0;
  $("reader").classList.toggle("visual", visual);
  $("canvas").hidden = !frameOpen || textOnly;
  $("view").setAttribute("aria-pressed", String(textOnly));
  $("view").hidden = !graphic;
}
window.addEventListener("message", (e) => {
  if (
    e.origin !== location.origin ||
    e.source !== $("canvas").contentWindow ||
    !frameOpen
  )
    return;
  if (e.data === "psms-ready") {
    graphic = true;
    frameMessage();
    layout();
  }
  if (e.data === "psms-fallback") {
    graphic = false;
    layout();
  }
});
matchMedia("(prefers-color-scheme: dark)").addEventListener(
  "change",
  frameMessage,
);
function drawThread(focus = false) {
  const rows = groups.get(selected) || [];
  $("thread").hidden = !rows.length;
  const firstRun = total === 0 && !records.length && !restoringEmpty;
  $("first-run").hidden = !firstRun;
  $("check-delivery").hidden = !firstRun && total !== null;
  $("locked").hidden = !!key || firstRun || total === null;
  $("lock").hidden = !key;
  $("empty").hidden = !key || !!rows.length;
  $("empty").textContent = groups.size
    ? "Choose a conversation."
    : total
      ? "No messages on this page could be opened with this key."
      : "Messages will appear here after your phone sends its first encrypted message.";
  $("subject").textContent = firstRun ? "Set up your hosted inbox" : selected || "Your archive";
  $("lines").replaceChildren();
  currentLines = [...rows].reverse().map((m) => {
    const li = document.createElement("li"),
      t = document.createElement("time"),
      p = document.createElement("p");
    const at = new Date(m.time * 1000);
    t.dateTime = at.toISOString();
    t.textContent = date.format(at);
    p.textContent = m.body;
    li.append(t, p);
    $("lines").append(li);
    return { time: t.textContent, body: m.body };
  });
  if (rows.length && !frameOpen) {
    frameOpen = true;
    $("canvas").src = "/psms-inbox/canvas.html";
  }
  frameMessage();
  layout();
  if (focus) $("subject").focus();
}
function drawList() {
  const nav = $("conversations");
  nav.replaceChildren();
  const query = $("search").value.trim().toLocaleLowerCase();
  for (const [name, items] of groups) {
    if (!name.toLocaleLowerCase().includes(query)) continue;
    const li = document.createElement("li"),
      b = document.createElement("button"),
      preview = document.createElement("small");
    b.type = "button";
    b.textContent = name;
    b.setAttribute("aria-current", String(name === selected));
    b.setAttribute("aria-label", name);
    preview.textContent = items[0].body.slice(0, 100);
    b.append(preview);
    li.append(b);
    nav.append(li);
    b.onclick = () => {
      selected = name;
      document.body.dataset.pane = "detail";
      $("back").hidden = false;
      drawList();
      drawThread(true);
    };
  }
}
async function regroup(cipher, ticket) {
  const list = await decode(records, cipher);
  if (ticket !== generation) return;
  groups = new Map();
  for (const m of list) {
    if (!groups.has(m.sender)) groups.set(m.sender, []);
    groups.get(m.sender).push(m);
  }
  if (!groups.has(selected)) selected = null;
  if (!selected && !matchMedia("(max-width:650px)").matches)
    selected = groups.keys().next().value ?? null;
  $("search").disabled = false;
  drawList();
  drawThread();
  return list.length;
}
async function load(append = false) {
  if (loading) return;
  loading = true;
  $("check-delivery").disabled = true;
  $("refresh").disabled = $("older").disabled = true;
  try {
    const data = await request("inbox", { offset: append ? next : 0 });
    if (subject && subject !== data.subject) { location.reload(); return; }
    subject = data.subject;
    const unique = new Map((append ? records : []).map((r) => [r.id, r]));
    for (const row of data.messages) unique.set(row.id, row);
    records = [...unique.values()];
    next = data.next_offset;
    total = data.used;
    $("older").hidden = next === null;
    $("usage").textContent =
      total.toLocaleString() +
      " messages stored" +
      (data.limit === null
        ? " · Unlimited"
        : " of " + data.limit.toLocaleString());
    $("account-usage").textContent = $("usage").textContent;
    $("account-name").textContent = data.username || "Signed in";
    if (key) {
      await regroup(key, ++generation);
      if (key) $("back").hidden = false;
    }
    if (!key && autoRestore && subject) {
      autoRestore = false;
      const saved = await recall(subject).catch(() => null);
      if (saved && !key) await unlockArchive(saved, false);
    }
    if (!key) drawThread();
    note(total === 0 ? "Waiting for your first message." : append ? "Older messages loaded." : "Archive refreshed.");
  } catch (e) {
    note(e.message);
  } finally {
    loading = false;
    $("check-delivery").disabled = false;
    $("refresh").disabled = $("older").disabled = false;
  }
}
function lock() {
  generation++;
  key = sessionRecovery = null;
  groups.clear();
  selected = null;
  currentLines = [];
  $("key").value = $("search").value = "";
  $("search").disabled = true;
  graphic = false;
  frameOpen = false;
  $("canvas").removeAttribute("src");
  document.body.dataset.pane = "detail";
  $("back").hidden = true;
  drawList();
  drawThread();
}
$("unlock").onsubmit = async (e) => {
  e.preventDefault();
  try {
    const {restoreKey} = await import("./recovery-kit.js");
    await unlockArchive(restoreKey($("key").value), $("trust-unlock").checked);
  } catch (error) { note(error.message); }
};
async function unlockArchive(raw, persist) {
  if (raw.length !== 32) {
    note("Enter the 32-character recovery key.");
    return;
  }
  const ticket = ++generation;
  try {
    const imported = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(raw),
      "AES-GCM",
      false,
      ["decrypt"],
    );
    if (ticket !== generation) return;
    key = imported;
    $("key").value = "";
    const count = await regroup(imported, ticket);
    if (ticket !== generation) return;
    if (count || (total === 0 && subject)) {
      sessionRecovery = raw;
      if (persist && subject) await remember(subject, raw).catch(() => note("Browser storage unavailable. Keep your backup key."));

    }
    document.body.dataset.pane = count ? "list" : "detail";
    $("back").hidden = false;
    if (count) {
      $("search").focus();
      note("Archive unlocked.");
    } else if (total) {
      note(
        "This key opened no loaded messages. Load an older page or try another recovery key.",
      );
      $("back").hidden = false;
    } else {
      note("Archive unlocked.");
      $("subject").focus();
    }
  } catch {
    lock();
    note("Could not unlock this archive.");
  }
}
$("back").onclick = () => {
  document.body.dataset.pane = "list";
  const target =
    $("conversations").querySelector("[aria-current=true]") || $("search");
  target.focus();
};
$("lock").onclick = () => {
  lock();
  $("key").focus();
  note("Archive locked.");
};
$("search").oninput = drawList;
$("refresh").onclick = () => load();
$("older").onclick = () => load(true);
$("view").onclick = () => {
  textOnly = !textOnly;
  layout();
};
window.addEventListener("pagehide", () => {
  lock();
  clearFiles();
});
let pairAttempt = 0, privateConfig = "";
function clearFiles() {
  pairAttempt++;
  privateConfig = "";
  for (const url of urls) URL.revokeObjectURL(url);
  urls = [];
  $("paper-key").textContent = "";
  $("paper").open = false;
  for (const id of ["shortcut", "recovery", "mobile-config"]) $(id).removeAttribute("href");
  $("kit-saved").checked = false;
  $("to-confirm").disabled = true;
  verifyStep("verify-run", "waiting", "Waiting for the setup check…");
  verifyStep("verify-text", "pending", "Finish the first check.");
  showStep(1);
}
function showStep(step, focus = false) {
  for (const section of document.querySelectorAll(".pair-step"))
    section.hidden = section.dataset.step !== String(step);
  for (const item of $("pair-steps").children) {
    const n = Number(item.dataset.step);
    item.dataset.state = n < step ? "done" : n === step ? "current" : "next";
    if (n === step) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  }
  if (focus) $("step" + step + "-title").focus();
}
for (const button of document.querySelectorAll("#pair-dialog [data-go]"))
  button.onclick = () => showStep(Number(button.dataset.go), true);
$("kit-saved").onchange = () => {
  $("to-confirm").disabled = !$("kit-saved").checked;
};
$("copy-command").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("sign-command").textContent);
    $("pair-status").textContent = "Command copied. Paste it into Terminal on your Mac.";
  } catch {
    $("pair-status").textContent = "Clipboard unavailable. Select the command and copy it.";
  }
};
function verifyStep(id, state, text) {
  $(id).dataset.state = state;
  $(id).querySelector(".verify-result").textContent = text;
}
// Watches the archive while the pairing dialog is open and confirms each setup step.
async function watchPairing(attempt, raw) {
  const live = () => attempt === pairAttempt && $("pair-dialog").open;
  const pause = () => new Promise((done) => setTimeout(done, 4000));
  let cipher, seen = null, ran = false;
  try {
    cipher = await crypto.subtle.importKey("raw", new TextEncoder().encode(raw), "AES-GCM", false, ["decrypt"]);
  } catch { return; }
  while (live()) {
    try {
      const data = await request("inbox", { offset: 0 });
      if (!live()) return;
      const rows = data.messages.filter((r) => r.sender === "papamo:encrypted:v1");
      if (!seen) seen = new Set(rows.map((r) => r.id));
      const fresh = rows.filter((r) => !seen.has(r.id));
      const opened = await decode(fresh, cipher);
      if (!live()) return;
      const setup = opened.some((m) => m.sender === SETUP_SENDER);
      const text = opened.some((m) => m.sender !== SETUP_SENDER);
      if (setup || text) ran = true;
      if (ran) {
        verifyStep("verify-run", "done", "Shortcut connected. Your upload credential and key work.");
        if (text) {
          verifyStep("verify-text", "done", "Text received. Your phone is set up.");
          $("pair-status").textContent = "Setup complete.";
          void load();
          return;
        }
        verifyStep("verify-text", "waiting", "Waiting for a text…");
      } else if (fresh.length > opened.length) {
        verifyStep("verify-run", "problem", "A message arrived, but this pairing's key cannot open it. Remove older pSMS shortcuts on the phone and install the one you just downloaded.");
      }
    } catch {
      if (!live()) return;
    }
    await pause();
  }
}
function openPairing() {
  clearFiles();
  $("make").disabled = false;
  $("pair-status").textContent = "";
  $("pair-dialog").showModal();
}
$("pair").onclick = $("setup-phone").onclick = openPairing;
$("check-delivery").onclick = async () => {
  await load();
  if (!$("locked").hidden) $("key").focus();
};
$("close").onclick = () => $("pair-dialog").close();
$("pair-dialog").addEventListener("close", clearFiles);
function replaceField(bytes, marker, value) {
  const encoder = new TextEncoder();
  const target = encoder.encode(marker.padEnd(value.length, "_"));
  let match = -1;
  for (let i = bytes.indexOf(target[0]); i >= 0; i = bytes.indexOf(target[0], i + 1)) {
    if (target.every((byte, offset) => bytes[i + offset] === byte)) {
      if (match !== -1) throw Error("Duplicate pairing field");
      match = i;
    }
  }
  if (match === -1) throw Error("Missing pairing field");
  bytes.set(encoder.encode(value), match);
}
$("make").onclick = async () => {
  const attempt = ++pairAttempt;
  $("make").disabled = true;
  $("pair-status").textContent = "Creating private pairing files…";
  try {
    const template = await fetch("/psms-inbox/workflow.plist", {
      credentials: "omit",
    });
    if (!template.ok) throw Error();
    const bytes = new Uint8Array(await template.arrayBuffer());
    if (attempt !== pairAttempt) return;
    if (!subject) throw Error();
    const known = sessionRecovery || await recall(subject).catch(() => null);
    if (!known && total > 0) { $("pair-status").textContent = "Unlock your existing archive before connecting another phone."; $("make").disabled = false; return; }
    const grant = await request("phone-pair", {subject});
    if (attempt !== pairAttempt || !$("pair-dialog").open) return;
    if (!/^[0-9a-f]{64}$/.test(grant.token)) throw Error();
    const recovery = known || Array.from(
      crypto.getRandomValues(new Uint8Array(16)),
      (b) => b.toString(16).padStart(2, "0"),
    ).join("");
    if (attempt !== pairAttempt) return;
    replaceField(bytes, "PSMS_UPLOAD_", grant.token);
    replaceField(bytes, "PSMS_KEY_", recovery);
    const {recoveryPdf,recoveryWords} = await import("./recovery-kit.js");
    const kit = await recoveryPdf(recovery, grant.username);
    if (attempt !== pairAttempt) return;
    privateConfig = JSON.stringify({endpoint:"https://na.sms.papamo.dev/free/v1/messages",token:grant.token,key:recovery});
    // Shortcuts names an imported shortcut after its signed file, so include the account.
    const label = "pSMS_" + (String(grant.username || "").replace(/[^A-Za-z0-9._-]+/g, "_").replace(/^[._]+/, "").slice(0, 32) || "Ready");
    $("shortcut").download = label + "_Encrypted.shortcut";
    $("sign-command").textContent = `cd ~/Downloads && shortcuts sign --mode anyone --input ${label}_Encrypted.shortcut --output ${label}.shortcut && open ${label}.shortcut`;
    for (const [id, body, type] of [
      ["shortcut", bytes, "application/x-apple-shortcut"],
      ["mobile-config", privateConfig, "application/json"],
      ["recovery", kit, "application/pdf"],
    ]) {
      const url = URL.createObjectURL(new Blob([body], { type }));
      urls.push(url);
      $(id).href = url;
    }
    $("paper-key").textContent = recoveryWords(recovery)?.map((w,i) => (i+1)+". "+w).join("   ") || recovery;
    sessionRecovery = recovery;
    void watchPairing(attempt, recovery);
    $("pair-status").textContent = "Pairing created. Keep these files private.";
    showStep(2, true);
    if ($("trust-create").checked) await remember(subject, recovery).catch(() => { $("pair-status").textContent = "Browser storage unavailable. Write down or download your key."; });

  } catch {
    if (attempt !== pairAttempt) return;
    $("make").disabled = false;
    $("pair-status").textContent =
      "Could not create the pairing files. Try again.";
  }
};
drawThread();
void load();

$("reader").addEventListener("focus", () => {
  if ($("reader").matches(":focus-visible") && graphic) {
    textOnly = true;
    layout();
  }
});
const browserDialog = $("browser-dialog");
let accessAttempt = 0;
function clearAccess() {
  $("browser-token").value = "";
  $("browser-secret").hidden = true;
}
function openAccess() {
  clearAccess();
  $("browser-status").textContent = "";
  browserDialog.showModal();
}
$("browser-access").onclick = openAccess;
$("browser-close").onclick = () => browserDialog.close();
browserDialog.addEventListener("close", () => {
  accessAttempt++;
  clearAccess();
  $("browser-create").disabled = $("browser-revoke").disabled = false;
});
async function changeAccess(create) {
  const attempt = ++accessAttempt;
  clearAccess();
  $("browser-create").disabled = $("browser-revoke").disabled = true;
  try {
    const data = await request(create ? "autofill-create" : "autofill-revoke");
    if (attempt !== accessAttempt) return;
    if (create) {
      $("browser-token").value = data.token;
      $("browser-secret").hidden = false;
      $("browser-token").focus();
      $("browser-token").select();
    }
    $("browser-status").textContent = create
      ? "Paste this token into the extension."
      : "Browser access revoked.";
  } catch (e) {
    if (attempt === accessAttempt) $("browser-status").textContent = e.message;
  } finally {
    if (attempt === accessAttempt)
      $("browser-create").disabled = $("browser-revoke").disabled = false;
  }
}
$("browser-create").onclick = () => changeAccess(true);
$("browser-revoke").onclick = () => changeAccess(false);
$("browser-copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("browser-token").value);
    clearAccess();
    $("browser-status").textContent = "Token copied.";
    $("browser-close").focus();
  } catch {
    $("browser-token").select();
    $("browser-status").textContent =
      "Copy the selected token using your browser.";
  }
};
if (location.hash === "#autofill") openAccess();
window.addEventListener("pagehide", () => {
  accessAttempt++;
  clearAccess();
});

const account = $("account");
document.addEventListener("click", (event) => {
  if (!account.contains(event.target)) account.open = false;
});
account.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    account.open = false;
    account.querySelector("summary").focus();
  }
});
for (const id of ["game", "sign-out"]) {
  $(id).onclick = async () => {
    $(id).disabled = true;
    try {
      if (id === "game") {
        const result = await request("game");
        location.assign(result.url);
      } else {
        await request("logout");
        lock();
        location.replace("/login");
      }
    } catch (error) {
      note(error.message);
    } finally {
      $(id).disabled = false;
    }
  };
}

$("forget-key").onclick = async () => {
  if (!subject) return;
  try {
    await forget(subject);
    autoRestore = false;
    lock();
    clearFiles();
    $("account").open = false;
    note("Device copy removed. Use your backup to unlock this archive again.");
  } catch { note("Could not remove the device copy. Try again."); }
};
// Called by the extension in its dedicated, user-opened Papamo tab.
window.connectPapamoAutofill = async () => {
  if (!subject) return {state:"loading"};
  const account = subject;
  const raw = sessionRecovery || await recall(account).catch(() => null);
  if (!raw) return {state:"needs-key"};
  const grant = await request("autofill-create", {subject:account});
  return {state:"connected",key:raw,token:grant.token,username:grant.username};
};

$("restore-empty").onclick = () => {
  restoringEmpty = true;
  drawThread();
  $("key").focus();
};

$("mobile-copy").onclick = async () => {
  if (!privateConfig) return;
  try {
    await navigator.clipboard.writeText(privateConfig);
    $("pair-status").textContent = "Private setup copied. Paste it into your own shortcut.";
  } catch { $("pair-status").textContent = "Clipboard unavailable. Save the phone configuration and copy its contents from Files."; }
};
