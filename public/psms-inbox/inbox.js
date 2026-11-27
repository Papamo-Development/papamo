import { remember, recall, forget } from "./device-key.js";
import { renderSVG } from "./qr.js";
const $ = (id) => document.getElementById(id);
// Appearance is a per-browser preference: "system", "light" or "dark".
const darkQuery = matchMedia("(prefers-color-scheme: dark)");
function savedTheme() {
  try {
    return localStorage.getItem("psms-theme") || "system";
  } catch {
    return "system";
  }
}
function applyTheme(theme) {
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
  else delete document.documentElement.dataset.theme;
}
const isDark = () => {
  const theme = savedTheme();
  return theme === "dark" || (theme === "system" && darkQuery.matches);
};
applyTheme(savedTheme());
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
          read: row.read === true,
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
        dark: isDark(),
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
  $("locked").hidden = !!key || firstRun || total === null;
  $("lock").hidden = !key;
  $("lock-already").hidden = !!key;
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
  markSeen(rows);
}
// Opening a conversation marks it read for every signed-in browser.
const markedRead = new Set();
function markSeen(rows) {
  if (document.visibilityState !== "visible" || $("thread").hidden) return;
  const ids = rows.filter((m) => !m.read && !markedRead.has(m.id)).map((m) => m.id);
  if (!ids.length) return;
  for (const m of rows) m.read = true;
  for (const id of ids) markedRead.add(id);
  drawList();
  request("mark-read", { ids: ids.slice(0, 500) }).catch(() => {
    for (const id of ids) markedRead.delete(id);
  });
}
function showUnread() {
  let unread = 0;
  for (const items of groups.values()) unread += items.filter((m) => !m.read && !markedRead.has(m.id)).length;
  document.title = (unread ? "(" + unread + ") " : "") + "Inbox · pSMS";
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
    const unread = items.filter((m) => !m.read && !markedRead.has(m.id)).length;
    const title = document.createElement("span");
    title.className = "who";
    title.textContent = name;
    b.append(title);
    if (unread) {
      const badge = document.createElement("span");
      badge.className = "unread";
      badge.textContent = unread > 99 ? "99+" : String(unread);
      b.append(badge);
    }
    b.dataset.unread = String(unread > 0);
    b.setAttribute("aria-current", String(name === selected));
    b.setAttribute("aria-label", unread ? name + ", " + unread + " unread" : name);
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
  showUnread();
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
async function load(append = false, quiet = false) {
  if (loading) return;
  loading = true;
  $("older").disabled = true;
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
      data.limit === null
        ? total.toLocaleString() + " messages stored"
        : total.toLocaleString() + " of " + data.limit.toLocaleString() + " messages";
    $("usage-bar").hidden = data.limit === null;
    if (data.limit !== null) {
      $("usage-bar").max = data.limit;
      $("usage-bar").value = Math.min(total, data.limit);
    }
    $("usage-meter").hidden = false;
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
    if (!quiet) note(total === 0 ? "Waiting for your first message." : append ? "Older messages loaded." : "");
    listen();
  } catch (e) {
    note(e.message);
  } finally {
    loading = false;
    $("older").disabled = false;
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
  $("settings-dialog").close();
  $("lock-dialog").showModal();
};
// Settings: appearance, phones, recovery, browser autofill and locking.
const when = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });
async function loadPhones() {
  $("phones-note").textContent = "Loading…";
  try {
    const { phones } = await request("phones");
    $("phone-list").replaceChildren(...phones.map((phone) => {
      const li = document.createElement("li"), info = document.createElement("div"),
        title = document.createElement("strong"), meta = document.createElement("small"),
        remove = document.createElement("button");
      title.textContent = "Phone connected " + when.format(new Date(phone.connected_at * 1000));
      meta.textContent = phone.last_message_at
        ? "Last message " + when.format(new Date(phone.last_message_at * 1000))
        : "No messages yet";
      remove.textContent = "Disconnect";
      remove.onclick = async () => {
        if (!confirm("Disconnect this phone? It stops sending messages until you connect it again.")) return;
        remove.disabled = true;
        try {
          await request("phone-remove", { id: phone.id });
          await loadPhones();
        } catch (error) {
          $("phones-note").textContent = error.message;
          remove.disabled = false;
        }
      };
      info.append(title, meta);
      li.append(info, remove);
      return li;
    }));
    $("phones-note").textContent = phones.length ? "" : "No phones connected yet.";
  } catch (error) {
    $("phones-note").textContent = error.message;
  }
}
$("settings").onclick = async () => {
  $("account").open = false;
  for (const radio of document.querySelectorAll('input[name="theme"]')) radio.checked = radio.value === savedTheme();
  $("recovery-locked").hidden = !!sessionRecovery;
  $("recovery-open").hidden = !sessionRecovery;
  $("phrase-box").open = false;
  $("phrase-again").textContent = "";
  $("settings-dialog").showModal();
  void loadPhones();
};
$("settings-close").onclick = () => $("settings-dialog").close();
$("settings-dialog").addEventListener("close", () => {
  $("phrase-again").textContent = "";
});
for (const radio of document.querySelectorAll('input[name="theme"]'))
  radio.onchange = () => {
    try {
      localStorage.setItem("psms-theme", radio.value);
    } catch {
      // The choice still applies until this page closes.
    }
    applyTheme(radio.value);
    frameMessage();
  };
$("settings-pair").onclick = () => {
  $("settings-dialog").close();
  openPairing();
};
$("phrase-box").addEventListener("toggle", async () => {
  if (!$("phrase-box").open || !sessionRecovery) return;
  const { recoveryWords } = await import("./recovery-kit.js");
  $("phrase-again").textContent = recoveryWords(sessionRecovery)?.map((w, i) => i + 1 + ". " + w).join("   ") || sessionRecovery;
});
$("kit-again").onclick = async () => {
  if (!sessionRecovery) return;
  const { recoveryPdf } = await import("./recovery-kit.js");
  const url = URL.createObjectURL(new Blob([await recoveryPdf(sessionRecovery, $("account-name").textContent)], { type: "application/pdf" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "pSMS-Recovery-Kit.pdf";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};
$("lock-cancel").onclick = () => $("lock-dialog").close();
$("lock-confirm").onclick = async () => {
  $("lock-dialog").close();
  if (subject) await forget(subject).catch(() => {});
  autoRestore = false;
  lock();
  clearFiles();
  $("key").focus();
  note("Archive locked. Use your recovery phrase or kit to unlock it.");
};
$("kit-file").onchange = async () => {
  const file = $("kit-file").files[0];
  $("kit-file").value = "";
  if (!file) return;
  try {
    const { keyFromKit } = await import("./recovery-kit.js");
    await unlockArchive(await keyFromKit(await file.arrayBuffer()), $("trust-unlock").checked);
  } catch (error) {
    note(error.message || "Could not read that file.");
  }
};
// New messages appear without a refresh button: check the stored count while the tab is visible.
async function checkForNew() {
  if (loading || document.visibilityState !== "visible" || total === null) return;
  try {
    const { used } = await request("archive");
    if (typeof used === "number" && used !== total) await load(false, true);
  } catch {
    // Try again on the next check.
  }
}
setInterval(checkForNew, 30000);
document.addEventListener("visibilitychange", () => {
  checkForNew();
  if (document.visibilityState === "visible" && selected) markSeen(groups.get(selected) || []);
});
window.addEventListener("focus", checkForNew);
// Pushed arrivals from the archive; the 30-second check above is the fallback.
let feed = null;
function listen() {
  if (feed || typeof EventSource === "undefined") return;
  feed = new EventSource("/sms/inbox/events");
  feed.addEventListener("arrival", () => void load(false, true));
  feed.addEventListener("ready", checkForNew);
}
$("search").oninput = drawList;
$("older").onclick = () => load(true);
$("view").onclick = () => {
  textOnly = !textOnly;
  layout();
};
window.addEventListener("pagehide", () => {
  lock();
  clearFiles();
});
let pairAttempt = 0, phoneLink = "", phoneToken = "", pairRecovery = "";
let kitDownloaded = false;
const onIPhone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const onMac = !onIPhone && navigator.platform === "MacIntel";
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
function clearFiles() {
  pairAttempt++;
  phoneLink = phoneToken = pairRecovery = "";
  $("open-phone").removeAttribute("href");
  $("open-mac").removeAttribute("href");
  $("pair-qr").replaceChildren();
  hideQrAgain();
  for (const url of urls) URL.revokeObjectURL(url);
  urls = [];
  $("paper-key").textContent = "";
  $("paper").open = false;
  $("recovery").removeAttribute("href");
  $("kit-saved").checked = false;
  kitDownloaded = false;
  $("to-confirm").disabled = true;
  verifyStep("verify-text", "waiting", "Waiting for pSMS…");
  showStep(1, "reset");
}
let furthestStep = 1;
function showStep(step, focus = false) {
  furthestStep = step === 1 && focus === "reset" ? 1 : Math.max(furthestStep, step);
  for (const section of document.querySelectorAll(".pair-step"))
    section.hidden = section.dataset.step !== String(step);
  for (const item of $("pair-steps").children) {
    const n = Number(item.dataset.step);
    item.dataset.state = n < step ? "done" : n === step ? "current" : n <= furthestStep ? "reached" : "next";
    if (n === step) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  }
  if (focus === true) $("pair-title").focus();
}
// Finished steps in the progress bar act as links back, for example to show the QR code again.
$("pair-steps").addEventListener("click", (event) => {
  const item = event.target.closest("li");
  if (!document.querySelector('.pair-step[data-step="3"]').hidden) return;
  if (item?.dataset.state === "done" || item?.dataset.state === "reached") showStep(Number(item.dataset.step), true);
});
function hideQrAgain() {
  $("qr-again").replaceChildren();
  $("qr-again").hidden = true;
  $("qr-again-toggle").textContent = "Show QR code again";
  $("qr-again-toggle").setAttribute("aria-expanded", "false");
}
$("qr-again-toggle").onclick = () => {
  if (!$("qr-again").hidden) return hideQrAgain();
  const code = $("pair-qr").querySelector("svg");
  if (!code) return;
  $("qr-again").replaceChildren(code.cloneNode(true));
  $("qr-again").hidden = false;
  $("qr-again-toggle").textContent = "Hide QR code";
  $("qr-again-toggle").setAttribute("aria-expanded", "true");
};
// The recovery kit is the only way back into the archive, so the last step can't be skipped:
// Done unlocks after downloading the kit or confirming the words were written down.
const updateDone = () => {
  $("to-confirm").disabled = !(kitDownloaded || $("kit-saved").checked);
};
$("recovery").addEventListener("click", () => {
  kitDownloaded = true;
  updateDone();
});
$("pair-dialog").addEventListener("cancel", (event) => {
  if (!document.querySelector('.pair-step[data-step="3"]').hidden) event.preventDefault();
});
$("kit-saved").onchange = updateDone;
$("to-confirm").addEventListener("click", async () => {
  if ($("trust-create").checked && subject && pairRecovery) {
    const kept = await remember(subject, pairRecovery).then(() => true, () => false);
    if (!kept) {
      $("pair-status").textContent = "This browser could not remember the archive. Keep your recovery kit.";
      return;
    }
  }
  $("pair-dialog").close();
  note("Phone connected.");
});
$("copy-link").onclick = async () => {
  if (!phoneLink) return;
  try {
    await navigator.clipboard.writeText(phoneLink);
    $("pair-status").textContent = "Link copied. Open it on your iPhone, then clear your clipboard.";
  } catch {
    $("pair-status").textContent = "Copying failed. Try again.";
  }
};
function verifyStep(id, state, text) {
  $(id).dataset.state = state;
  $(id).querySelector(".verify-result").textContent = text;
}
function scanStep() {
  return !$("pair-qr").closest(".pair-step").hidden;
}
function scanned(message) {
  if (!$("pair-dialog").open || !scanStep()) return;
  $("pair-status").textContent = message;
  showStep(2, true);
}
// Opening the setup page on this device needs no round trip.
for (const id of ["open-mac", "open-phone"])
  $(id).addEventListener("click", () => setTimeout(() => scanned("Setup page opened."), 300));
let checkScan = () => {};
// Background tabs pause timers, so check again as soon as this tab is visible.
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") checkScan();
});
// Follows the phone: opened the setup page, stored its first message, finished the setup page.
async function watchScan(attempt) {
  const live = () => attempt === pairAttempt && $("pair-dialog").open;
  let advanced = false, worked = false;
  const check = async () => {
    try {
      const state = await request("pair-opened", { token: phoneToken });
      if (!live()) return;
      if (state.opened && !advanced) {
        advanced = true;
        scanned("Setup page opened.");
      }
      if (state.used && !worked) {
        worked = true;
        verifyStep("verify-text", "done", "pSMS works. Finish the automation on your iPhone, then tap Next there.");
      }
      if (state.ready) {
        $("pair-status").textContent = "";
        showStep(3, true);
        void load();
        checkScan = () => {};
        return true;
      }
    } catch {
      // Keep waiting; the next check may succeed.
    }
  };
  checkScan = () => live() && void check();
  while (live()) {
    if (await check()) return;
    await pause(2500);
  }
}
// Watches the archive while the pairing dialog is open and confirms each setup step.
async function watchPairing(attempt, raw) {
  const live = () => attempt === pairAttempt && $("pair-dialog").open;
  let cipher, seen = null;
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
      if (opened.length) {
        verifyStep("verify-text", "done", "pSMS works. Finish the automation on your iPhone, then tap Next there.");
        void load();
        return;
      }
      if (fresh.length)
        verifyStep("verify-text", "problem", "A message arrived that this key can't open. Delete older pSMS shortcuts on the iPhone and scan again.");
    } catch {
      if (!live()) return;
    }
    await pause(4000);
  }
}
function openPairing() {
  clearFiles();
  $("pair-status").textContent = "";
  $("pair-dialog").showModal();
  void createPairing();
}
$("pair").onclick = $("setup-phone").onclick = openPairing;
for (const button of document.querySelectorAll("#pair-dialog [data-close]"))
  button.onclick = () => $("pair-dialog").close();
$("pair-dialog").addEventListener("close", clearFiles);
async function createPairing() {
  const attempt = pairAttempt;
  $("pair-status").textContent = "Preparing your code…";
  try {
    if (!subject) throw Error();
    const known = sessionRecovery || await recall(subject).catch(() => null);
    if (!known && total > 0) {
      $("pair-status").textContent = "Unlock your archive first, then connect another phone.";
      return;
    }
    const grant = await request("phone-pair", {subject});
    if (attempt !== pairAttempt || !$("pair-dialog").open) return;
    if (!/^[0-9a-f]{64}$/.test(grant.token)) throw Error();
    const recovery = known || Array.from(
      crypto.getRandomValues(new Uint8Array(16)),
      (b) => b.toString(16).padStart(2, "0"),
    ).join("");
    const {recoveryPdf,recoveryWords} = await import("./recovery-kit.js");
    const kit = await recoveryPdf(recovery, grant.username);
    if (attempt !== pairAttempt) return;
    const setup = JSON.stringify({endpoint:"https://na.sms.papamo.dev/free/v1/messages",token:grant.token,key:recovery});
    phoneLink = location.origin + "/sms/pair#s=" + btoa(setup).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    phoneToken = grant.token;
    pairRecovery = recovery;
    $("open-phone").href = phoneLink;
    $("open-mac").href = phoneLink;
    $("mac-here").hidden = !onMac;
    $("scan-hint").hidden = onMac;
    $("phone-here").hidden = !onIPhone;
    $("phone-elsewhere").hidden = onIPhone;
    const svg = new DOMParser().parseFromString(renderSVG(phoneLink, { border: 2 }), "image/svg+xml").documentElement;
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "QR code that opens pSMS setup on your iPhone");
    $("pair-qr").replaceChildren(svg);
    const kitUrl = URL.createObjectURL(new Blob([kit], { type: "application/pdf" }));
    urls.push(kitUrl);
    $("recovery").href = kitUrl;
    $("paper-key").textContent = recoveryWords(recovery)?.map((w,i) => (i+1)+". "+w).join("   ") || recovery;
    sessionRecovery = recovery;
    $("pair-status").textContent = "";
    void watchScan(attempt);
    void watchPairing(attempt, recovery);
  } catch {
    if (attempt !== pairAttempt) return;
    $("pair-status").textContent = "Could not prepare the code. Close and try again.";
  }
}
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


