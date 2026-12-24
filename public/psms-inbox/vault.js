import { generator } from "./vault-generator.js";
import { emailCodes } from "./email-codes.js";
const by = (id) => document.getElementById(id);
function el(tag, css = "", ...children) {
  const n = document.createElement(tag);
  n.className = css;
  n.append(...children);
  return n;
}
const row = (...items) => el("div", "pv-actions", ...items);
function button(label, action, css = "") {
  const b = el("button", css, label);
  b.type = "button";
  b.onclick = () => Promise.resolve().then(action).catch(failure);
  return b;
}
function backButton(action) {
  const back = button("", action, "pv-back");
  back.setAttribute("aria-label", "Back");
  return back;
}
function note(text, error = false) {
  // The unlock screen shows its own messages, next to what was just typed or chosen.
  const n = by("pv-gate-note") || by("pv-message");
  n.dataset.error = String(error);
  n.textContent = text;
}
class Problem extends Error {}
const message = (e) =>
  e instanceof Problem
    ? e.message
    : "Could not complete this action. Check the file, recovery phrase or connection.";
function failure(e) {
  note(message(e), true);
}
async function copy(value) {
  await navigator.clipboard.writeText(value);
  note("Copied.");
  const hash = async (s) =>
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)),
    );
  const fingerprint = await hash(value);
  value = "";
  setTimeout(async () => {
    try {
      if (
        (await navigator.permissions.query({ name: "clipboard-read" }))
          .state !== "granted"
      )
        return;
      const current = await hash(await navigator.clipboard.readText());
      if (current.every((v, i) => fingerprint[i] === v))
        await navigator.clipboard.writeText("");
    } catch {
      /* Clipboard access varies by browser. */
    }
  }, 30000);
}
function download(data, name) {
  const a = el("a");
  a.download = name.replace(/[\\/:*?"<>|\x00-\x1f]/g, "_");
  const url = URL.createObjectURL(
    new Blob([data], { type: "application/octet-stream" }),
  );
  a.href = url;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function bytes(f, max = 32) {
  if (!f) return;
  if (f.size > max * 1024 * 1024)
    throw new Problem("Choose a file up to " + max + " MiB.");
  return new Uint8Array(await f.arrayBuffer());
}
function form(title, action, fields, submit, { help, cancel = "Cancel" } = {}) {
  const d = el("dialog", "pv-dialog"),
    f = el("form"),
    warning = el("p");
  d.setAttribute("aria-label", title);
  warning.setAttribute("role", "alert");
  const inputs = {};
  for (const [
    key,
    label,
    kind = "text",
    value = "",
    required = false,
  ] of fields) {
    const i = (inputs[key] = el(
      Array.isArray(kind) ? "select" : kind === "notes" ? "textarea" : "input",
    ));
    if (Array.isArray(kind))
      for (const x of kind) i.add(new Option(x.name || x.title, x.id));
    else if (i.tagName === "INPUT")
      i.type = kind === "generate" ? "password" : kind;
    if (kind === "file" && key === "image") i.accept = "image/png,image/jpeg,image/webp";
    if (kind === "file" && key === "file") i.accept = label.includes("kdbx") ? ".kdbx" : ".txt,text/plain";
    if (value) i.value = value;
    i.required = required;
    i.autocomplete = "off";
    i.spellcheck = false;
    i.setAttribute("aria-label", label);
    const l = el("label", "", label, i);
    if (kind === "generate") {
      const g = button("⟳", () => generator(i, copy));
      g.title = "Generate password";
      g.setAttribute("aria-label", g.title);
      l.append(el("div", "pv-secret", i, g));
    }
    f.append(l);
  }
  const save = el("button", "primary", action);
  const wizard = document.querySelector(".pv-setup:not(.pv-gate)");
  const back = backButton(() => d.close());
  if (wizard) d.append(back);
  f.append(
    warning,
    wizard ? row(save) : row(button(cancel, () => d.close()), save),
  );
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (save.disabled) return;
    save.disabled = back.disabled = true;
    warning.textContent = "";
    try {
      const values = Object.fromEntries(
        Object.entries(inputs).map(([k, i]) => [
          k,
          i.type === "file" ? i.files[0] : i.value,
        ]),
      );
      await submit(values, () => d.isConnected);
      d.close();
    } catch (e) {
      warning.textContent = message(e);
    } finally {
      save.disabled = back.disabled = false;
    }
  };
  if (help) f.prepend(el("p", "", help));
  d.append(el("h2", "", title), f);
  document.body.append(d);
  d.onclose = () => d.remove();
  d.showModal();
}
export function createVault(session) {
  const root = by("pv-body");
  let resultsFor,
    matched,
    searchTimer,
    lastDaily = 0;
  let handle,
    fingerprint,
    saving = false;
  let tab = "messages",
    owner,
    team,
    state,
    // The password backup's revision: 0 when there is none, null until the server has said.
    backup = null,
    pane = "",
    busy = false,
    worker,
    serial = 0,
    filter = "",
    query = "",
    selected,
    report,
    sort = "title",
    order = 1,
    idle,
    reading,
    epoch = 0;
  const pending = new Map(),
    icons = new Map();
  let iconMode = "auto",
    requests = new AbortController();
  try {
    iconMode = localStorage.getItem("pv-icons") || "auto";
  } catch {}
  // Whether setup was finished on this browser.
  let setup = 0;
  // The recovery kit was asked for instead of the Papamo password.
  let useKit = false;
  let destination = "passwords";
  const setupKey = () => "pv-setup-v1:" + owner;
  function onboard() {
    if (!owner || team || state || setup || backup) return;
    try {
      if (localStorage.getItem(setupKey()) === "done") return;
    } catch { /* Private browsing can disable storage. */ }
    destination = tab;
    setup = 1;
    switchTo("passwords");
  }
  function finishSetup() {
    try { localStorage.setItem(setupKey(), "done"); } catch { /* Session only. */ }
    setup = 0;
    note("");
    switchTo(destination);
  }
  function advance(step) {
    if (step !== setup || !state?.managed) return;
    if (step === 5) return finishSetup();
    setup++;
    note("");
    render();
    root.querySelector("h1")?.focus();
  }
  function setupPage(title, help) {
    const logo = el("img", "pv-setup-logo");
    logo.src = "/vault/icon.svg";
    logo.width = logo.height = 68;
    logo.alt = "";
    const heading = el("h1", "", title);
    heading.tabIndex = -1;
    const page = el("section", "pv-setup", logo, heading,
      el("small", "", "Step " + setup + " of 5"), el("p", "", help));
    const step = setup;
    const back = step === 1 ? el("a", "pv-back") : backButton(() => {
      if (saving || step !== setup) return;
      if (step === 2) return session.lock();
      setup--;
      note("");
      render();
      root.querySelector("h1")?.focus();
    });
    if (step === 1) {
      back.href = "/vault";
      back.setAttribute("aria-label", "Back");
    }
    root.append(back, page);
    return page;
  }
  function optionalSetup() {
    const step = setup;
    const skip = button("Not now", () => advance(step));
    if (step === 2) {
      setupPage("Import a KeePass database?",
        "Choose a KDBX file to import your logins and authenticators together. Your original file stays unchanged.")
        .append(row(skip, button("Import KDBX", () => local("Merge"), "primary")));
    } else if (step === 3) {
      setupPage("Connect your phone?",
        "Use the Android app to sync encrypted messages with this vault. You can connect a phone later from Messages.")
        .append(row(skip, button("Connect phone", session.pair, "primary")));
    } else if (step === 4) {
      const codes = el("div", "email-codes");
      setupPage("Get codes from your email?",
        "Each email gets its own address to forward codes to.")
        .append(codes, row(skip));
      emailCodes(codes, owner, (count, adding) => {
        skip.textContent = count ? "Next" : "Not now";
        skip.className = count && !adding ? "primary" : "";
      });
    } else {
      const count = state.accounts.filter(a => a.kind === "KDBX").length;
      const found = count === 1 ? "1 KeePass authenticator is ready." : count + " KeePass authenticators are ready.";
      const box = setupPage(count ? "Add more authenticators?" : "Import authenticators?",
        count ? found + " You can add another account with a QR image or setup link."
          : "Upload an image of an authenticator QR code or use a setup link.");
      if (state.skipped) box.append(el("p", "", "Unsupported setup links skipped: " + state.skipped));
      if (count) skip.textContent = "Finish";
      box.append(
        row(button("Upload QR image", importQR, "primary")),
        row(button("Use setup link or text file", importLinks)),
        row(skip),
      );
    }
  }
  function importQR() {
    form("Upload QR image", "Import", [
      ["image", "One authenticator QR code (PNG, JPEG or WebP, up to 8 MiB)", "file", "", true],
    ], async ({image}, live) => {
      // Avoid passing a file handle across the WebKit worker boundary. Rasterize
      // locally, then send only bounded pixels to the vault worker.
      const data = await bytes(image, 8);
      const magic = new DataView(data.buffer);
      if (data.length < 12) throw new Problem("Choose a PNG, JPEG or WebP image.");
      const type = magic.getUint32(0) === 0x89504e47 ? "image/png"
        : magic.getUint16(0) === 0xffd8 ? "image/jpeg"
        : magic.getUint32(0) === 0x52494646 && magic.getUint32(8) === 0x57454250 ? "image/webp" : null;
      if (!type) throw new Problem("Choose a PNG, JPEG or WebP image.");
      const img = new Image();
      const url = URL.createObjectURL(new Blob([data], {type}));
      data.fill(0);
      let pixels;
      try {
        img.src = url;
        await img.decode().catch(() => { throw new Problem("Cannot read this image. Try a PNG screenshot."); });
        if (!live()) return;
        const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
        const canvas = el("canvas");
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
        canvas.width = 0;
        await change({op: "import-qr"}, {image: pixels});
      } finally {
        URL.revokeObjectURL(url);
        pixels?.data.fill(0);
      }
      if (live()) advance(5);
    });
  }
  function importLinks() {
    form("Import setup links", "Import", [
      ["link", "TOTP setup link", "password"],
      ["file", "Or a text file with one link per line (up to 1 MiB)", "file"],
    ], async ({file, link}, live) => {
      if (file && link.trim()) throw new Problem("Choose a file or paste one link.");
      const text = file ? new TextDecoder("utf-8", {fatal: true}).decode(await bytes(file, 1)) : link;
      if (!live()) return;
      const result = await call("import-codes", {text});
      show(result);
      if (live()) advance(5);
    });
  }
  function lock() {
    if (setup) setup = 1;
    useKit = false;
    // Messages may be locking too, right after this: draw whatever they end up as.
    pane = "";
    handle = fingerprint = null;
    saving = false;
    epoch++;
    clearTimeout(idle);
    clearTimeout(searchTimer);
    resultsFor = matched = null;
    lastDaily = 0;
    worker?.terminate();
    worker = state = report = selected = reading = null;
    for (const p of pending.values()) p.reject(new Problem("Vault locked."));
    pending.clear();
    query = filter = "";
    requests.abort();
    requests = new AbortController();
    icons.clear();
    document.querySelectorAll(".pv-dialog").forEach((d) => {
      d.close();
      d.remove();
    });
    note("");
    render();
  }
  function activity() {
    clearTimeout(idle);
    if (!worker) return;
    idle = setTimeout(() => session.idle(), 300000);
    session.active();
  }
  for (const event of ["pointerdown", "keydown", "input", "wheel"])
    document.addEventListener(event, activity, { passive: true });
  function start() {
    lock();
    worker = new Worker(new URL("./vault-worker.js", import.meta.url), {
      type: "module",
    });
    worker.onmessage = ({ data }) => {
      const p = pending.get(data.id);
      if (!p) return;
      pending.delete(data.id);
      if (data.error) p.reject(new Problem(data.error));
      else p.resolve(data.result);
    };
    worker.onerror = () => {
      lock();
      note("Vault engine unavailable. Reload this page.", true);
    };
    activity();
    note("Opening vault…");
  }
  function call(op, args = {}) {
    if (!worker) throw new Problem("Unlock your vault first.");
    const ticket = ++serial;
    return new Promise((resolve, reject) => {
      pending.set(ticket, { resolve, reject });
      worker.postMessage({ ...args, op, ticket });
    });
  }
  function show(s) {
    state = s;
    if (s.managed) backup = s.revision;
    report = null;
    resultsFor = matched = null;
    render();
    note(
      s.managed
        ? "Synced with Papamo"
        : handle
          ? "Local file · Changes save to the open database."
          : "Local file · Changes download as encrypted copies.",
    );
  }
  // `messages` opens the archive with the key found for it, so both appear at once.
  async function unlock(subject, entropy, sms, { link, foreign, messages }) {
    if (!subject || team || subject !== owner)
      throw new Problem("Switch to your own inbox in Settings first.");
    start();
    const token = epoch;
    try {
      const opened = await call("unlock", { owner, entropy, sms, link, foreign });
      if (setup === 1) setup = 2;
      busy = true;
      await messages(opened.sms);
      if (token !== epoch) return;
      busy = false;
      show(opened.state);
      void daily().catch(failure);
    } catch (e) {
      busy = false;
      if (token === epoch) lock();
      throw e;
    } finally {
      busy = false;
      entropy.fill(0);
    }
  }
  // Only the headers matter here; the encrypted file itself isn't downloaded.
  async function probe(action) {
    const r = await fetch("/api/vault", {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      headers: { "x-vault-action": action, "x-pvault-subject": owner },
      signal: requests.signal,
    });
    return r;
  }
  async function findBackup() {
    if (backup !== null || team || !owner) return;
    const of = owner, r = await probe("read");
    void r.body?.cancel();
    const tag = /^(?:W\/)?"(\d+)"$/.exec(r.headers.get("etag") ?? "");
    if (!r.ok || !tag || of !== owner || r.headers.get("x-pvault-subject") !== of)
      throw new Problem("Could not check your vault. Reload to try again.");
    backup = Number(tag[1]);
  }
  function account(subject, shared) {
    if (owner !== subject || team !== shared) {
      setup = 0;
      backup = null;
      owner = subject;
      team = shared;
      lock();
    }
  }
  // Each tab has its own address. /sms/inbox shows the same page, and pAutofill checks for that
  // address while it connects, so there only choosing a tab moves on.
  const paths = { passwords: "/vault/passwords", authenticators: "/vault/authenticator", messages: "/vault/sms" };
  const tabHere = () => Object.keys(paths).find((name) => paths[name] === location.pathname);
  function address(next, chosen) {
    if (paths[next] === location.pathname || (chosen ? session.connecting() : !tabHere())) return;
    window.history[chosen ? "pushState" : "replaceState"](null, "", paths[next]);
  }
  function switchTo(next, chosen = false) {
    address(next, chosen);
    tab = next;
    query = filter = "";
    selected = null;
    pane = "";
    for (const b of document.querySelectorAll("#pv-tabs button"))
      b.setAttribute("aria-pressed", String(b.dataset.tab === next));
    session.retitle();
    render();
  }
  // Messages can't be shown: they exist, or this account's vault does, and no key is open here.
  const needsKit = () => {
    const { messages, stored } = session.status();
    return !messages && (stored || backup > 0);
  };
  // The tabs, Lock and Connect a phone have nothing to act on until something is open.
  function chrome() {
    const { messages, ready } = session.status();
    document.body.toggleAttribute("data-no-key", !messages && !state);
    document.body.toggleAttribute("data-gate", !ready || (needsKit() && !state));
    const covered = tab !== "messages" || !!setup || needsKit();
    by("foot").hidden = by("workspace").hidden = covered;
    root.hidden = !covered;
    by("pv-message").hidden = !covered || (!state && !setup);
  }
  // The message archive changed. Redraw only what that changes: a kit may be half typed.
  function archiveChanged() {
    if (busy) return;
    const { messages, legacy, older, password } = session.status();
    const next = [needsKit(), messages, legacy, older, password, tab].join();
    if (next === pane) return;
    pane = next;
    if (state && tab !== "messages") return chrome();
    render();
  }
  for (const b of document.querySelectorAll("#pv-tabs button"))
    b.onclick = () => switchTo(b.dataset.tab, true);
  addEventListener("popstate", () => {
    const here = tabHere();
    if (here && here !== tab) switchTo(here);
  });
  by("pv-lock").onclick = session.lock;
  async function openFile() {
    if (!window.showOpenFilePicker) return local("Open");
    const token = epoch;
    try {
      const [picked] = await window.showOpenFilePicker({
        types: [
          {
            description: "KeePass database",
            accept: { "application/octet-stream": [".kdbx"] },
          },
        ],
      });
      const writable =
        (await picked.requestPermission({ mode: "readwrite" })) === "granted";
      const file = await picked.getFile();
      if (token === epoch) local("Open", file, writable ? picked : null);
    } catch (e) {
      if (e.name !== "AbortError" && token === epoch) local("Open");
    }
  }
  const hash = async (data) =>
    new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  async function persist(data) {
    if (!handle) return download(data, state.source);
    const token = epoch,
      file = handle;
    let stream;
    try {
      stream = await file.createWritable({ mode: "exclusive" });
      const current = await hash(await bytes(await file.getFile()));
      if (token !== epoch) {
        await stream.abort();
        return;
      }
      if (!current.every((b, i) => b === fingerprint[i]))
        throw new Problem("File changed.");
      const next = await hash(data);
      await stream.write(data);
      if (token !== epoch) {
        await stream.abort();
        return;
      }
      await stream.close();
      fingerprint = next;
    } catch {
      await stream?.abort().catch(() => {});
      if (token !== epoch) return;
      handle = null;
      download(data, "Edited-" + state.source);
      note(
        "The original file changed or could not be saved. Your edits downloaded separately. Reopen the latest file before continuing.",
        true,
      );
    }
  }
  function local(mode, file, picked) {
    const open = ["Open", "Merge"].includes(mode),
      rotate = mode === "Change password";
    const fields = [];
    if (open && !file)
      fields.push(["file", "Database (.kdbx)", "file", "", true]);
    if (rotate) fields.push(["current", "Current password", "password"]);
    fields.push([
      "password",
      open ? "Master password" : "New master password",
      open ? "password" : "generate",
      "",
      !open,
    ]);
    if (!open)
      fields.push(["repeat", "Confirm password", "password", "", true]);
    if (!rotate) fields.push(["key", "Optional key file", "file"]);
    form(mode + (rotate ? "" : " database"), mode, fields, async (v, live) => {
      if (!open && v.password !== v.repeat)
        throw new Problem("Passwords do not match.");
      const chosen = file || v.file;
      const args = {
        bytes: await bytes(chosen),
        keyfile: await bytes(v.key, 16),
        password: v.password,
        name: chosen?.name || "Personal.kdbx",
      };
      const initial = picked ? await hash(args.bytes) : null;
      if (!live()) return;
      if (v.key && !args.keyfile.length)
        throw new Problem("The selected key file is empty.");
      if (mode === "Merge") {
        await change({ op: "merge" }, args);
        if (live()) advance(2);
        return;
      }
      if (mode === "Export")
        return download(await call("export", args), "Vault.kdbx");
      if (rotate)
        return persist(await call("rotate", { ...args, current: v.current }));
      start();
      const token = epoch;
      try {
        const result = await call("local", args);
        handle = picked;
        fingerprint = initial;
        show(result.state);
        if (result.download) download(result.download, state.source);
      } catch (e) {
        if (token === epoch) {
          lock();
          failure(e);
        }
      }
    });
  }
  async function change(command, args = {}) {
    if (saving) throw new Problem("Wait for the previous save to finish.");
    const token = epoch;
    saving = true;
    try {
      note("Saving…");
      const r = await call("change", { command, ...args });

      selected = r.selected || selected;
      if (command.op === "save" || command.op === "restore")
        filter = query = "";
      show(r.state);
      if (r.download) await persist(r.download);
    } catch (error) {
      if (token === epoch) note("");
      throw error;
    } finally {
      if (token === epoch) saving = false;
    }
  }
  async function newKit() {
    const token = epoch, { legacy } = session.status();
    const [existing, auths] = await Promise.all([probe("read"), probe("codes")]);
    if (
      existing.status !== 204 ||
      !/^(?:W\/)?"0"$/.test(existing.headers.get("etag") ?? "") ||
      existing.headers.get("x-pvault-subject") !== owner ||
      !auths.ok ||
      // An older kit's authenticators open with that kit's key, which the new one will hold.
      (!legacy && (await auths.json()).revision !== 0)
    )
      throw new Problem(
        "Could not verify an empty account. Use your existing 24-word kit or check the connection.",
      );
    const { recoveryWords, recoveryPdf } = await import("./recovery-kit.js");
    if (epoch !== token || !(legacy || session.canCreate())) return;
    const raw = crypto.getRandomValues(new Uint8Array(32));
    const hex = Array.from(raw, (b) => b.toString(16).padStart(2, "0")).join(
      "",
    );
    raw.fill(0);
    const words = recoveryWords(hex).join(" ");
    const pdf = await recoveryPdf(hex, by("account-name").textContent);
    if (epoch !== token) return;
    const d = el("dialog", "pv-dialog");
    d.setAttribute("aria-label", "New recovery kit");
    const proceed = button(
      "I saved my kit",
      async () => {
        d.close();
        try {
          await session.unlock(words);
        } catch (error) {
          note(error.message || "Could not finish. Try again.", true);
        }
      },
      "primary",
    );
    proceed.disabled = true;
    d.append(backButton(() => d.close()));
    d.append(
      el("h2", "", "Save your recovery kit"),
      el(
        "p",
        "",
        legacy
          ? "This opens everything on papamo.dev. Keep your 12-word kit too: pAutofill and the desktop app still ask for it."
          : "Only you can recover this vault. Store the PDF somewhere safe. A new kit cannot open existing backups.",
      ),
      row(
        button("Download PDF", () => {
          download(pdf, "pVault-Recovery-Kit.pdf");
          proceed.disabled = false;
        }),
        proceed,
      ),
    );
    d.onclose = () => d.remove();
    document.body.append(d);
    d.showModal();
  }
  const icon = (path) =>
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="' + path +
    '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function gatePage(title, help) {
    const logo = el("img", "pv-setup-logo");
    logo.src = "/vault/icon.svg";
    logo.width = logo.height = 68;
    logo.alt = "";
    const heading = el("h1", "", title);
    heading.tabIndex = -1;
    const status = el("p", "pv-gate-note");
    status.id = "pv-gate-note";
    status.setAttribute("role", "alert");
    const page = el("section", "pv-setup pv-gate", logo, heading);
    if (help) page.append(el("p", "", help));
    page.append(status);
    root.append(page);
    return page;
  }
  function locked() {
    const { messages, legacy, older, password } = session.status();
    if (team && messages)
      return gatePage("Personal vault", "Switch to your own inbox in Settings to use your Papamo vault.");
    if (!team && legacy && backup === null) {
      gatePage("One moment…");
      const token = epoch;
      findBackup().then(() => { if (token === epoch && !state) render(); }, failure);
      return;
    }
    if (!team && legacy && !backup) return upgrade();
    if (password && !useKit && !older && !setup) return passwordGate(messages);
    const box = setup
      ? setupPage("Unlock your vault", "Use your recovery kit, or make one if you're new.")
      : gatePage(
          older ? "Add your older kit" : state ? "Unlock messages" : messages ? "Unlock passwords" : "Unlock pVault",
          older ? "This kit opens your passwords. Your messages use your 12-word kit. You'll only do this once."
            : legacy ? "Use your 24-word kit." : "");
    const pdf = button("Upload recovery PDF", () => by("kit-file").click(), "primary pv-upload");
    pdf.insertAdjacentHTML("afterbegin", icon("M12 16V4M7 9l5-5 5 5M4 16v4h16v-4"));
    pdf.disabled = !owner;
    const input = el("input", "pv-words");
    input.type = "password";
    input.autocomplete = "off";
    input.spellcheck = false;
    input.required = true;
    input.placeholder = "Recovery words";
    input.setAttribute("aria-label", input.placeholder);
    const submit = el("button", "", "Unlock");
    submit.disabled = !owner;
    const f = el("form", "pv-unlock", input, submit);
    f.onsubmit = async (e) => {
      e.preventDefault();
      submit.disabled = pdf.disabled = true;
      try {
        await session.unlock(input.value);
      } catch (error) {
        note(error.message || "Check your words and account.", true);
      } finally {
        submit.disabled = pdf.disabled = false;
      }
    };
    box.append(row(pdf), el("p", "pv-or", "or"), f);
    if (!messages) {
      const keep = el("input");
      keep.type = "checkbox";
      keep.checked = session.remember();
      keep.onchange = () => session.remember(keep.checked);
      box.append(el("label", "pv-keep", keep, "Remember messages on this browser"));
    }
    if (owner && !team && session.canCreate() && !backup)
      box.append(row(button("Create a recovery kit", newKit)));
    if (setup) {
      box.append(button("Skip for now", finishSetup, "pv-setup-link"));
      return;
    }
    const links = el("div", "pv-gate-links");
    if (password && !older) links.append(button("Use password", () => { useKit = false; render(); }, "pv-setup-link"));
    if (!team && needsKit()) links.append(button("Forgot recovery key?", forgot, "pv-setup-link"));
    if (!state && !older)
      links.append(button("Use a KeePass file", () => {
        links.replaceChildren(
          button("Open KDBX", openFile, "pv-setup-link"),
          button("New KDBX", () => local("Create"), "pv-setup-link"),
        );
      }, "pv-setup-link"));
    box.append(links);
  }
  function passwordGate(messages) {
    const box = gatePage(state ? "Unlock messages" : messages ? "Unlock passwords" : "Unlock pVault");
    const input = el("input");
    input.type = "password";
    input.autocomplete = "current-password";
    input.required = true;
    input.placeholder = "Papamo password";
    input.setAttribute("aria-label", input.placeholder);
    const submit = el("button", "primary", "Unlock");
    const f = el("form", "pv-unlock", input, submit);
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (submit.disabled) return;
      submit.disabled = true;
      note("");
      try {
        await session.unlockPassword(input.value);
      } catch (error) {
        note(error.message || "Check your connection and try again.", true);
        input.select();
      } finally {
        submit.disabled = false;
      }
    };
    box.append(f, button("Forgot password? Use recovery kit", () => { useKit = true; render(); }, "pv-setup-link"));
    input.focus();
  }
  function askPassword(save) {
    form("Unlock with your Papamo password?", "Turn on", [
      ["password", "Papamo password", "password", "", true],
    ], async ({ password }) => {
      try {
        await save(password);
      } catch (error) {
        throw new Problem(error.message);
      }
    }, { help: "This browser won't ask for your recovery kit again. Keep it for new browsers.", cancel: "Not now" });
  }
  // A 12-word kit opens messages only, and its key is also on the phone, so it can't guard
  // passwords. A new kit can hold it instead.
  function upgrade() {
    gatePage("Get one kit for everything",
      "Your 12-word kit only opens messages. A new kit opens passwords and authenticators too. Your phone stays connected.")
      .append(row(button("Not now", () => switchTo("messages", true)), button("Make new kit", newKit, "primary")));
  }
  function forgot() {
    root.replaceChildren();
    const page = el("section", "pv-setup pv-gate pv-doom");
    const status = el("p", "pv-gate-note");
    status.id = "pv-gate-note";
    status.setAttribute("role", "alert");
    const heading = el("h1", "", "Delete everything?");
    heading.tabIndex = -1;
    const mark = el("div", "pv-doom-mark");
    mark.innerHTML = icon("M12 3 2 20h20zM12 10v4M12 17v.01");
    const send = button("Email delete link", async () => {
      send.disabled = true;
      note("Sending…");
      try {
        const { email } = await session.reset();
        heading.textContent = "Check your email";
        const address = el("strong", "pv-doom-email", email);
        address.title = email;
        list.replaceWith(el("p", "", "Open the link within an hour to delete everything. Nothing is deleted yet."), address);
        help.remove();
        send.remove();
        back.textContent = "Back";
        note("");
        heading.focus();
      } catch (error) {
        note(error.message, true);
        send.disabled = false;
      }
    }, "pv-doom-button");
    const back = button("Keep my vault", () => render());
    const help = el("p", "", "Without your recovery key, nobody can open this vault. You can only destroy it and start over.");
    const list = el("ul", "pv-doom-list",
      ...["Every password", "Every authenticator", "Every message and contact", "Every connected phone"].map(t => el("li", "", t)));
    page.append(mark, heading, help, list, status, row(back, send));
    root.append(page);
    heading.focus();
  }
  const folders = () => state.groups.filter((g) => !g.trash);
  function edit(e = {}, requireOtp = false) {
    const fields = [
      ["title", "Title", "text", e.title, true],
      ["user", "Username", "text", e.user],
      [
        "password",
        e.id ? "New password (blank keeps current)" : "Password",
        "generate",
      ],
      ["url", "Website", "text", e.url],
    ];
    if (!e.id)
      fields.push([
        "folder",
        "Group",
        folders(),
        folders().find((g) => g.id === filter)?.id,
      ]);
    fields.push(
      ["tags", "Tags", "text", e.tags?.join(", ")],
      ["expiry", "Expires", "date", e.expiry?.slice(0, 10)],
      [
        "otp",
        e.otp ? "Replace authenticator (optional)" : "Authenticator setup link",
        "password",
        "",
        requireOtp,
      ],
      ["notes", "Notes", "notes", e.notes],
    );
    form(e.id ? "Edit login" : "New login", "Save", fields, (v) =>
      change({ op: "save", id: e.id, ...v }),
    );
  }
  function auth(a) {
    if (!state.managed || a?.kind === "KDBX")
      return edit(
        state.entries.find((e) => e.id === a?.id),
        true,
      );
    form(
      a ? "Replace authenticator" : "Add authenticator",
      "Save",
      [["uri", "Time-based setup link (otpauth://)", "password", "", true]],
      async ({ uri }) => show(await call("auth", { uri, id: a?.id })),
    );
  }
  function move(id, group = false) {
    form(
      "Move to group",
      "Move",
      [
        [
          "target",
          "Destination",
          folders().filter((g) => g.id !== id),
          "",
          true,
        ],
      ],
      (v) => change({ op: "move", group, id, ...v }),
    );
  }
  function remove(e, group = false) {
    const op = e.trash || !state.binEnabled ? "purge" : "trash";
    if (
      confirm(
        op === "purge"
          ? "Delete permanently, including any contents?"
          : "Move to the recycle bin?",
      )
    ) {
      filter = "";
      return change({ op, id: e.id, group });
    }
  }
  function groupForm(g, create = false) {
    form(
      create ? "New group" : "Rename group",
      "Save",
      [["name", "Name", "text", create ? "" : g.name, true]],
      (v) =>
        change({
          op: create ? "create" : "rename",
          group: true,
          id: g.id,
          ...v,
        }),
    );
  }
  function setIcons(mode) {
    iconMode = mode;
    try {
      localStorage.setItem("pv-icons", mode);
    } catch {}
    if (mode === "off") {
      requests.abort();
      requests = new AbortController();
      icons.clear();
    }
    render();
  }
  function mark(e) {
    const box = el("span", "pv-mark", e.title.slice(0, 1).toUpperCase());
    if (!e.url || iconMode === "off") return box;
    let host;
    try {
      const url = new URL(e.url.includes("://") ? e.url : "https://" + e.url);
      if (
        !["http:", "https:"].includes(url.protocol) ||
        !url.hostname.includes(".") ||
        url.username ||
        url.password
      )
        return box;
      host = url.hostname;
    } catch {
      return box;
    }
    if (!icons.has(host))
      icons.set(
        host,
        fetch("/api/vault", {
          method: "POST",
          headers: { "x-vault-action": "icon" },
          body: host,
          signal: requests.signal,
          redirect: "error",
          referrerPolicy: "no-referrer",
        })
          .then((r) =>
            r.ok && r.headers.get("content-type") === "image/png"
              ? r.blob()
              : null,
          )
          .catch(() => null),
      );
    icons.get(host).then((blob) => {
      if (!blob || !box.isConnected) return;
      const img = el("img");
      img.alt = "";
      img.src = URL.createObjectURL(blob);
      img.onload = img.onerror = () => URL.revokeObjectURL(img.src);
      box.replaceChildren(img);
    });
    return box;
  }
  function details(e) {
    const id = e.id,
      dl = el("dl"),
      actions = row(),
      panel = el(
        "section",
        "pv-detail",
        el("div", "pv-heading", el("h2", "", e.title), actions),
        dl,
      );
    const line = (name, ...vs) =>
      dl.append(el("dt", "", name), el("dd", "", ...vs));
    if (e.trash) {
      actions.append(
        button("Restore", () => change({ op: "restore", id })),
        button("Delete permanently", () => remove(e), "pv-danger"),
      );
      return panel;
    }
    const secret = (key) => call("secret", { id, key });
    const field = (key, value) => change({ op: "field", id, key, value });
    const protect = (key) => {
      const mask = el("span", "", "••••••••");
      const reveal = button("Show", async () => {
        if (reveal.textContent === "Show") {
          mask.textContent = await secret(key);
          reveal.textContent = "Hide";
          setTimeout(() => {
            mask.textContent = "••••••••";
            reveal.textContent = "Show";
          }, 15000);
        } else {
          mask.textContent = "••••••••";
          reveal.textContent = "Show";
        }
      });
      return row(
        mask,
        reveal,
        button("Copy", async () => copy(await secret(key))),
      );
    };
    actions.append(
      button("Edit", () => edit(e), "primary"),
      button("Copy password", async () => copy(await secret("Password"))),
      button("Move", () => move(id)),
      button("Duplicate", () => change({ op: "duplicate", id })),
      button("Delete", () => remove(e), "pv-danger"),
    );
    if (e.user)
      line(
        "Username",
        row(
          e.user,
          button("Copy", () => copy(e.user)),
        ),
      );
    line("Password", protect("Password"));
    if (e.url)
      line(
        "Website",
        row(
          e.url,
          button("Copy", () => copy(e.url)),
        ),
      );
    if (e.otp)
      line(
        "Authenticator",
        row(
          button("View codes", () => switchTo("authenticators", true)),
          button(
            "Remove",
            () => confirm("Remove this authenticator?") && field("otp", null),
          ),
        ),
      );
    if (e.tags.length) line("Tags", e.tags.join(", "));
    if (e.expiry) line("Expires", e.expiry.slice(0, 10));
    if (e.notes) line("Notes", e.notes);
    for (const key of e.fields) {
      const r = protect(key);
      r.append(
        button(
          "Remove",
          () => confirm("Remove this field?") && field(key, null),
        ),
      );
      line(key, r);
    }
    e.attachments.forEach((a, index) =>
      line(
        "File",
        row(
          button(a.name + " (" + a.size + " B)", async () =>
            download(await call("attachment", { id, index }), a.name),
          ),
          button(
            "Remove",
            () =>
              confirm("Remove this file?") &&
              change({ op: "detach", id, index }),
          ),
        ),
      ),
    );
    line(
      "Add",
      row(
        button("Protected field", () =>
          form(
            "Protected field",
            "Save",
            [
              ["key", "Field name", "text", "", true],
              ["value", "Value", "password", "", true],
            ],
            (v) => {
              if (v.key.trim().toLowerCase() === "otp")
                throw new Problem("Use Edit to set up an authenticator.");
              if (!e.fields.includes(v.key) || confirm("Replace this field?"))
                return field(v.key, v.value);
            },
          ),
        ),
        button("Attach file", () =>
          form(
            "Attach up to 10 MiB",
            "Attach",
            [["file", "File", "file", "", true]],
            async ({ file }, live) => {
              const data = await bytes(file, 10);
              if (live())
                await change(
                  { op: "attach", id, name: file.name },
                  { bytes: data },
                );
            },
          ),
        ),
      ),
    );
    if (e.history.length) {
      const h = el(
        "details",
        "",
        el("summary", "", e.history.length + " previous versions"),
      );
      e.history.forEach((v, index) =>
        h.append(
          row(
            el(
              "details",
              "",
              el("summary", "", v.title + " · " + v.date),
              el(
                "p",
                "",
                [
                  v.user,
                  v.url,
                  v.files + " attachments",
                  v.fields + " fields",
                ].join(" · "),
              ),
            ),
            button(
              "Restore",
              () =>
                confirm("Restore this version?") &&
                change({ op: "version", id, index }),
            ),
          ),
        ),
      );
      line("History", h);
    }
    return panel;
  }
  function matches(s) {
    return s.toLowerCase().includes(query.toLowerCase());
  }
  function passwords() {
    const sidebar = el("div", "pv-sidebar"),
      entries = state.entries;
    const active = entries.filter((e) => !e.trash),
      expired = active.filter(
        (e) => e.expiry && Date.parse(e.expiry) <= Date.now(),
      );
    let items = active;
    function option(key, label, list) {
      const b = button(label, () => {
        filter = key;
        selected = null;
        render();
      });
      b.append(el("span", "", String(list.length)));
      b.setAttribute("aria-pressed", String(key === filter));
      sidebar.append(b);
      if (filter === key) items = list;
    }
    option("", "All logins", active);
    option("expired", "Expired", expired);
    if (report)
      for (const [key, label] of [
        ["weak", "Weak"],
        ["reused", "Reused"],
        ["exposed", "Exposed"],
      ]) {
        if (report[key])
          option(
            key,
            label,
            active.filter((e) => report[key].includes(e.id)),
          );
      }
    sidebar.append(el("h3", "", "Groups"));
    for (const g of state.groups) {
      option(
        g.id,
        "　".repeat(Math.min(g.depth, 6)) + (g.bin ? "Recycle bin" : g.name),
        entries.filter((e) => (g.bin ? e.trash : e.folder === g.id)),
      );
    }
    const group = state.groups.find((g) => g.id === filter);
    if (!group?.trash)
      sidebar.append(
        button("+ New group", () => groupForm(group || folders()[0], true)),
      );
    if (group && !group.bin) {
      if (group.trash)
        sidebar.append(
          button("Restore group", () =>
            change({ op: "restore", id: group.id, group: true }),
          ),
        );
      else sidebar.append(button("Rename", () => groupForm(group)));
      if (group.depth) {
        if (!group.trash)
          sidebar.append(button("Move group", () => move(group.id, true)));
        sidebar.append(button("Delete group", () => remove(group, true)));
      }
    }
    items = items
      .filter((e) => !query || (resultsFor === query && matched?.has(e.id)))
      .sort((a, b) => order * a[sort].localeCompare(b[sort]));
    const content = el("div", "pv-content"),
      grid = el("div", "pv-grid", sidebar, content);
    if (!items.length) {
      content.append(
        el(
          "div",
          "pv-empty",
          el(
            "h2",
            "",
            query || filter ? "No matching logins" : "No logins yet",
          ),
          el(
            "p",
            "",
            query || filter
              ? "Try another group or search."
              : "Add a login or merge an existing KeePass database.",
          ),
          row(
            button("New login", () => edit(), "primary"),
            button("Merge KDBX", () => local("Merge")),
          ),
        ),
      );
      return grid;
    }
    const head = el("tr"),
      body = el("tbody"),
      list = el(
        "div",
        "pv-list",
        el("table", "pv-table", el("thead", "", head), body),
      );
    content.append(list);
    for (const [key, title] of [
      ["title", "Title"],
      ["user", "Username"],
      ["url", "Website"],
      ["notes", "Notes"],
    ]) {
      head.append(
        el(
          "th",
          "",
          button(
            title + (sort === key ? (order === 1 ? " ↑" : " ↓") : ""),
            () => {
              order = sort === key ? -order : 1;
              sort = key;
              render();
            },
          ),
        ),
      );
    }
    function select(e, tr) {
      selected = e.id;
      body
        .querySelector("[aria-selected=true]")
        ?.setAttribute("aria-selected", "false");
      tr.setAttribute("aria-selected", "true");
      content.querySelector(".pv-detail")?.remove();
      content.append(details(e));
    }
    for (const e of items) {
      const name = button(
        "",
        () => {
          if (selected === e.id && !e.trash) edit(e);
          else select(e, tr);
        },
        "pv-brand",
      );
      name.append(mark(e), el("span", "", e.title || "Untitled"));
      const tr = el(
        "tr",
        "",
        el("td", "", name),
        ...[e.user, e.url, e.notes].map((v) => el("td", "", v)),
      );
      tr.onclick = (event) => {
        if (!event.target.closest("button")) select(e, tr);
      };
      tr.ondblclick = () => {
        if (!e.trash && !document.querySelector(".pv-dialog")) edit(e);
      };
      body.append(tr);
      if (e.id === selected) select(e, tr);
    }
    if (!content.querySelector(".pv-detail")) select(items[0], body.firstChild);
    return grid;
  }
  function authenticators() {
    const grid = el("div", "pv-codes");
    for (const a of state.accounts.filter((a) => matches(a.name))) {
      const output = el("output", "", "…"),
        left = el("small", "pv-remaining"),
        bar = el("progress");
      bar.max = a.period;
      bar.value = 0;
      const controls = row(
        button("Copy code", async () => {
          const code = (await call("codes")).find(
            (c) => c.id === a.id && c.kind === a.kind,
          );
          if (code && code.expires > Date.now()) await copy(code.code);
        }),
        button("Replace", () => auth(a)),
      );
      if (a.kind === "pAutofill")
        controls.append(
          button("Copy to login", () =>
            form(
              "Copy authenticator to login",
              "Copy",
              [
                [
                  "id",
                  "Login",
                  state.entries.filter((e) => !e.trash),
                  "",
                  true,
                ],
              ],
              ({ id }) => {
                if (
                  !state.entries.find((e) => e.id === id)?.otp ||
                  confirm("Replace the existing authenticator?")
                )
                  return change({ op: "link", account: a.id, id });
              },
            ),
          ),
        );
      controls.append(
        button(
          "Remove",
          async () => {
            if (!confirm("Remove this authenticator?")) return;
            if (a.kind === "KDBX")
              await change({ op: "field", id: a.id, key: "otp", value: null });
            else show(await call("auth", { id: a.id, remove: true }));
          },
          "pv-danger",
        ),
      );
      const card = el(
        "article",
        "pv-code",
        el(
          "div",
          "pv-heading",
          el("strong", "", a.name),
          el("small", "", a.kind),
        ),
        el("div", "pv-heading", output, left),
        bar,
        controls,
      );
      card.dataset.key = a.kind + a.id;
      grid.append(card);
    }
    if (!grid.childElementCount)
      grid.append(
        el(
          "div",
          "pv-empty",
          el("h2", "", query ? "No results" : "No authenticators yet"),
          el(
            "p",
            "",
            "Add a time-based setup link to see rotating codes here.",
          ),
        ),
      );
    if (state.skipped)
      grid.append(
        el(
          "p",
          "",
          state.skipped + " unsupported setup links could not be displayed.",
        ),
      );
    return grid;
  }
  async function tick() {
    if (tab !== "authenticators" || !state || document.hidden) return;
    for (const card of root.querySelectorAll(".pv-code")) {
      if (Number(card.dataset.expires) <= Date.now()) {
        card.querySelector("output").textContent = "…";
        card.querySelector("progress").value = 0;
        card.querySelector(".pv-remaining").textContent = "";
      }
    }
    if (reading) return;
    const token = (reading = worker);
    try {
      const snapshot = state;
      const codes = await call("codes");
      if (token !== worker || snapshot !== state || document.hidden) return;
      for (const card of root.querySelectorAll(".pv-code")) {
        const c = codes.find((x) => x.kind + x.id === card.dataset.key);
        if (!c) continue;
        const remaining = Math.max(
          0,
          Math.ceil((c.expires - Date.now()) / 1000),
        );
        card.dataset.expires = String(c.expires);
        card.querySelector("output").textContent = remaining ? c.code : "…";
        card.querySelector("progress").value = remaining;
        card.querySelector(".pv-remaining")?.replaceChildren(remaining + "s");
      }
    } catch (e) {
      if (token === worker) failure(e);
    } finally {
      if (reading === token) reading = null;
    }
  }
  setInterval(tick, 1000);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden)
      root.querySelectorAll("output").forEach((o) => (o.textContent = "…"));
    else void tick();
  });
  async function history(record) {
    const slot = "pv-health-" + owner;
    const data = await call("history", {
      payload: localStorage.getItem(slot),
      record,
    });
    if (record) localStorage.setItem(slot, data);
    return data;
  }
  async function daily() {
    if (!state?.managed || document.hidden || Date.now() - lastDaily < 86400000)
      return;
    const info = await history();
    if (!info.daily || Date.now() - (info.scans[0]?.date || 0) < 86400000)
      return;
    lastDaily = Date.now();
    await health(true, true);
  }
  setInterval(() => {
    if (!pending.size && !document.querySelector(".pv-dialog"))
      void daily().catch(failure);
  }, 3600000);
  async function healthHistory() {
    const info = await history();
    const d = el("dialog", "pv-dialog", el("h2", "", "Password health"));
    d.setAttribute("aria-label", "Password health");
    d.append(
      el(
        "p",
        "",
        "Breach checks send five-character hash prefixes to Have I Been Pwned. Up to 30 summaries are encrypted on this browser. Daily checks run only while unlocked.",
      ),
    );
    const toggle = button(
      info.daily ? "Disable daily checks" : "Enable daily checks",
      async () => {
        await history({ daily: !info.daily });
        d.close();
        lastDaily = 0;
        if (!info.daily) await daily();
      },
    );
    d.append(
      row(
        toggle,
        button("Close", () => d.close()),
      ),
    );
    for (const r of info.scans)
      d.append(
        el(
          "small",
          "",
          new Date(r.date).toLocaleString() +
            " · " +
            r.weak +
            " weak · " +
            r.reused +
            " reused · " +
            r.exposed +
            " exposed",
        ),
      );
    d.onclose = () => d.remove();
    document.body.append(d);
    d.showModal();
  }
  async function health(online, automatic = false) {
    if (
      online &&
      !automatic &&
      !confirm(
        "Check all passwords with Have I Been Pwned? Your browser sends the first five characters of each SHA-1 hash and compares padded results locally.",
      )
    )
      return;
    note("Checking passwords…");
    const result = await call("health", { online });
    if (online && state.managed)
      await history({
        date: Date.now(),
        weak: result.weak.length,
        reused: result.reused.length,
        exposed: result.exposed.length,
      });
    if (automatic) {
      note("Daily check complete · " + result.exposed.length + " exposed.");
      return;
    }
    report = result;
    if (!online) delete report.exposed;
    filter = online ? "exposed" : "weak";
    query = "";
    render();
    note("Check complete. Choose a result in the sidebar.");
  }
  async function sync() {
    if (saving || document.querySelector(".pv-dialog") || pending.size) return;
    root.inert = true;
    try {
      const next = await call("sync");
      if (next) show(next);
    } finally {
      root.inert = false;
    }
  }
  window.addEventListener("focus", () => {
    if (state?.managed && tab !== "messages" && !document.hidden && !report)
      sync().catch(failure);
  });
  function render() {
    root.replaceChildren();
    chrome();
    if (tab === "messages" && !setup && !needsKit()) return;
    if (!state || tab === "messages") return locked();
    if (setup) return optionalSetup();
    const authTab = tab === "authenticators";
    const search = el("input");
    search.type = "search";
    search.value = query;
    search.placeholder = authTab ? "Search authenticators" : "Search logins";
    search.setAttribute("aria-label", search.placeholder);
    const controls = row(
      button(
        authTab ? "+ Add authenticator" : "+ New login",
        () => (authTab ? auth() : edit()),
        "primary",
      ),
    );
    if (state.managed) controls.append(button("Sync", sync));
    const options = el("select");
    options.setAttribute("aria-label", "Vault tools");
    options.add(new Option("Tools", ""));
    const actions = new Map();
    function tool(label, fn) {
      actions.set(label, fn);
      options.add(new Option(label, label));
    }
    if (!authTab) {
      tool("Check weak and reused passwords", () => health(false));
      tool("Check exposed passwords", () => health(true));
      if (state.managed) tool("Check history and daily checks", healthHistory);
      tool(
        iconMode === "off" ? "Enable site icons" : "Disable site icons",
        () => setIcons(iconMode === "off" ? "on" : "off"),
      );
    }
    if (authTab) {
      tool("Upload QR image", importQR);
      if (state.managed) tool("Use setup link or text file", importLinks);
    }
    tool("Export KDBX", () => local("Export"));
    tool("Merge KDBX", () => local("Merge"));
    if (!state.managed)
      tool("Change master password", () => local("Change password"));
    tool("Open another vault in a new tab", () =>
      window.open(
        "/vault/passwords",
        "_blank",
        "noopener,noreferrer",
      ),
    );
    tool("Close database", session.lock);
    options.onchange = () => {
      const fn = actions.get(options.value);
      options.value = "";
      if (fn) Promise.resolve().then(fn).catch(failure);
    };
    controls.append(options);
    root.append(
      el("div", "pv-tools", el("h2", "", state.source), search, controls),
    );
    if (!authTab && iconMode === "auto")
      root.append(
        el(
          "div",
          "pv-banner",
          el(
            "span",
            "",
            "Site icons load automatically through Papamo using website hostnames.",
          ),
          button("Use initials", () => setIcons("off")),
          button("Dismiss", () => setIcons("on")),
        ),
      );
    function results() {
      return authTab ? authenticators() : passwords();
    }
    root.append(results());
    void tick();
    search.autocomplete = "off";
    search.spellcheck = false;
    search.maxLength = 1024;
    if (!authTab)
      search.title =
        "Search by title, user, URL, tag, group, notes, attr, attach, is or pw. Use quotes for phrases.";
    async function updateSearch() {
      const term = search.value;
      if (!search.isConnected) return;
      if (!authTab && term) {
        const ids = await call("search", { query: term.trim().toLowerCase() });
        if (!search.isConnected || term !== search.value) return;
        resultsFor = term;
        matched = new Set(ids);
      }
      query = term;
      root.lastChild.replaceWith(results());
      void tick();
    }
    search.oninput = () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => updateSearch().catch(failure), 120);
    };
    if (!authTab && query && resultsFor !== query)
      void updateSearch().catch(failure);
  }
  // Addresses from before the tabs had their own.
  const old = location.hash === "#passwords" ? "passwords" : location.pathname === "/vault" ? "messages" : "";
  if (old) window.history.replaceState(null, "", paths[old]);
  const first = tabHere();
  if (first) switchTo(first);
  return {
    account, unlock, lock, onboard, archiveChanged, findBackup, note,
    open: () => !!state,
    empty: () => !backup,
    redraw: render,
    askPassword,
    connecting: session.connecting,
    show: switchTo,
    paired: () => advance(3),
  };
}
