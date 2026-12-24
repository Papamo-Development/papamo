import { startVault } from "./startup.js";
import { createVault } from "./vault.js";
import { emailCodes } from "./email-codes.js";
import { remember, recall, forget as forgetKey, keepKit, touchKit, keptKit, dropKit, passwordKit, savePassword, openPassword, forgetPassword } from "./device-key.js";
import { renderSVG } from "./qr.js";
function smsKeyBytes(raw) {
  return /^[0-9a-f]{64}$/.test(raw) ? Uint8Array.from(raw.match(/../g), b => parseInt(b,16)) : new TextEncoder().encode(raw);
}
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
const SETUP_SENDER = "pSMS setup";
// Setup checks the shortcut sends. The pVault spellings came from apps named pVault (0.1.34 to 0.1.36).
const SETUP_SENDERS = new Set([SETUP_SENDER, "pSMS probe", "pVault setup", "pVault probe"]);
let starredOnly = false, shownRows = [];
// Starring syncs to every inbox and to the desktop and CLI through the archive API.
async function toggleStar(m) {
  const next = !m.starred;
  m.starred = next;
  for (const r of records) if (r.id === m.id) r.starred = next;
  drawThread();
  try {
    await request("message-update", { id: m.id, starred: next });
    note(next ? "Starred." : "Unstarred.");
  } catch (error) {
    m.starred = !next;
    for (const r of records) if (r.id === m.id) r.starred = !next;
    drawThread();
    note(error.message);
  }
}
let restoringEmpty = false;
// Remember messages on this browser: the choice, and whether this key is saved.
let trust = true, remembered = false;
// Counts locks and wipes, so saving a key that finishes after one leaves nothing behind.
let locks = 0, wipes = 0;
// Forgetting an archive's key also ends the open vault, in every tab.
const forget = (name) => Promise.all([forgetKey(name), dropKit(subject)]);
// A 24-word kit that opens the passwords, waiting for the older kit that opens the messages.
let held = null;
// The kit sealed with the Papamo password, if that unlocks this browser.
let sealedKit = null;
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
// A team member can open an inbox shared with them. Saved keys are kept per inbox.
let activeInbox = null;
try { activeInbox = Number(localStorage.getItem("psms-inbox")) || null; } catch {}
const vault = () => subject + (activeInbox ? ":inbox:" + activeInbox : "");
const pv = createVault({
  pair: openPairing,
  canCreate: () => total === 0 && !sessionRecovery && !activeInbox,
  status: () => ({
    messages: !!key,
    ready: total !== null,
    stored: total > 0 || restoringEmpty,
    legacy: !!key && total > 0 && sessionRecovery?.length === 32 && !activeInbox,
    older: !!held,
    password: !!sealedKit && !activeInbox,
  }),
  unlockPassword,
  remember(on) {
    if (on !== undefined) trust = on;
    return trust;
  },
  async unlock(words) {
    const {restoreKey, vaultEntropy} = await import("./recovery-kit.js");
    const found = words.toLowerCase().split(/[^a-z]+/).filter(Boolean).length;
    // The words, or an original key typed as it was printed.
    if (/\s/.test(words.trim()) && found !== 12 && found !== 24)
      throw Error("Found " + found + (found === 1 ? " word" : " words") + ". Enter all 12 or 24, in order.");
    await unlockKit(await restoreKey(words), vaultEntropy(words));
  },
  reset: () => request("vault-reset"),
  retitle: showUnread,
  connecting: () => !!autofillView && autofillView !== "done",
  lock() {
    locks++;
    autoRestore = false;
    if (subject) void forget(vault()).catch(() => {});
    lock();
    clearFiles();
  },
  // Passwords always lock when left alone. Remembered messages stay open, as they do on reload.
  active: touchKit,
  idle() {
    locks++;
    void dropKit();
    if (remembered) pv.lock();
    else this.lock();
  },
});
const ownOnly = /^(team|admin-)/;
async function request(action, data = {}, deviceKey = sessionRecovery, signal) {
  if (activeInbox && !ownOnly.test(action)) data = { ...data, inbox: activeInbox };
  const headers = { "content-type": "application/json" };
  if (deviceKey?.length === 64) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("pVault/sms-writer/v2:" + deviceKey));
    headers["x-pvault-writer"] = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,"0")).join("");
  }
  const res = await fetch("/login/api/" + action, {
    signal,
    method: "POST",
    credentials: "same-origin",
    redirect: "error",
    cache: "no-store",
    headers,
    body: JSON.stringify(data),
  });
  if (res.status === 401) {
    lock();
    const tab = /^\/vault\/(\w+)$/.exec(location.pathname)?.[1];
    location.replace(tab ? "/login?product=pvault&tab=" + tab : "/login?product=psms");
    throw Error("Sign in to continue.");
  }
  if (!res.ok) {
    const failure = await res.json().catch(() => null);
    throw Error(failure?.error || "Papamo could not complete the request. Please try again.");
  }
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
        // From pSMS for Mac: the group chat, files, the message replied to and tapbacks.
        const events = (await Promise.all((Array.isArray(row.reactions) ? row.reactions : []).map((r) => openEnvelope(r.envelope, cipher))))
          .filter((r) => r && typeof r.kind === "string");
        const isChange = (r) => r.kind === "edit" || r.kind === "unsend";
        const reactions = events.filter((r) => !isChange(r));
        // Edited or unsent on the sender's device after pSMS for Mac copied it.
        const change = events.filter(isChange).sort((a, b) => (b.at || 0) - (a.at || 0))[0];
        if (change?.kind === "edit" && typeof change.text === "string") m.body = change.text;
        const files = change?.kind === "unsend" ? [] : Array.isArray(m.attachments) ? m.attachments.filter((f) => f && typeof f === "object") : [];
        if (change?.kind === "unsend") m.body = "";
        while (files.length < Math.min(Number(row.attachments) || 0, 10)) files.push({ type: "application/octet-stream", name: "File" });
        return {
          sender: m.sender,
          body: m.body,
          id: row.id,
          time: row.received_at,
          read: row.read === true,
          starred: row.starred === true,
          contact: typeof m.thread === "string" ? null : row.contact_id || null,
          outgoing: m.direction === "out",
          thread: typeof m.thread === "string" && /^[0-9a-f]{32}$/.test(m.thread) ? m.thread : null,
          files,
          replyTo: typeof m.reply_to === "string" ? m.reply_to : null,
          reactions,
          edited: change?.kind === "edit",
          unsent: change?.kind === "unsend",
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
let richThread = false;
function layout() {
  const visual = graphic && !textOnly && !richThread && currentLines.length > 0;
  $("reader").classList.toggle("visual", visual);
  $("canvas").hidden = !frameOpen || textOnly || richThread;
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
  // The canvas reports a click on a bubble by its position in the transcript.
  if (e.data?.type === "star" && Number.isInteger(e.data.index) && shownRows[e.data.index]) {
    void toggleStar(shownRows[e.data.index]);
    return;
  }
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
  pv.archiveChanged();
  const rows = groups.get(selected) || [];
  const waiting = pending.some((r) => r.to === targetOf(selected) && r.status !== "sent");
  $("thread").hidden = !rows.length && !draft && !waiting;
  $("new-message").hidden = !key;
  const firstRun = total === 0 && !records.length && !restoringEmpty && !key;
  $("first-run").hidden = !firstRun;
  $("lock").hidden = !key;
  $("lock-already").hidden = !!key;
  $("empty").hidden = !key || !!rows.length || draft || waiting;
  $("empty").textContent = groups.size
    ? "Choose a conversation."
    : total
      ? "No messages on this page could be opened with this key."
      : "Messages will appear here after your phone sends its first encrypted message.";
  if (draft) {
    // A new conversation: who to text, then the usual composer below.
    const to = document.createElement("input");
    to.id = "to";
    to.type = "tel";
    to.autocomplete = "tel";
    to.placeholder = "Phone number or email";
    to.setAttribute("aria-label", "To");
    to.value = draftTo;
    to.oninput = () => (draftTo = to.value);
    to.onkeydown = (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        $("reply").focus();
      }
    };
    const label = document.createElement("span");
    label.textContent = "To:";
    $("subject").replaceChildren(label, to);
    closeCard();
  } else if (chatOf(selected) && rows.length) {
    const chat = chatOf(selected), title = document.createElement("span"), members = document.createElement("small");
    title.textContent = titleOf(selected);
    members.textContent = Array.isArray(chat.members) ? chat.members.length + " people" : "";
    $("subject").replaceChildren(avatar({ fn: titleOf(selected) }, selected), title, members);
    closeCard();
  } else if (selected && !firstRun && rows.length) {
    const open = document.createElement("button");
    open.type = "button";
    open.className = "contact-open";
    open.setAttribute("aria-expanded", String(!$("contact-panel").hidden));
    open.setAttribute("aria-controls", "contact-panel");
    const name = document.createElement("span");
    name.textContent = cardFor(selected)?.fn || selected;
    open.append(avatar(cardFor(selected), selected), name);
    open.onclick = () => ($("contact-panel").hidden ? openCard() : closeCard());
    $("subject").replaceChildren(open);
  } else {
    $("subject").textContent = firstRun ? "Set up your hosted inbox" : selected || "Your archive";
    closeCard();
  }
  if (!$("contact-panel").hidden) showCard();
  $("lines").replaceChildren();
  // Like Messages, show a centred time only where the conversation picks up after a gap.
  let previous = 0;
  currentLines = [...rows].reverse().map((m) => {
    const li = document.createElement("li"),
      t = document.createElement("time"),
      p = document.createElement("p");
    const at = new Date(m.time * 1000);
    const gap = m.time - previous > 3600;
    previous = m.time;
    t.dateTime = at.toISOString();
    t.textContent = gapLabel(at);
    t.hidden = !gap;
    p.textContent = m.unsent ? "This message was unsent." : m.body;
    if (m.unsent) p.classList.add("unsent");
    p.hidden = !m.unsent && !m.body && m.files.length > 0;
    const extras = [];
    if (chatOf(selected) && !m.outgoing) {
      const from = document.createElement("small");
      from.className = "from";
      from.textContent = nameOf(m.sender);
      extras.push(from);
    }
    const quoted = m.replyTo && rows.find((x) => x.id === m.replyTo);
    if (quoted) {
      const q = document.createElement("blockquote");
      q.textContent = "↪ " + (quoted.body || "Photo").slice(0, 80);
      extras.push(q);
    }
    m.files.forEach((f, index) => extras.push(fileView(m, f, index)));
    const star = document.createElement("button");
    star.type = "button";
    star.className = "star";
    star.textContent = m.starred ? "★" : "☆";
    star.setAttribute("aria-pressed", String(m.starred));
    star.setAttribute("aria-label", m.starred ? "Unstar message" : "Star message");
    star.onclick = () => toggleStar(m);
    li.dataset.starred = String(m.starred);
    li.dataset.out = String(m.outgoing);
    // One stacked cell: who said it, the quoted reply, photos, the text and tapbacks.
    const body = document.createElement("div");
    body.className = "body";
    body.append(...extras, p);
    if (m.edited) {
      const e = document.createElement("small");
      e.className = "reactions";
      e.textContent = "Edited";
      body.append(e);
    }
    if (m.reactions.length) {
      const r = document.createElement("small");
      r.className = "reactions";
      r.textContent = m.reactions.map((x) => (REACTIONS[x.kind] || "•") + " " + (x.from === "me" ? "You" : nameOf(x.from))).join(" · ");
      body.append(r);
    }
    li.append(t, body, star);
    $("lines").append(li);
    return { time: gap ? t.textContent : "", body: m.body || (m.files.length ? "📷 Photo" : ""), starred: m.starred, outgoing: m.outgoing };
  });
  shownRows = [...rows].reverse();
  // Replies still in the outbox follow the conversation until the Mac reports them sent.
  for (const r of pending.filter((r) => r.to === targetOf(selected) && r.status !== "sent").reverse()) {
    const li = document.createElement("li"), p = document.createElement("p"), s = document.createElement("small");
    li.dataset.out = "true";
    li.dataset.pending = r.status;
    p.textContent = r.body;
    s.textContent = statusText(r);
    li.append(p, s);
    if (r.status === "failed" || r.status === "queued") {
      const drop = document.createElement("button");
      drop.type = "button";
      drop.className = "link";
      drop.textContent = r.status === "failed" ? "Remove" : "Cancel";
      drop.onclick = async () => {
        try { await request("outbox-cancel", { id: r.id }); } catch (e) { note(e.message); }
        await loadOutbox();
      };
      li.append(drop);
    }
    $("lines").append(li);
    currentLines.push({ time: "", body: r.body, outgoing: true, status: statusText(r) });
  }
  // Keep the newest message in view when a conversation opens or a message is added.
  const shownKey = selected + "|" + $("lines").children.length + "|" + ($("lines").lastElementChild?.textContent || "");
  if (shownKey !== lastShown) {
    lastShown = shownKey;
    requestAnimationFrame(() => { $("reader").scrollTop = $("reader").scrollHeight; });
  }
  $("composer").hidden = !key || !(draft || replyable(selected));
  $("reply-hint").hidden = $("composer").hidden || hasComputer !== false;
  richThread = rows.some((m) => m.files.length || m.reactions.length || m.replyTo || m.thread);
  if (rows.length && !frameOpen) {
    frameOpen = true;
    $("canvas").src = "/psms-inbox/canvas.html";
  }
  frameMessage();
  layout();
  if (focus) (draft ? $("to") : $("subject")).focus();
  markSeen(rows);
}
// Replies: sealed in this browser and queued for pSMS for Mac, which sends them through Messages.
let lastShown = "";
// A new conversation being written, and where it went until the Mac stores the sent copy.
let draft = false, draftTo = "", sentTo = null;
$("new-message").onclick = () => {
  draft = true;
  draftTo = "";
  selected = null;
  document.body.dataset.pane = "detail";
  $("back").hidden = false;
  drawList();
  drawThread(true);
};
// Notifications for texts that arrive while this tab is in the background.
let newestSeen = null;
const notifyOn = () => {
  try {
    return localStorage.getItem("psms-notify") === "on" && "Notification" in window && Notification.permission === "granted";
  } catch {
    return false;
  }
};
function announce(list) {
  const incoming = list.filter((m) => !m.outgoing);
  const newest = Math.max(0, ...incoming.map((m) => m.time || 0));
  if (newestSeen !== null && notifyOn() && !(document.visibilityState === "visible" && document.hasFocus())) {
    for (const m of incoming.filter((m) => m.time > newestSeen).slice(0, 5)) {
      const alert = new Notification(cardFor(groupOf(m.sender))?.fn || m.sender, { body: m.body.slice(0, 180), tag: m.id, icon: "/sms/icon.svg" });
      alert.onclick = () => {
        window.focus();
        selected = groupOf(m.sender);
        draft = false;
        document.body.dataset.pane = "detail";
        drawList();
        drawThread();
        alert.close();
      };
    }
  }
  newestSeen = Math.max(newestSeen ?? 0, newest);
}
let pending = [], hasComputer = null, computerSeen = null;
const ago = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
function sinceText(at) {
  const minutes = Math.round((Date.now() / 1000 - at) / 60);
  if (minutes < 60) return ago.format(-minutes, "minute");
  if (minutes < 48 * 60) return ago.format(-Math.round(minutes / 60), "hour");
  return ago.format(-Math.round(minutes / 1440), "day");
}
const replyable = (name) =>
  chatOf(name) ? !!targetOf(name) : !!name && !SETUP_SENDERS.has(name) && /^[+\d][\d\s().-]{2,}$|@/.test(name);
function statusText(r) {
  if (r.status === "queued" && r.sendAt && r.sendAt > Date.now() / 1000)
    return "Scheduled for " + new Date(r.sendAt * 1000).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" });
  if (r.status === "failed") return "Not sent: " + (r.error || "The Mac app could not send it.");
  if (r.status === "sending") return "Sending from your Mac…";
  if (hasComputer === false) return "Waiting for the Mac app";
  // The Mac checks in every few seconds while pSMS is open; queued texts wait for it safely.
  if (computerSeen && Date.now() / 1000 - computerSeen > 120)
    return "Queued. Your Mac was last online " + sinceText(computerSeen) + "; it sends this when the app is back.";
  return "Waiting for your Mac…";
}
async function loadOutbox() {
  if (!key || !sessionRecovery) return;
  try {
    const [{ messages, computer_seen_at }, phones] = await Promise.all([
      request("outbox"),
      hasComputer === null ? request("phones").catch(() => null) : null,
    ]);
    if (phones) hasComputer = phones.phones.some((p) => p.kind === "computer" && p.client !== "pAutofill");
    computerSeen = computer_seen_at ?? null;
    if (computerSeen) hasComputer = true;
    const opened = await Promise.all(messages.map(async (m) => {
      const value = m.envelope ? await openEnvelope(m.envelope, key) : null;
      return value && typeof value.to === "string" && typeof value.body === "string"
        ? { id: m.id, status: m.status, error: m.error, to: value.to, body: value.body, sendAt: m.send_at ?? null }
        : null;
    }));
    pending = opened.filter(Boolean);
  } catch {
    // Shown again on the next arrival.
  }
  drawThread();
}
// Is the phone still sending? iOS sometimes turns automations off without saying so. The same
// rules as pSMS for Mac, from most to least certain.
const FIX = "On your iPhone, open Shortcuts → Automation, turn pSMS back on and set it to Run Immediately.";
function healthWarning(h, now) {
  const phones = Array.isArray(h.phones) ? h.phones : [];
  const texts = phones.map((p) => p.last_message_at).filter(Number.isFinite);
  const newest = texts.length ? Math.max(...texts) : null;
  if (Number.isFinite(h.missed_at) && (newest === null || newest < h.missed_at))
    return ["Your iPhone stopped sending texts to pVault", "A text reached your Mac but not pVault. " + FIX];
  const late = phones.map((p) => p.checked_in_at).filter((t) => Number.isFinite(t) && now - t > 26 * 3600);
  if (late.length)
    return ["Your iPhone hasn't checked in for " + Math.floor((now - Math.max(...late)) / 3600) + " hours", "iOS may have turned its automations off. " + FIX];
  if (newest !== null && (h.recent_messages_7d || 0) >= 14 && now - newest > 36 * 3600)
    return ["No texts from your iPhone in " + Math.floor((now - newest) / 3600) + " hours", "That's unusual for you. If you've had texts since, check the automation. " + FIX];
  return null;
}
let healthClosed = false, healthAt = 0;
async function loadHealth() {
  if (!key || Date.now() - healthAt < 60000) return;
  healthAt = Date.now();
  try {
    const warning = healthWarning(await request("health"), Date.now() / 1000);
    $("health").hidden = !warning || healthClosed;
    if (warning) [$("health-title").textContent, $("health-detail").textContent] = warning;
  } catch {
    // Checked again in ten minutes.
  }
}
$("health-close").onclick = () => {
  healthClosed = true;
  $("health").hidden = true;
};
setInterval(loadHealth, 600000);
// Send later, like BlueBubbles' scheduled messages: the Mac sends it when it's due.
let sendAt = null;
function laterTime(choice) {
  const at = new Date();
  if (choice === "hour") return Math.floor(at.getTime() / 1000) + 3600;
  if (choice === "tonight") at.setHours(at.getHours() >= 20 ? 44 : 20, 0, 0, 0);
  if (choice === "morning") { at.setDate(at.getDate() + 1); at.setHours(9, 0, 0, 0); }
  return Math.floor(at.getTime() / 1000);
}
for (const b of document.querySelectorAll("[data-later]"))
  b.onclick = () => {
    sendAt = laterTime(b.dataset.later);
    $("later").open = false;
    $("composer").requestSubmit();
  };
$("composer").onsubmit = async (event) => {
  event.preventDefault();
  const body = $("reply").value.trim();
  const to = draft ? draftTo.trim() : targetOf(selected);
  if (!body || !to || !sessionRecovery) return;
  if (draft && !replyable(to)) {
    note("Enter a phone number or email address to text.");
    $("to")?.focus();
    return;
  }
  $("reply-send").disabled = true;
  try {
    const when = sendAt;
    sendAt = null;
    await request("outbox-send", { envelope: await seal({ to, body }), ...(when ? { send_at: when } : {}) });
    if (when) note("Scheduled for " + new Date(when * 1000).toLocaleString([], { weekday: "short", hour: "numeric", minute: "2-digit" }) + ".");
    $("reply").value = "";
    if (draft) {
      draft = false;
      draftTo = "";
      selected = sentTo = to;
    }
    await loadOutbox();
  } catch (e) {
    note(e.message);
  } finally {
    $("reply-send").disabled = false;
    $("reply").focus();
  }
};
$("reply").onkeydown = (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    $("composer").requestSubmit();
  }
};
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
  document.title = (unread ? "(" + unread + ") " : "") + document.querySelector('#pv-tabs [aria-pressed="true"]').textContent + " · pVault";
}
// Times in the Messages style: "9:54 AM", "Yesterday", "Sunday", then a short date.
const clock = new Intl.DateTimeFormat(undefined, { timeStyle: "short" });
const weekday = new Intl.DateTimeFormat(undefined, { weekday: "long" });
const shortDate = new Intl.DateTimeFormat(undefined, { dateStyle: "short" });
function dayDiff(at) {
  const start = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((start(new Date()) - start(at)) / 86400000);
}
function rowLabel(at) {
  const days = dayDiff(at);
  return days === 0 ? clock.format(at) : days === 1 ? "Yesterday" : days < 7 ? weekday.format(at) : shortDate.format(at);
}
function gapLabel(at) {
  const days = dayDiff(at);
  const day = days === 0 ? "Today" : days === 1 ? "Yesterday" : days < 7 ? weekday.format(at) : shortDate.format(at);
  return day + " " + clock.format(at);
}
// Contact cards: sealed with the archive key; manual edits win over the phone's copy.
let cards = new Map();
async function openEnvelope(envelope, cipher) {
  if (!envelope) return null;
  try {
    const bytes = Uint8Array.from(atob(envelope), (c) => c.charCodeAt(0));
    const clear = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.subarray(0, 12) }, cipher, bytes.subarray(12));
    const card = JSON.parse(new TextDecoder().decode(clear));
    return card && typeof card === "object" ? card : null;
  } catch {
    return null;
  }
}
const REACTIONS = { love: "❤️", like: "👍", dislike: "👎", laugh: "😂", emphasize: "‼️", question: "❓" };
// A phone number's last ten digits, so "+63 992 037 1891", "+639920371891" and "09920371891" are
// one person. Senders that are not phone numbers (short codes, names, emails) have none. The same
// rule as pSMS for Mac and the CLI (`phone_key`).
function phoneKey(sender) {
  if (!sender || !/^[+\d\s().\-]+$/.test(sender)) return null;
  const digits = sender.replace(/\D/g, "");
  return digits.length >= 7 ? digits.slice(-10) : null;
}
// The contact card that lists this number, for texts whose sender was written another way.
function cardByNumber(sender) {
  const key = phoneKey(sender);
  if (!key) return null;
  for (const entry of cards.values())
    if (labeled(entry.card?.tel, "mobile").some((t) => phoneKey(t.value) === key)) return entry;
  return null;
}
// The conversation a sender belongs to: the first spelling seen of the same number.
function groupOf(sender) {
  const key = phoneKey(sender);
  if (!key) return sender;
  for (const name of groups.keys()) if (phoneKey(name) === key) return name;
  return sender;
}
const nameOf = (sender) => cards.get(contactFor(sender))?.card?.fn || cardByNumber(sender)?.card?.fn || sender;
// Contact IDs as the shortcut computes them, to name people in group chats.
const contactIds = new Map();
function contactFor(sender) {
  if (!sessionRecovery || !sender) return null;
  const known = contactIds.get(sender);
  if (known !== undefined) return known;
  contactIds.set(sender, null);
  crypto.subtle.digest("SHA-256", new TextEncoder().encode("psms-contact-v1\n" + sender + "\n" + sessionRecovery)).then((d) => {
    contactIds.set(sender, [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join(""));
    drawThread();
  });
  return null;
}
// Files from pSMS for Mac: opened in this browser with the archive key. Photos show inline.
const fileCache = new Map();
async function openFile(id, index) {
  const slot = id + "/" + index;
  if (!fileCache.has(slot))
    fileCache.set(slot, (async () => {
      const { envelope } = await request("attachment", { id, index });
      const bytes = Uint8Array.from(atob(envelope), (c) => c.charCodeAt(0));
      return new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.subarray(0, 12) }, key, bytes.subarray(12)));
    })());
  return fileCache.get(slot);
}
function dataUrl(type, bytes) {
  let text = "";
  for (let i = 0; i < bytes.length; i += 32768) text += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return "data:" + type + ";base64," + btoa(text);
}
function fileView(m, f, index) {
  const type = typeof f.type === "string" ? f.type : "application/octet-stream";
  const name = typeof f.name === "string" && f.name ? f.name : "File";
  if (f.left_out) {
    const note = document.createElement("small");
    note.textContent = name + " was too large to copy.";
    return note;
  }
  if (/^image\/(jpeg|png|gif|webp)$/.test(type)) {
    const img = document.createElement("img");
    img.className = "photo";
    img.alt = name;
    img.loading = "lazy";
    // A photo that loads while you're at the newest message keeps it in view.
    img.onload = () => {
      const reader = $("reader");
      if (reader.scrollHeight - reader.scrollTop - reader.clientHeight < img.height + 80) reader.scrollTop = reader.scrollHeight;
    };
    openFile(m.id, index).then((bytes) => (img.src = dataUrl(type, bytes))).catch(() => (img.alt = "Could not open this photo."));
    return img;
  }
  const save = document.createElement("button");
  save.type = "button";
  save.className = "link";
  save.textContent = "Save " + name;
  save.onclick = async () => {
    try {
      const a = document.createElement("a");
      a.href = dataUrl(type, await openFile(m.id, index));
      a.download = name;
      a.click();
    } catch {
      note("Could not open this file.");
    }
  };
  return save;
}
// Group chats from pSMS for Mac: title, members and the Messages chat replies go to.
let chats = new Map();
const chatOf = (key) => (typeof key === "string" && key.startsWith("chat:") ? chats.get(key.slice(5)) || {} : null);
const titleOf = (key) => {
  const chat = chatOf(key);
  if (chat) return chat.title || chat.name || "Group";
  return cardFor(key)?.fn || key;
};
const targetOf = (key) => {
  const chat = chatOf(key);
  return chat ? (typeof chat.identifier === "string" ? chat.identifier : null) : key;
};
async function loadChats(cipher) {
  try {
    const { chats: rows } = await request("chats");
    const next = new Map();
    for (const row of rows || []) {
      const chat = await openEnvelope(row.envelope, cipher);
      if (chat) next.set(row.id, chat);
    }
    chats = next;
  } catch {
    // Group titles fall back to "Group" until the next load.
  }
}
async function loadCards(cipher, ticket) {
  try {
    const [data] = await Promise.all([request("contact-cards"), loadChats(cipher)]);
    const next = new Map();
    for (const row of data.cards) {
      const phone = await openEnvelope(row.phone_card, cipher);
      const manual = await openEnvelope(row.manual_card, cipher);
      if (phone || manual) next.set(row.contact_id, { phone, manual, card: manual || phone, phoneAt: row.phone_updated_at, manualAt: row.manual_updated_at });
    }
    if (ticket !== generation) return;
    cards = next;
    drawList();
    drawThread();
  } catch {
    // Names fall back to the sender until the next load.
  }
}
// The conversation's contact ID: one that has a card, else the first.
const contactOf = (name) => {
  const ids = (groups.get(name) || []).map((m) => m.contact).filter(Boolean);
  return ids.find((id) => cards.has(id)) || ids[0] || null;
};
const cardFor = (name) => (chatOf(name) ? null : cards.get(contactOf(name))?.card || cardByNumber(name)?.card || null);
function avatar(card, name, big = false) {
  const el = document.createElement("span");
  el.className = "avatar" + (big ? " big" : "");
  el.setAttribute("aria-hidden", "true");
  if (card?.photo?.data && /^image\/(jpeg|png|webp)$/.test(card.photo.type)) {
    const img = document.createElement("img");
    img.alt = "";
    img.src = "data:" + card.photo.type + ";base64," + card.photo.data;
    el.append(img);
  } else {
    const letters = (card?.fn || "").trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
    el.textContent = letters || "#";
    if (!letters) el.classList.add("unknown");
  }
  return el;
}
function showCard() {
  const id = contactOf(selected), entry = cards.get(id), card = entry?.card || {};
  $("card-avatar").replaceWith(Object.assign(avatar(entry?.card, selected, true), { id: "card-avatar" }));
  $("card-name").textContent = card.fn || selected || "";
  $("card-org").textContent = [card.title, card.org].filter(Boolean).join(" · ");
  const fields = [];
  const phones = labeled(card.tel, "mobile");
  const numbers = phones.length ? phones : selected && /^[+\d][\d\s()-]+$/.test(selected) ? [{ label: "phone", value: selected }] : [];
  const emails = labeled(card.email, "email");
  for (const tel of numbers) fields.push([tel.label, tel.value, "tel:" + tel.value.replace(/[^+\d]/g, "")]);
  for (const email of emails) fields.push([email.label, email.value, "mailto:" + email.value]);
  $("card-fields").replaceChildren(...fields.map(([kind, value, href]) => {
    const li = document.createElement("li"), small = document.createElement("small"), a = document.createElement("a");
    small.textContent = kind;
    a.textContent = value;
    a.href = href;
    li.append(small, a);
    return li;
  }));
  const actions = [];
  if (numbers.length) actions.push(["Call", "tel:" + numbers[0].value.replace(/[^+\d]/g, ""), "M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.6.1.3 0 .7-.2 1z"]);
  if (emails.length) actions.push(["Email", "mailto:" + emails[0].value, "M3 6h18v12H3zM3 6l9 7 9-7"]);
  $("card-actions").replaceChildren(...actions.map(([label, href, path]) => {
    const a = document.createElement("a");
    a.href = href;
    a.className = "round-action";
    a.setAttribute("aria-label", label);
    a.title = label;
    a.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="' + path + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    return a;
  }));
  $("card-note").textContent = card.note || "";
  $("card-source").textContent = entry?.manual ? "Edited by you." : entry?.phone ? "From your iPhone's contacts." : "No contact details yet.";
  $("card-edit").disabled = !id;
  $("card-edit").title = id ? "" : "This conversation came from an older shortcut, so it can't be edited.";
}
function openCard() {
  $("contact-panel").hidden = false;
  $("card-form").hidden = true;
  $("card-view").hidden = false;
  $("workspace").dataset.contact = "open";
  showCard();
  drawThread();
  $("card-name").focus();
}
function closeCard() {
  if ($("contact-panel").hidden) return;
  $("contact-panel").hidden = true;
  delete $("workspace").dataset.contact;
  $("subject").querySelector(".contact-open")?.setAttribute("aria-expanded", "false");
}
$("card-close").onclick = () => {
  closeCard();
  $("subject").querySelector(".contact-open")?.focus();
};
// Phone numbers and emails are [{label, value}]; earlier cards stored plain strings.
function labeled(list, fallback) {
  // The iPhone shortcut sends one entry per line in a single string.
  const items = typeof list === "string" ? list.split("\n") : Array.isArray(list) ? list : [];
  return items
    .map((item) => (typeof item === "string" ? { label: fallback, value: item } : { label: String(item?.label || fallback), value: String(item?.value || "") }))
    .map((item) => ({ label: item.label.trim() || fallback, value: item.value.trim() }))
    .filter((item) => item.value);
}
function addRow(list, item, labelHint, valueHint) {
  if ($(list).children.length >= 10) return;
  const li = document.createElement("li"), label = document.createElement("input"), value = document.createElement("input"), remove = document.createElement("button");
  label.className = "row-label";
  label.value = item.label;
  label.placeholder = labelHint;
  label.setAttribute("aria-label", "Label");
  label.maxLength = 40;
  value.value = item.value;
  value.placeholder = valueHint;
  value.setAttribute("aria-label", list === "card-tels" ? "Phone number" : "Email");
  value.maxLength = 120;
  remove.type = "button";
  remove.className = "icon";
  remove.textContent = "✕";
  remove.setAttribute("aria-label", "Remove");
  remove.onclick = () => li.remove();
  li.append(label, value, remove);
  $(list).append(li);
  return value;
}
function readRows(list, fallback) {
  return [...$(list).children]
    .map((li) => ({ label: li.children[0].value.trim() || fallback, value: li.children[1].value.trim() }))
    .filter((item) => item.value)
    .slice(0, 10);
}
$("card-add-tel").onclick = () => addRow("card-tels", { label: "mobile", value: "" }, "mobile", "+1 555 0100")?.focus();
$("card-add-email").onclick = () => addRow("card-emails", { label: "home", value: "" }, "home", "name@example.com")?.focus();
let draftPhoto = null;
function editCard() {
  const entry = cards.get(contactOf(selected)), card = entry?.card || {};
  draftPhoto = card.photo || null;
  $("card-fn").value = card.fn || "";
  $("card-org-input").value = card.org || "";
  $("card-title").value = card.title || "";
  $("card-tels").replaceChildren();
  $("card-emails").replaceChildren();
  const phones = labeled(card.tel, "mobile");
  for (const tel of phones.length ? phones : [{ label: "mobile", value: selected }]) addRow("card-tels", tel, "mobile", "+1 555 0100");
  for (const email of labeled(card.email, "email")) addRow("card-emails", email, "home", "name@example.com");
  $("card-note-input").value = card.note || "";
  $("card-reset").hidden = !(entry?.manual && entry?.phone);
  $("card-status").textContent = "";
  $("form-avatar").replaceWith(Object.assign(avatar({ fn: card.fn, photo: draftPhoto }, selected, true), { id: "form-avatar" }));
  $("card-view").hidden = true;
  $("card-form").hidden = false;
  $("card-fn").focus();
}
$("card-edit").onclick = editCard;
$("card-cancel").onclick = () => {
  $("card-form").hidden = true;
  $("card-view").hidden = false;
};
$("card-photo").onchange = async () => {
  const file = $("card-photo").files[0];
  $("card-photo").value = "";
  if (!file) return;
  try {
    const bitmap = await createImageBitmap(file);
    const side = Math.min(bitmap.width, bitmap.height), canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    canvas.getContext("2d").drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 256, 256);
    draftPhoto = { type: "image/jpeg", data: canvas.toDataURL("image/jpeg", 0.85).split(",")[1] };
    $("form-avatar").replaceWith(Object.assign(avatar({ fn: $("card-fn").value, photo: draftPhoto }, selected, true), { id: "form-avatar" }));
  } catch {
    $("card-status").textContent = "That image couldn't be read.";
  }
};
$("card-photo-remove").onclick = () => {
  draftPhoto = null;
  $("form-avatar").replaceWith(Object.assign(avatar({ fn: $("card-fn").value }, selected, true), { id: "form-avatar" }));
};
// Seals a value with the archive key, in the same envelope as messages and cards.
async function seal(value) {
  const cipher = await crypto.subtle.importKey("raw", smsKeyBytes(sessionRecovery), "AES-GCM", false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cipher, new TextEncoder().encode(JSON.stringify(value))));
  const bytes = new Uint8Array(12 + sealed.length);
  bytes.set(iv);
  bytes.set(sealed, 12);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}
async function saveCard(card) {
  const id = contactOf(selected);
  if (!id || !sessionRecovery) throw Error("Unlock your archive to edit contacts.");
  const envelope = card ? await seal(card) : null;
  await request("contact-save", { contact_id: id, envelope });
  await loadCards(key, generation);
}
$("card-form").onsubmit = async (event) => {
  event.preventDefault();
  const card = { version: 1, fn: $("card-fn").value.trim(), org: $("card-org-input").value.trim(), title: $("card-title").value.trim(), tel: readRows("card-tels", "mobile"), email: readRows("card-emails", "email"), note: $("card-note-input").value.trim() };
  if (draftPhoto) card.photo = draftPhoto;
  $("card-save").disabled = true;
  try {
    await saveCard(card);
    $("card-form").hidden = true;
    $("card-view").hidden = false;
    showCard();
    note("Contact saved.");
  } catch (error) {
    $("card-status").textContent = error.message;
  } finally {
    $("card-save").disabled = false;
  }
};
$("card-reset").onclick = async () => {
  try {
    await saveCard(null);
    $("card-form").hidden = true;
    $("card-view").hidden = false;
    showCard();
  } catch (error) {
    $("card-status").textContent = error.message;
  }
};
function drawList() {
  const nav = $("conversations");
  nav.replaceChildren();
  const query = $("search").value.trim().toLocaleLowerCase();
  for (const [name, items] of groups) {
    if (!(name + " " + titleOf(name)).toLocaleLowerCase().includes(query)) continue;
    const li = document.createElement("li"),
      b = document.createElement("button"),
      preview = document.createElement("small");
    b.type = "button";
    const unread = items.filter((m) => !m.read && !markedRead.has(m.id)).length;
    const card = cardFor(name);
    const title = document.createElement("span");
    title.className = "who";
    title.textContent = titleOf(name);
    b.append(avatar(card || (chatOf(name) ? { fn: titleOf(name) } : null), name), title);
    const when = document.createElement("time");
    when.className = "when";
    when.dateTime = new Date(items[0].time * 1000).toISOString();
    when.textContent = rowLabel(new Date(items[0].time * 1000));
    b.append(when);
    b.dataset.unread = String(unread > 0);
    b.setAttribute("aria-current", String(name === selected));
    const label = titleOf(name);
    b.setAttribute("aria-label", unread ? label + ", " + unread + " unread" : label);
    preview.textContent = (items[0].body || (items[0].files.length ? "📷 Photo" : "")).slice(0, 100);
    b.append(preview);
    li.append(b);
    nav.append(li);
    b.onclick = () => {
      selected = name;
      draft = false;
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
    if (starredOnly && !m.starred) continue;
    // Setup checks prove the Shortcut works; they count toward phone health, not as a chat.
    if (SETUP_SENDERS.has(m.sender)) continue;
    const name = m.thread ? "chat:" + m.thread : groupOf(m.sender);
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(m);
  }
  if (sentTo && groups.has(groupOf(sentTo))) {
    if (selected === sentTo) selected = groupOf(sentTo);
    sentTo = null;
  }
  if (selected && !groups.has(selected) && groups.has(groupOf(selected))) selected = groupOf(selected);
  if (!groups.has(selected) && selected !== sentTo) selected = null;
  announce(list);
  if (!selected && !draft && !matchMedia("(max-width:650px)").matches)
    selected = groups.keys().next().value ?? null;
  $("search").disabled = false;
  drawList();
  drawThread();
  void loadCards(cipher, ticket);
  void loadOutbox();
  void loadHealth();
  return list.length;
}
async function load(append = false, quiet = false, signal) {
  if (loading) return;
  loading = true;
  $("older").disabled = true;
  try {
    const data = await request("inbox", { offset: append ? next : 0 }, sessionRecovery, signal);
    if (subject && subject !== data.subject) { location.reload(); return; }
    subject = data.subject;
    const unique = new Map((append ? records : []).map((r) => [r.id, r]));
    for (const row of data.messages) unique.set(row.id, row);
    records = [...unique.values()];
    next = data.next_offset;
    total = data.used;
    pv.account(subject, activeInbox);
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
    // Plan shown in the account menu, with a way to lift the free limits.
    const plan = data.plan?.name || "Free";
    $("account-plan").textContent = plan + " plan";
    const upgrade = $("account-upgrade");
    upgrade.href = "/vault#psms-plus";
    upgrade.textContent = data.plan?.id === "plus" ? "View Plus plan" : "Explore Plus";
    upgrade.hidden = data.plan?.id === "enterprise";
    $("admin-plans").hidden = data.admin !== true;
    $("account-name").textContent = data.username || "Signed in";
    if (key) {
      await regroup(key, ++generation);
      if (key) $("back").hidden = false;
    }
    if (!key && autoRestore && subject) {
      autoRestore = false;
      sealedKit = await passwordKit(subject).catch(() => null) || null;
      const saved = await recall(vault()).catch(() => null);
      if (saved && !key) remembered = await openMessages(saved).catch(() => false);
      await reopen();
    }
    if (!key) drawThread();
    // pSMS for Mac opens the inbox with #connect to pair a phone here, with this account's key.
    if (location.hash === "#connect") {
      history.replaceState(null, "", location.pathname);
      void startup.then(openPairing);
    }
    if (!quiet) note(total === 0 ? "Waiting for your first message." : append ? "Older messages loaded." : "");
    listen();
  } catch (e) {
    note(e.name === "TimeoutError" ? "Loading timed out. Reload the page to try again." : e.message);
  } finally {
    loading = false;
    $("older").disabled = false;
  }
}
function lock() {
  pv.lock();
  generation++;
  cards = new Map();
  closeCard();
  key = sessionRecovery = held = null;
  remembered = false;
  pending = [];
  groups.clear();
  selected = sentTo = null;
  chats = new Map();
  fileCache.clear();
  contactIds.clear();
  draft = false;
  draftTo = "";
  newestSeen = null;
  currentLines = [];
  $("search").value = "";
  $("search").disabled = true;
  graphic = false;
  frameOpen = false;
  $("canvas").removeAttribute("src");
  document.body.dataset.pane = "detail";
  $("back").hidden = true;
  drawList();
  drawThread();
}
// One kit, everything it opens. A 24-word kit opens passwords, authenticators and messages. A
// 12-word kit opens the messages it was made for, and can then be folded into a new 24-word kit.
async function unlockKit(raw, entropy) {
  const at = locks;
  if (!subject) throw Error("Your account is still loading. Try again.");
  const wrong = "This kit doesn't open this account. Check that you're signed in to the right one.";
  const opens = !total || await opensMessages(raw);
  if (activeInbox || !entropy) {
    if (!opens) throw Error(wrong);
    if (held && !activeInbox) {
      const kit = held;
      await pv.unlock(subject, kit.entropy.slice(), kit.raw, { link: raw, messages: rememberMessages });
      await keepOpen(kit.raw, kit.entropy, at);
      offerPassword(kit.raw, kit.entropy, at);
      kit.entropy.fill(0);
      held = null;
      return;
    }
    await rememberMessages(raw);
    // Offer the rest right away: one kit for everything, or the 24 words that already open it.
    if (!activeInbox && total > 0 && !pv.open()) pv.show("passwords");
    return;
  }
  const link = !opens && key && sessionRecovery?.length === 32 ? sessionRecovery : undefined;
  const spare = entropy.slice();
  try {
    await pv.unlock(subject, entropy, raw, { link, foreign: !opens && !link, messages: rememberMessages });
  } catch (error) {
    if (error.message !== "older-kit") throw error.message.startsWith("This kit") ? Error(wrong) : error;
    held = { entropy: spare, raw };
    pv.archiveChanged();
    return;
  }
  await keepOpen(raw, spare, at);
  offerPassword(raw, spare, at);
  spare.fill(0);
}
// So a refresh opens the vault again. Only when this browser may remember the account.
async function keepOpen(raw, entropy, at) {
  const hex = Array.from(entropy, (b) => b.toString(16).padStart(2, "0")).join("");
  if (trust && at === locks) await keepKit(subject, { raw, entropy: hex }, () => at === locks).catch(() => {});
}
async function reopen() {
  if (activeInbox) return;
  try {
    const kit = await keptKit(subject);
    if (kit) await openKept(kit);
  } catch { /* The unlock screen asks for the kit. */ }
}
async function openKept(kit) {
  const entropy = Uint8Array.from(kit.entropy.match(/../g), (b) => parseInt(b, 16));
  const foreign = !!total && !(await opensMessages(kit.raw));
  await pv.unlock(subject, entropy, kit.raw, { foreign, messages: rememberMessages });
}
async function unlockPassword(password) {
  const at = locks;
  await request("password-check", { password });
  const kit = await openPassword(sealedKit, password);
  if (!kit) throw Error("Your Papamo password changed. Use your recovery kit once.");
  // The vault was deleted since. Opening it with the old kit would start a new one on that kit.
  await pv.findBackup();
  const stale = sealedKit.used && !total && pv.empty();
  try {
    if (stale) throw Error("This kit is out of date.");
    await openKept(kit);
  } catch (error) {
    if (!error.message.startsWith("This kit") && error.message !== "older-kit") throw error;
    await dropPassword();
    pv.redraw();
    throw Error("Your recovery kit changed. Use the new one.");
  }
  if (at === locks) await keepKit(subject, kit, () => at === locks).catch(() => {});
}
async function dropPassword() {
  sealedKit = null;
  await forgetPassword(subject).catch(() => {});
}
// Asked after each unlock with a kit, which also covers a changed Papamo password.
function offerPassword(raw, entropy, at) {
  if (!trust || at !== locks || pv.connecting()) return;
  const account = subject, wiped = wipes, hex = Array.from(entropy, (b) => b.toString(16).padStart(2, "0")).join("");
  pv.askPassword(async (password) => {
    await request("password-check", { password });
    const saved = await savePassword(account, password, { raw, entropy: hex }, total > 0 || !pv.empty());
    if (wiped !== wipes) return forgetPassword(account);
    if (subject === account) sealedKit = saved;
  });
}
async function opensMessages(raw) {
  const cipher = await crypto.subtle.importKey("raw", smsKeyBytes(raw), "AES-GCM", false, ["decrypt"]);
  return (await decode(records, cipher)).length > 0;
}
async function rememberMessages(raw) {
  const at = locks, name = vault();
  if (!(await openMessages(raw))) return;
  if (!trust) {
    remembered = false;
    await forget(vault()).catch(() => {});
    return;
  }
  const kept = await remember(name, raw).then(() => true, () => false);
  // An idle lock leaves messages open; every other lock closes them.
  if (at !== locks && !key) return void (await forgetKey(name).catch(() => {}));
  remembered = kept;
}
// A single-line field drops line breaks and would join the words around them.
document.addEventListener("paste", (event) => {
  const input = event.target, text = event.clipboardData?.getData("text/plain") ?? "";
  if (!input.matches?.("#autofill-phrase, .pv-words") || !/[\r\n]/.test(text)) return;
  event.preventDefault();
  input.setRangeText(text.trim().replace(/\s+/g, " "), input.selectionStart, input.selectionEnd, "end");
  input.dispatchEvent(new Event("input", { bubbles: true }));
});
// Opens the message archive with its key. False when none of the loaded messages open with it.
async function openMessages(raw) {
  if (raw.length !== 32 && !/^[0-9a-f]{64}$/.test(raw)) return false;
  const ticket = ++generation, before = key;
  const imported = await crypto.subtle.importKey("raw", smsKeyBytes(raw), "AES-GCM", false, ["decrypt"]);
  if (ticket !== generation || (total && !(await opensMessages(raw)))) return false;
  if (ticket !== generation) return false;
  key = imported;
  sessionRecovery = raw;
  const count = await regroup(imported, ticket);
  if (ticket !== generation) return false;
  if (!before) document.body.dataset.pane = count ? "list" : "detail";
  $("back").hidden = false;
  note("");
  return true;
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
    const phonesList = [], keysList = [];
    for (const phone of phones) {
      const li = document.createElement("li"), info = document.createElement("div"),
        title = document.createElement("strong"), meta = document.createElement("small"),
        remove = document.createElement("button");
      const mac = phone.kind === "computer";
      title.textContent = (mac ? (phone.client || "API key") + " · " + phone.id : (phone.client === "Android" ? "Android phone" : phone.client === "iPhone" ? "iPhone" : "Phone") + " · connected " + when.format(new Date(phone.connected_at * 1000)));
      meta.textContent = mac
        ? (phone.expires_at === null ? "Never expires" : "Expires " + when.format(new Date(phone.expires_at * 1000)))
        : (phone.last_message_at
          ? "Last message " + when.format(new Date(phone.last_message_at * 1000))
          : "No messages yet") +
          (phone.checked_in_at ? " · checked in " + when.format(new Date(phone.checked_in_at * 1000)) : " · no daily check-in yet");
      if (!mac) {
        if (phone.supports_shared_kit) meta.textContent += " · supports 24-word kits";
        else if (phone.client === "iPhone") meta.textContent += " · Actions uses the original SMS kit";
      }
      remove.textContent = mac ? "Revoke" : "Disconnect";
      remove.onclick = async () => {
        if (!confirm(mac ? "Revoke access for this API key or computer?" : "Disconnect this phone? It stops sending messages until you connect it again.")) return;
        remove.disabled = true;
        try {
          await request("phone-remove", { id: phone.id });
          await loadPhones();
        } catch (error) {
          $(mac && !activeInbox ? "api-key-note" : "phones-note").textContent = error.message;
          remove.disabled = false;
        }
      };
      info.append(title, meta);
      li.append(info, remove);
      (mac && !activeInbox ? keysList : phonesList).push(li);
    }
    $("api-key-list").replaceChildren(...keysList);
    $("phone-list").replaceChildren(...phonesList);
    $("phones-note").textContent = phonesList.length ? "" : "No phones connected yet.";
  } catch (error) {
    $("phones-note").textContent = error.message;
  }
}
let keyDialogVersion = 0;
function clearIssuedKey() {
  $("api-key-value").value = "";
  $("api-key-result").hidden = true;
  $("api-key-note").textContent = "";
}
$("api-key-create").onclick = async () => {
  const version = keyDialogVersion;
  $("api-key-create").disabled = true;
  clearIssuedKey();
  $("api-key-note").textContent = "Creating key…";
  try {
    const { token } = await request("api-key-create", { subject, never_expires: $("api-key-expiry").value === "never" });
    if (version !== keyDialogVersion) return;
    $("api-key-value").value = token;
    $("api-key-result").hidden = false;
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
    if (version !== keyDialogVersion) return;
    const id = Array.from(new Uint8Array(digest, 0, 8), byte => byte.toString(16).padStart(2, "0")).join("");
    $("api-key-note").textContent = "Created key " + id + ". Copy it before closing Settings.";
    void loadPhones();
  } catch (error) {
    if (version === keyDialogVersion) $("api-key-note").textContent = error.message;
  } finally {
    $("api-key-create").disabled = false;
  }
};
$("api-key-copy").onclick = async () => {
  const version = keyDialogVersion;
  try {
    await navigator.clipboard.writeText($("api-key-value").value);
    if (version === keyDialogVersion) $("api-key-note").textContent = "API key copied.";
  } catch {
    if (version !== keyDialogVersion) return;
    $("api-key-value").select();
    $("api-key-note").textContent = "Copy the selected key.";
  }
};
$("settings").onclick = async () => {
  $("account").open = false;
  for (const radio of document.querySelectorAll('input[name="theme"]')) radio.checked = radio.value === savedTheme();
  $("notify-texts").checked = notifyOn();
  $("notify-texts").disabled = !("Notification" in window);
  $("archive-erase").hidden = !!activeInbox;
  $("erase-note").textContent = "";
  $("api-key-expiry").value = "year";
  $("api-keys-section").hidden = !!activeInbox;
  $("email-section").hidden = !!activeInbox;
  $("settings-dialog").showModal();
  if (!activeInbox && subject) emailCodes($("email-codes"), subject);
  void loadPhones();
  void loadTeam();
  void loadHooks();
};
$("settings-close").onclick = () => $("settings-dialog").close();
$("notify-texts").onchange = async () => {
  const box = $("notify-texts");
  let on = box.checked;
  if (on && Notification.permission !== "granted") on = (await Notification.requestPermission()) === "granted";
  try {
    localStorage.setItem("psms-notify", on ? "on" : "off");
  } catch {
    // Applies until this page closes.
  }
  box.checked = on && notifyOn();
  $("notify-note").textContent = box.checked || !on
    ? "Works while this tab is open and the inbox is unlocked, even in the background."
    : "Your browser blocked notifications for papamo.dev. Allow them in the site settings, then try again.";
};
$("settings-dialog").addEventListener("close", () => {
  keyDialogVersion++;
  clearIssuedKey();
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
// The recovery kit is shown once. Someone who lost it starts over: the server erases the
// archive and disconnects its phones, this browser forgets the old key, and the next Connect a
// phone makes a new key and shows a new kit.
$("archive-erase").onclick = async () => {
  if (!confirm("Erase every message in this archive and disconnect your phones? This cannot be undone.")) return;
  if (!confirm("Last check: all of your stored texts will be deleted for good. Erase the archive?")) return;
  $("archive-erase").disabled = true;
  $("erase-note").textContent = "Erasing…";
  try {
    await request("archive-erase", {confirmedReset: true});
    if (subject) await forget(vault()).catch(() => {});
    try { localStorage.removeItem("psms-kit-due:" + subject); } catch {}
    location.reload();
  } catch (error) {
    $("erase-note").textContent = error.message;
    $("archive-erase").disabled = false;
  }
};
$("lock-cancel").onclick = () => $("lock-dialog").close();
$("lock-confirm").onclick = async () => {
  $("lock-dialog").close();
  locks++;
  wipes++;
  if (subject) await forget(vault()).catch(() => {});
  if (subject) await dropPassword();
  autoRestore = false;
  lock();
  clearFiles();
};
$("kit-file").onchange = async () => {
  const file = $("kit-file").files[0];
  $("kit-file").value = "";
  if (!file) return;
  try {
    const ticket = generation;
    const {keyFromKit, vaultEntropy} = await import("./recovery-kit.js");
    let entropy = null;
    const raw = await keyFromKit(await file.arrayBuffer(), words => { entropy = vaultEntropy(words); });
    if (ticket === generation) await unlockKit(raw, entropy);
  } catch (error) {
    pv.note(error.message || "Could not read that file.", true);
  }
};
// New messages appear without a refresh button: check the stored count while the tab is visible.
async function checkForNew() {
  if (loading || total === null || (document.visibilityState !== "visible" && !notifyOn())) return;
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
const onAndroid = /Android/i.test(navigator.userAgent);
const onMac = !onIPhone && navigator.platform === "MacIntel";
// Which phone is being connected. An iPhone uses the pSMS shortcut; an Android phone uses the
// pSMS for Android app. The code is the same: the setup page shows the steps for the phone
// that opens it.
let pairDevice = onAndroid ? "android" : "iphone";
// The setup, encoded for the link's fragment. The link also says which phone was chosen, so the
// setup page shows Android steps even when it is opened somewhere else first.
let pairEncoded = "";
const pairLink = (extra = "") =>
  location.origin + "/sms/pair" + (pairDevice === "android" ? "?d=android" + extra : "") + "#s=" + pairEncoded;
function qrFor(link, label) {
  const svg = new DOMParser().parseFromString(renderSVG(link, { border: 2 }), "image/svg+xml").documentElement;
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", label);
  return svg;
}
const phoneName = () => (pairDevice === "android" ? "Android phone" : "iPhone");
function showPairDevice() {
  const android = pairDevice === "android";
  const onPhone = onIPhone || onAndroid;
  if (pairEncoded) {
    phoneLink = pairLink();
    $("open-phone").href = $("open-mac").href = phoneLink;
    $("pair-qr").replaceChildren(qrFor(phoneLink, `QR code that opens pVault setup on your ${phoneName()}`));
    // Once the app is installed, this second code opens it and pairs without the setup page.
    if (android && !onPhone)
      $("pair-qr2").replaceChildren(qrFor(pairLink("&go=1"), "QR code that opens the Android app and pairs it"));
  }
  $("pair-again").hidden = !android || onPhone || !pairEncoded;
  $("qr-again-toggle").hidden = android && !onPhone;
  $("phone-here").hidden = !onPhone;
  $("phone-elsewhere").hidden = onPhone;
  // Someone on a phone is connecting that phone, so there is nothing to choose.
  $("pair-device").hidden = onPhone;
  for (const button of $("pair-device").children)
    button.setAttribute("aria-pressed", String(button.dataset.device === pairDevice));
  $("pair-title").textContent = `Connect your ${phoneName()}`;
  $("pair-step-phone").textContent = android ? "Android" : "iPhone";
  $("verify").setAttribute("aria-label", android ? "Android" : "iPhone");
  $("mac-here").hidden = android || !onMac || !phoneLink;
  $("scan-hint").hidden = !android && onMac;
  $("scan-hint").textContent = android
    ? "Scan with your Android phone's camera. The app download starts on the phone, and the page that opens pairs the app. This window moves on when the page opens."
    : "Scan with your iPhone Camera. This window moves on when the page opens.";
  $("cant-scan").textContent = android
    ? "Send the private link to your phone and open it in its browser."
    : "Send the private link to your iPhone, for example with AirDrop.";
  $("verify-title").textContent = `Continue on your ${phoneName()}`;
  $("verify-hint").textContent = android
    ? "On the phone: open the downloaded file to install the Android app, then pair it. This moves on when the app is paired."
    : "Follow the setup page there. This moves on when you tap Next at the end.";
  $("pair-connected").textContent = `Your ${phoneName()} is connected`;
}
for (const button of $("pair-device").children)
  button.onclick = () => {
    if (button.dataset.device === "iphone" && pairRecovery.length === 64) {
      $("pair-status").textContent = "The iPhone Actions shortcut requires a legacy SMS archive. This archive uses a 24-word kit.";
      return;
    }
    pairDevice = button.dataset.device;
    showPairDevice();
  };
// The step shown once the phone has stored its first message.
const worksNote = () =>
  pairDevice === "android" ? "Your phone is connected." : "Your phone is connected. Finish the automation on your iPhone, then choose Next.";
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
function clearFiles() {
  pairAttempt++;
  phoneLink = phoneToken = pairRecovery = pairEncoded = "";
  $("pair-qr2").replaceChildren();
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
  verifyStep("verify-text", "waiting", "Waiting for your phone…");
  showStep(1, "reset");
}
let furthestStep = 1;
function showStep(step, focus = false) {
  $("pair-back").hidden = step === 3 && kitDue;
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
// The kit is offered once, when the archive's key is made. Connecting another phone later ends
// without it. The reminder survives closing the dialog before the kit was saved.
let kitDue = true;
$("pair-back").onclick = () => {
  const current = Number($("pair-steps").querySelector('[aria-current="step"]')?.dataset.step);
  if (current === 3 && kitDue) return;
  if (current > 1) showStep(current - 1, true);
  else $("pair-dialog").close();
};
const kitMark = () => "psms-kit-due:" + subject;
const updateDone = () => {
  $("to-confirm").disabled = kitDue && !(kitDownloaded || $("kit-saved").checked);
};
function showKitStep() {
  $("kit-step").hidden = !kitDue;
  $("pair-step-last").textContent = kitDue ? "Recovery kit" : "Done";
  $("pair-last").textContent = kitDue ? "One last thing." : "Its texts will appear in this inbox.";
  updateDone();
}
$("recovery").addEventListener("click", () => {
  kitDownloaded = true;
  updateDone();
});
$("pair-dialog").addEventListener("cancel", (event) => {
  if (kitDue && !document.querySelector('.pair-step[data-step="3"]').hidden) event.preventDefault();
});
$("kit-saved").onchange = updateDone;
$("to-confirm").addEventListener("click", async () => {
  if (kitDue && $("trust-create").checked && subject && pairRecovery) {
    const kept = await remember(subject, pairRecovery).then(() => true, () => false);
    if (!kept) {
      $("pair-status").textContent = "This browser could not remember the archive. Keep your recovery kit.";
      return;
    }
  }
  try { localStorage.removeItem(kitMark()); } catch {}
  $("pair-dialog").close();
  note("Phone connected.");
  pv.paired();
});
$("copy-link").onclick = async () => {
  if (!phoneLink) return;
  try {
    await navigator.clipboard.writeText(phoneLink);
    $("pair-status").textContent = `Link copied. Open it on your ${phoneName()}, then clear your clipboard.`;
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
// Setting up from this Mac: the setup page runs in another tab here, not on a phone.
$("open-mac").addEventListener("click", () => {
  $("verify-title").textContent = "Continue in the new tab";
  $("verify-hint").textContent = "Add the shortcut on this Mac and turn on its automation on your iPhone. When it works, choose Next here.";
});
// Once the shortcut has stored a message, the person can move on from here too, without
// waiting for Next on the setup page (which may be on another device or already closed).
function canFinish() {
  $("verify-next").hidden = false;
}
$("verify-next").onclick = () => {
  $("pair-status").textContent = "";
  showStep(3, true);
  void load();
  checkScan = () => {};
};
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
        verifyStep("verify-text", "done", worksNote());
        canFinish();
        // pSMS for Android can pair straight from the code without its setup page, so nothing
        // reports the page as opened or finished. Its first message is the end of setup.
        if (!state.ready && pairDevice === "android") {
          if (!advanced) {
            advanced = true;
            scanned("Phone connected.");
          }
          void fetch("/sms/pair/ready", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ token: phoneToken }),
          }).catch(() => {});
        }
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
    cipher = await crypto.subtle.importKey("raw", smsKeyBytes(raw), "AES-GCM", false, ["decrypt"]);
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
        verifyStep("verify-text", "done", worksNote());
        canFinish();
        void load();
        return;
      }
      if (fresh.length)
        verifyStep("verify-text", "problem", pairDevice === "android" ? "A message arrived that this key can't open. Unpair this server in the Android app and scan again." : "A message arrived that this key can't open. Delete older pSMS shortcuts on the iPhone and scan again.");
    } catch {
      if (!live()) return;
    }
    await pause(4000);
  }
}
function openPairing() {
  clearFiles();
  $("verify-next").hidden = true;
  showPairDevice();
  $("pair-status").textContent = "";
  $("pair-dialog").showModal();
  void createPairing();
}
$("pair").onclick = $("setup-phone").onclick = openPairing;
$("pair-dialog").addEventListener("close", clearFiles);
async function createPairing() {
  const attempt = pairAttempt;
  $("pair-status").textContent = "Preparing your code…";
  try {
    if (!subject) throw Error();
    const known = sessionRecovery || await recall(vault()).catch(() => null);
    if (!known && total > 0) {
      $("pair-status").textContent = "Unlock your archive first, then connect another phone.";
      return;
    }
    if (known?.length === 64 && onIPhone) {
      $("pair-status").textContent = "The iPhone Actions shortcut uses a 12-word SMS kit. Pair an Android phone with this 24-word archive.";
      return;
    }
    const grant = await request("phone-pair", {subject, sharedKit: known?.length === 64}, known);
    if (attempt !== pairAttempt || !$("pair-dialog").open) return;
    if (!/^[0-9a-f]{64}$/.test(grant.token)) throw Error();
    const kitMaterial = known || Array.from(
      crypto.getRandomValues(new Uint8Array(16)),
      (b) => b.toString(16).padStart(2, "0"),
    ).join("");
    const {recoveryPdf,recoveryWords} = await import("./recovery-kit.js");
    const recovery = kitMaterial;
    if (recovery.length === 64) pairDevice = "android";
    try {
      if (!known) localStorage.setItem(kitMark(), "1");
      kitDue = !known || (known.length === 32 && localStorage.getItem(kitMark()) === "1");
    } catch {
      kitDue = !known;
    }
    showKitStep();
    // A paired SMS device knows only its derived key. It cannot recreate a shared kit.
    const canPrint = !known || recovery.length === 32;
    const kit = canPrint ? await recoveryPdf(kitMaterial, grant.username) : null;
    if (attempt !== pairAttempt) return;
    const setup = JSON.stringify({endpoint:"https://na.sms.papamo.dev/free/v1/messages",token:grant.token,key:recovery});
    pairEncoded = btoa(setup).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    phoneToken = grant.token;
    pairRecovery = recovery;
    showPairDevice();
    if (kit) {
      const kitUrl = URL.createObjectURL(new Blob([kit], {type:"application/pdf"}));
      urls.push(kitUrl);
      $("recovery").href = kitUrl;
      $("paper-key").textContent = recoveryWords(kitMaterial)?.map((w,i) => (i+1)+". "+w).join("   ") || recovery;
    } else {
      $("recovery").removeAttribute("href");
      $("paper-key").textContent = "Keep the original 24-word recovery kit.";
    }
    sessionRecovery = recovery;
    $("pair-status").textContent = "";
    void watchScan(attempt);
    void watchPairing(attempt, recovery);
  } catch (error) {
    if (attempt !== pairAttempt) return;
    $("pair-status").textContent = error.message || "Could not prepare the code. Close and try again.";
  }
}
drawThread();
// A stalled initial request must eventually release the modal and show the error.
const firstVisit = !location.hash || location.hash === "#passwords";
const startup = startVault(load(false, false, AbortSignal.timeout(30000)).then(async () => {
  // Nothing stored yet: only the vault itself says whether this is a new account.
  if (total === 0 && !key && !activeInbox) await pv.findBackup().catch(() => {});
  pv.archiveChanged();
  if (firstVisit && !activeInbox && total === 0 && !key) pv.onboard();
}));

$("reader").addEventListener("focus", () => {
  if ($("reader").matches(":focus-visible") && graphic) {
    textOnly = true;
    layout();
  }
});
const browserDialog = $("browser-dialog");
let accessAttempt = 0;
function openAccess() {
  $("browser-status").textContent = "";
  browserDialog.showModal();
}
$("browser-access").onclick = openAccess;
$("browser-close").onclick = () => browserDialog.close();
browserDialog.addEventListener("close", () => {
  accessAttempt++;
  $("browser-revoke").disabled = false;
});
$("browser-revoke").onclick = async () => {
  const attempt = ++accessAttempt;
  $("browser-revoke").disabled = true;
  try {
    await request("autofill-revoke");
    if (attempt === accessAttempt) $("browser-status").textContent = "Every browser is disconnected. Sign in from the extension to connect again.";
  } catch (e) {
    if (attempt === accessAttempt) $("browser-status").textContent = e.message;
  } finally {
    if (attempt === accessAttempt) $("browser-revoke").disabled = false;
  }
};
if (location.hash === "#autofill") void startup.then(openAccess);
window.addEventListener("pagehide", () => {
  accessAttempt++;
  browserDialog.close();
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
$("sign-out").onclick = async () => {
  $("sign-out").disabled = true;
  try {
    await request("logout");
    locks++;
    await dropKit(subject)?.catch(() => {});
    lock();
    location.replace("/login?product=pvault");
  } catch (error) {
    note(error.message);
  } finally {
    $("sign-out").disabled = false;
  }
};

// pAutofill opens this page after "Sign in with Papamo" and calls this until it connects.
// From the first call (or from load, if pAutofill adds #pautofill-connect) a dialog says what
// is happening. If the archive isn't unlocked on this browser yet, the dialog asks for the
// recovery kit PDF (or the 12 words); nothing else is needed. Once connected, pAutofill closes
// this tab or shows the confirmation below.
const autofillDialog = $("autofill-dialog");
let autofillView = null, autofillDismissed = false, autofillSlow = 0, autofillStuck = 0;
function showAutofill(view) {
  autofillView = view;
  clearTimeout(autofillSlow);
  clearTimeout(autofillStuck);
  $("autofill-wait").hidden = view !== "wait" && view !== "slow";
  $("autofill-failed").hidden = view !== "failed";
  $("autofill-unlock").hidden = view !== "unlock";
  $("autofill-done").hidden = view !== "done";
  if (!autofillDialog.open) autofillDialog.showModal();
  if (view === "wait") {
    $("autofill-wait-title").textContent = "Connecting pAutofill\u2026";
    $("autofill-wait-hint").textContent = "This tab closes by itself when it's done.";
    autofillSlow = setTimeout(() => showAutofill("slow"), 30000);
  } else if (view === "slow") {
    $("autofill-wait-title").textContent = "Still connecting\u2026";
    $("autofill-wait-hint").textContent = "This is taking longer than usual. You can close this and try again from pAutofill.";
  }
}
function autofillFailed(message) {
  showAutofill("failed");
  $("autofill-failed").textContent = message;
}
function askForKit() {
  if (autofillView === "unlock" && autofillDialog.open) return;
  showAutofill("unlock");
  $("autofill-status").textContent = "";
  if (!sealedKit) return;
  $("autofill-help").textContent = "Enter your Papamo password, or choose your recovery kit PDF.";
  $("autofill-type").open = true;
  $("autofill-type").querySelector("summary").hidden = true;
  $("autofill-phrase").placeholder = "Papamo password";
  $("autofill-phrase").setAttribute("aria-label", "Papamo password");
}
async function autofillUnlock(getKit) {
  $("autofill-status").textContent = "Opening your archive…";
  try {
    let words = null;
    const kit = await import("./recovery-kit.js");
    const raw = await getKit(kit, (found) => { words = found; });
    trust = true;
    await unlockKit(raw, words && kit.vaultEntropy(words));
  } catch {
    // The status below says so.
  }
  $("autofill-status").textContent = sessionRecovery ? "Connecting pAutofill\u2026" : "That didn't open this archive. Check the file or words.";
}
$("autofill-kit").onchange = () => {
  const file = $("autofill-kit").files[0];
  $("autofill-kit").value = "";
  if (file) void autofillUnlock(async (kit, words) => kit.keyFromKit(await file.arrayBuffer(), words));
};
$("autofill-words").onsubmit = (event) => {
  event.preventDefault();
  const typed = $("autofill-phrase").value;
  $("autofill-phrase").value = "";
  if (sealedKit) {
    $("autofill-status").textContent = "Opening your archive…";
    void unlockPassword(typed).then(
      () => { $("autofill-status").textContent = "Connecting pAutofill…"; },
      (error) => { $("autofill-status").textContent = error.message; });
    return;
  }
  void autofillUnlock((kit, words) => { words(typed); return kit.restoreKey(typed); });
};
$("autofill-close").onclick = () => autofillDialog.close();
autofillDialog.addEventListener("close", () => {
  // Closed while waiting: don't open it again on pAutofill's next call.
  if (autofillView === "wait" || autofillView === "slow") {
    autofillDismissed = true;
    clearTimeout(autofillSlow);
  }
});
window.connectPapamoAutofill = async () => {
  if (!autofillView && !autofillDismissed) showAutofill("wait");
  try {
    if (!subject) return {state:"loading"};
    if (activeInbox) {
      switchInbox(null);
      return {state:"loading"};
    }
    const account = subject;
    const raw = sessionRecovery || await recall(account).catch(() => null);
    if (!raw) {
      askForKit();
      return {state:"needs-key"};
    }
    const grant = await request("autofill-create", {subject:account});
    // pAutofill now closes this tab or shows the confirmation. If neither happens, say so.
    clearTimeout(autofillSlow);
    clearTimeout(autofillStuck);
    autofillStuck = setTimeout(() => autofillFailed("pAutofill didn't finish connecting. Close this and try again from pAutofill."), 15000);
    return {state:"connected",personalKit:true,subject:String(account),key:raw,token:grant.token,username:grant.username};
  } catch (error) {
    autofillFailed("Couldn't connect pAutofill. Close this and try again from pAutofill.");
    throw error;
  }
};
// The extension saved the connection.
window.papamoAutofillConnected = (username) => {
  showAutofill("done");
  $("autofill-who").textContent = username ? "Signed in as " + username + "." : "";
};
if (location.hash === "#pautofill-connect") void startup.then(() => {
  if (!autofillDialog.open) showAutofill("wait");
});

$("restore-empty").onclick = () => {
  restoringEmpty = true;
  drawThread();
};



$("starred-only").onclick = () => {
  starredOnly = !starredOnly;
  $("starred-only").setAttribute("aria-pressed", String(starredOnly));
  $("starred-only").textContent = starredOnly ? "★" : "☆";
  if (key) void regroup(key, ++generation);
};

// Admins edit plan pricing, limits, feature gates and the perks shown on the pricing page.
const planFields = [
  ["name", "Name", "text"], ["price_label", "Price label (e.g. Coming soon)", "text"],
  ["monthly_price_cents", "Monthly price (USD)", "money"], ["message_limit", "Messages kept", "limit"],
  ["api_calls_per_30_min", "API calls per 30 minutes", "limit"], ["max_phones", "Phones", "limit"],
  ["available", "Open for sign-up", "flag"], ["replies", "Reply from anywhere", "flag"],
  ["autofill", "Browser autofill", "flag"], ["webhooks", "Webhooks", "flag"],
  ["self_host_sync", "Connect self-hosted archives", "flag"], ["teams", "Team inboxes", "flag"],
];
function planForm(plan) {
  const form = document.createElement("form");
  form.className = "plan-form";
  const title = document.createElement("h3");
  title.textContent = plan.name + " (" + plan.id + ")";
  form.append(title);
  for (const [key, label, kind] of planFields) {
    const wrap = document.createElement("label"), input = document.createElement("input");
    input.name = key;
    if (kind === "flag") {
      input.type = "checkbox";
      input.checked = plan[key] === true;
      wrap.className = "check";
      wrap.append(input, " " + label);
    } else {
      input.type = kind === "text" ? "text" : "number";
      if (kind === "money") { input.step = "0.01"; input.min = "0"; input.value = (plan[key] / 100).toFixed(2); }
      else if (kind === "limit") { input.min = "1"; input.step = "1"; input.placeholder = "Unlimited"; input.value = plan[key] ?? ""; }
      else input.value = plan[key] ?? "";
      wrap.append(label, input);
    }
    form.append(wrap);
  }
  const perks = document.createElement("label"), area = document.createElement("textarea");
  area.name = "perks";
  area.rows = 5;
  area.value = (plan.perks || []).join("\n");
  perks.append("Perks on the pricing page, one per line", area);
  const save = document.createElement("button");
  save.className = "primary";
  save.textContent = "Save " + plan.name;
  form.append(perks, save);
  form.onsubmit = async (event) => {
    event.preventDefault();
    const f = form.elements, limit = (v) => (v.trim() === "" ? null : Number(v));
    const edit = {
      name: f.name.value.trim(), price_label: f.price_label.value.trim() || null,
      monthly_price_cents: Math.round(Number(f.monthly_price_cents.value || 0) * 100),
      message_limit: limit(f.message_limit.value), api_calls_per_30_min: limit(f.api_calls_per_30_min.value),
      max_phones: limit(f.max_phones.value), available: f.available.checked, replies: f.replies.checked,
      autofill: f.autofill.checked, webhooks: f.webhooks.checked,
      self_host_sync: f.self_host_sync.checked, teams: f.teams.checked,
      perks: f.perks.value.split("\n").map((p) => p.trim()).filter(Boolean),
    };
    save.disabled = true;
    try {
      const saved = await request("admin-plan-save", { id: plan.id, plan: edit });
      title.textContent = saved.name + " (" + saved.id + ")";
      $("plans-status").textContent = saved.name + " saved.";
    } catch (error) {
      $("plans-status").textContent = error.message;
    } finally {
      save.disabled = false;
    }
  };
  return form;
}
$("admin-plans").onclick = async () => {
  $("account").open = false;
  $("plans-status").textContent = "Loading…";
  $("plans-editor").replaceChildren();
  $("plans-dialog").showModal();
  try {
    const { plans } = await request("admin-plans");
    planIds = plans.map((p) => [p.id, p.name]);
    $("plans-editor").replaceChildren(...plans.map(planForm));
    void searchAccounts();
    $("plans-status").textContent = "";
  } catch (error) {
    $("plans-status").textContent = error.message;
  }
};
$("plans-close").onclick = () => $("plans-dialog").close();
let planIds = [], accountSearch = 0;
async function searchAccounts() {
  const ticket = ++accountSearch;
  try {
    const { accounts } = await request("admin-accounts", { q: $("accounts-search").value.trim() });
    if (ticket !== accountSearch) return;
    $("accounts-list").replaceChildren(...accounts.map((account) => {
      const li = document.createElement("li"), who = document.createElement("span"), pick = document.createElement("select");
      who.textContent = account.name + " · #" + account.id + " · " + account.messages.toLocaleString() + " messages" + (account.admin ? " · admin" : "");
      for (const [id, name] of planIds) pick.append(new Option(name, id, false, id === account.plan));
      pick.setAttribute("aria-label", "Plan for " + account.name);
      // A custom capacity for this account, such as for Enterprise. Empty uses the plan's.
      const cap = document.createElement("input");
      cap.type = "number";
      cap.min = "1";
      cap.placeholder = "Plan capacity";
      cap.value = account.message_limit_override ?? "";
      cap.setAttribute("aria-label", "Message capacity for " + account.name);
      cap.title = "Messages kept for this account. Empty uses the plan's.";
      const apply = async () => {
        const limit = cap.value.trim() === "" ? null : Number(cap.value);
        try {
          await request("admin-account-plan", { id: account.id, plan: pick.value, message_limit: limit });
          account.plan = pick.value;
          account.message_limit_override = limit;
          $("plans-status").textContent = account.name + " is now on " + pick.selectedOptions[0].text + (limit ? " with " + limit.toLocaleString() + " messages." : ".");
        } catch (error) {
          pick.value = account.plan;
          cap.value = account.message_limit_override ?? "";
          $("plans-status").textContent = error.message;
        }
      };
      cap.onchange = apply;
      pick.onchange = apply;
      li.append(who, pick, cap);
      return li;
    }));
    if (!accounts.length) $("accounts-list").replaceChildren(Object.assign(document.createElement("li"), { textContent: "No accounts match." }));
  } catch (error) {
    $("plans-status").textContent = error.message;
  }
}
let searchTimer = 0;
$("accounts-search").oninput = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(searchAccounts, 250);
};

// Team inboxes.
function switchInbox(id) {
  lock();
  try { if (id) localStorage.setItem("psms-inbox", String(id)); else localStorage.removeItem("psms-inbox"); } catch {}
  location.reload();
}
function row(text, buttonText, action) {
  const li = document.createElement("li"), span = document.createElement("span"), b = document.createElement("button");
  span.textContent = text;
  b.type = "button";
  b.textContent = buttonText;
  b.onclick = action;
  li.append(span, b);
  return li;
}
async function loadTeam() {
  $("team-note").textContent = "";
  $("team-home").hidden = !activeInbox;
  try {
    const team = await request("team");
    $("team-me").textContent = "Your account number: " + team.account_id + (activeInbox ? " · You are viewing a shared inbox." : "");
    $("team-members").replaceChildren(...team.members.map((m) => row(m.name + " · #" + m.id, "Remove", async () => {
      await request("team-remove", { id: m.id }).catch((e) => ($("team-note").textContent = e.message));
      void loadTeam();
    })));
    $("team-shared").replaceChildren(...team.shared_with_me.map((m) => {
      const li = row(m.name + " · #" + m.id, activeInbox === m.id ? "Open now" : "Open", () => switchInbox(m.id));
      const leave = document.createElement("button");
      leave.type = "button";
      leave.textContent = "Leave";
      leave.onclick = async () => {
        await request("team-remove", { id: m.id }).catch((e) => ($("team-note").textContent = e.message));
        if (activeInbox === m.id) switchInbox(null); else void loadTeam();
      };
      li.append(leave);
      return li;
    }));
    if (!team.shared_with_me.length) $("team-shared").replaceChildren(Object.assign(document.createElement("li"), { textContent: "No inboxes are shared with you." }));
  } catch (e) {
    $("team-note").textContent = e.message;
  }
}
$("team-form").onsubmit = async (event) => {
  event.preventDefault();
  const id = Number($("team-id").value.trim());
  try {
    await request("team-add", { id });
    $("team-id").value = "";
    $("team-note").textContent = "Added. They can open this inbox from their Settings.";
    void loadTeam();
  } catch (e) {
    $("team-note").textContent = e.message;
  }
};
$("team-home").onclick = () => switchInbox(null);

// Managed webhooks.
async function loadHooks() {
  $("hook-note").textContent = "";
  try {
    const data = await request("webhooks");
    $("hook-form").hidden = !data.available;
    if (!data.available) $("hook-note").textContent = "Webhooks are part of Plus. See papamo.dev/vault#plans.";
    $("hook-list").replaceChildren(...data.webhooks.map((w) => row(w.url, "Remove", async () => {
      await request("webhook-remove", { id: w.id }).catch((e) => ($("hook-note").textContent = e.message));
      void loadHooks();
    })));
    $("hook-log").replaceChildren(...data.deliveries.slice(0, 20).map((d) => {
      const when = new Date(d.created_at * 1000).toLocaleString();
      const text = when + " · " + d.status + (d.last_error ? " (" + d.last_error + ")" : d.last_status ? " (HTTP " + d.last_status + ")" : "") + " · " + d.url;
      return d.status === "delivered" ? Object.assign(document.createElement("li"), { textContent: text }) : row(text, "Retry", async () => {
        await request("webhook-replay", { id: d.id }).catch((e) => ($("hook-note").textContent = e.message));
        void loadHooks();
      });
    }));
  } catch (e) {
    $("hook-note").textContent = e.message;
  }
}
$("hook-form").onsubmit = async (event) => {
  event.preventDefault();
  try {
    const added = await request("webhook-add", { url: $("hook-url").value.trim() });
    $("hook-url").value = "";
    $("hook-secret").hidden = false;
    $("hook-secret").textContent = "Secret for " + added.url + ": " + added.secret + " — sent as a bearer token with each delivery. Copy it now; it is not shown again.";
    void loadHooks();
  } catch (e) {
    $("hook-note").textContent = e.message;
  }
};
