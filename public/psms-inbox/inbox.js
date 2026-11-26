const $ = (id) => document.getElementById(id);
const note = (text) => {
  $("status").textContent = text;
};
const date = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});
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
  const firstRun = total === 0 && !records.length;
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
  key = null;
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
  const raw = $("key").value.trim();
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
};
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
let pairAttempt = 0;
function clearFiles() {
  pairAttempt++;
  for (const url of urls) URL.revokeObjectURL(url);
  urls = [];
  $("files").hidden = true;
  for (const id of ["shortcut", "recovery"]) $(id).removeAttribute("href");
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
    const grant = await request("phone-pair");
    if (attempt !== pairAttempt || !$("pair-dialog").open) return;
    if (!/^[0-9a-f]{64}$/.test(grant.token)) throw Error();
    const recovery = Array.from(
      crypto.getRandomValues(new Uint8Array(16)),
      (b) => b.toString(16).padStart(2, "0"),
    ).join("");
    replaceField(bytes, "PSMS_UPLOAD_", grant.token);
    replaceField(bytes, "PSMS_KEY_", recovery);
    for (const [id, body, type] of [
      ["shortcut", bytes, "application/x-apple-shortcut"],
      ["recovery", recovery + "\n", "text/plain"],
    ]) {
      const url = URL.createObjectURL(new Blob([body], { type }));
      urls.push(url);
      $(id).href = url;
    }
    $("files").hidden = false;
    $("pair-status").textContent =
      "Your files are ready. Store the recovery key privately.";
    $("shortcut").focus();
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
