// One isolated worker per unlock. Termination discards keys, KDBX and pending responses.
import init, { Vault, weak } from "./wasm/pvault_web.js";
import { keepassLink } from "./keepass-otp.js";
import { readQR } from "./read-qr.js";
import { parse, generate } from "./vault-otp.js";
const ready = init(),
  enc = new TextEncoder(),
  utf = (s) => enc.encode(s);
const hex = (b) =>
  Array.from(new Uint8Array(b), (v) => v.toString(16).padStart(2, "0")).join(
    "",
  );
const decode = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
function encode(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192)
    s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
}
const random = () => crypto.getRandomValues(new Uint8Array(12));
const empty = new Uint8Array();
let healthKey,
  subject,
  outer,
  inner,
  otpKey,
  writer,
  db,
  revision = 0,
  source,
  localKey = empty,
  portable,
  accounts = [],
  summary;
const digest = async (alg, data) =>
  hex(await crypto.subtle.digest(alg, utf(data)));
async function hkdf(raw, salt, label) {
  const key = await crypto.subtle.importKey("raw", raw, "HKDF", false, [
    "deriveBits",
  ]);
  return new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: "HKDF", hash: "SHA-256", salt, info: utf(label) },
      key,
      256,
    ),
  );
}
async function aes(bytes) {
  try {
    return await crypto.subtle.importKey("raw", bytes, "AES-GCM", false, [
      "encrypt",
      "decrypt",
    ]);
  } finally {
    bytes.fill(0);
  }
}
async function keys({ owner, entropy }) {
  if (
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(owner) ||
    entropy.length !== 32
  )
    throw "Use the 24 words for this account.";
  subject = owner.toLowerCase();
  const salt = Uint8Array.from(subject.replaceAll("-", "").match(/../g), (x) =>
    parseInt(x, 16),
  );
  healthKey = await aes(
    await hkdf(entropy, salt, "pVault web health history v1"),
  );
  outer = await aes(
    await hkdf(entropy, salt, "pVault hosted backup AES-GCM v1"),
  );
  const bytes = await hkdf(entropy, salt, "pVault hosted backup KDBX v1");
  inner = encode(bytes);
  bytes.fill(0);
  entropy.fill(0);
}
// Authenticators are sealed with the messages key, which pAutofill holds too.
async function messageKeys(sms) {
  if (!/^(?:[\x21-\x7e]{32}|[a-f0-9]{64})$/.test(sms))
    throw "Use the 24 words for this account.";
  otpKey = await aes(
    await hkdf(
      utf(sms),
      utf(subject),
      "papamo/pautofill/authenticator-vault/v1",
    ),
  );
  writer = await digest("SHA-256", "pVault/authenticator-writer/v2:" + sms);
}
async function request(action, body) {
  const headers = { "x-vault-action": action, "x-pvault-subject": subject };
  if (action === "save-codes") headers["x-pvault-writer"] = writer;
  const r = await fetch("/api/vault", {
    method: "POST",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(45000),
    credentials: "same-origin",
    headers,
    body,
  });
  if (r.status === 401) throw "Sign in again.";
  if (r.status === 409)
    throw "Another device made a change. Sync before saving again.";
  if (r.status === 413)
    throw "The encrypted file exceeds the web upload limit. Use the desktop app.";
  if (r.status === 423 || r.status === 412)
    throw "Recovery settings changed. Lock and reopen with your current kit.";
  if (!r.ok) throw "Sync failed. Check your connection and recovery kit.";
  return r;
}
async function readLimited(r, max) {
  const reader = r.body?.getReader();
  if (!reader) throw "Missing vault data.";
  const chunks = [];
  let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.byteLength;
    if (n > max) {
      await reader.cancel();
      throw "Response exceeds the size limit.";
    }
    chunks.push(value);
  }
  const data = new Uint8Array(n);
  let offset = 0;
  for (const chunk of chunks) {
    data.set(chunk, offset);
    offset += chunk.length;
  }
  return data;
}
async function passwords() {
  const r = await request("read");
  if (r.headers.get("x-pvault-subject") !== subject)
    throw "Account changed. Sign in again.";
  // The CDN can weaken response ETags. Still require the exact revision
  // from the authenticated backup header, including its quotes.
  const tag = r.headers.get("etag")?.replace(/^W\//, "");
  if (r.status === 204 && tag === '"0"')
    return { file: Vault.create(), rev: 0 };
  const bytes = await readLimited(r, 33554432);
  if (
    bytes.length < 44 ||
    bytes.length > 33554432 ||
    new TextDecoder().decode(bytes.subarray(0, 8)) !== "PVBACK01"
  )
    throw "Invalid password backup.";
  const rev = Number(new DataView(bytes.buffer).getBigUint64(8));
  if (!Number.isSafeInteger(rev) || rev < 1 || tag !== '"' + rev + '"')
    throw "Invalid backup revision.";
  const plain = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: bytes.subarray(16, 28),
      additionalData: bytes.subarray(0, 16),
    },
    outer,
    bytes.subarray(28),
  );
  return { file: Vault.open(new Uint8Array(plain), inner, empty), rev };
}
async function upload(bytes) {
  if (bytes.length + 44 > 33554432) throw "Encrypted vault exceeds 32 MiB.";
  const header = new Uint8Array(16);
  header.set(utf("PVBACK01"));
  new DataView(header.buffer).setBigUint64(8, BigInt(revision + 1));
  const iv = random();
  const data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: header },
    outer,
    bytes,
  );
  await request("write", new Blob([header, iv, data]));
  revision++;
}
async function unseal(item) {
  const b = decode(item);
  const clear = new Uint8Array(
    await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: b.subarray(0, 12) },
      otpKey,
      b.subarray(12),
    ),
  );
  try {
    const doc = JSON.parse(new TextDecoder().decode(clear));
    if (doc.version !== 1 || !Array.isArray(doc.entries))
      throw "Invalid authenticator backup.";
    return doc.entries;
  } finally {
    clear.fill(0);
  }
}
async function seal(row) {
  const iv = random(),
    clear = utf(JSON.stringify({ version: 1, entries: [row] }));
  try {
    const bytes = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv },
      otpKey,
      clear,
    );
    return encode(new Uint8Array([...iv, ...new Uint8Array(bytes)]));
  } finally {
    clear.fill(0);
  }
}
async function codes() {
  const v = JSON.parse(
    new TextDecoder().decode(
      await readLimited(await request("codes"), 16_100_000),
    ),
  );
  const bad = "Invalid authenticator backup.";
  if (
    ![5, 5000].includes(v.limit) ||
    !Number.isSafeInteger(v.revision) ||
    v.revision < 0
  )
    throw bad;
  let rows = [],
    items = [];
  if (Array.isArray(v.items)) {
    if (v.ciphertext != null || v.items.length > 5000) throw bad;
    items = v.items;
    for (const item of items) {
      const decoded = await unseal(item);
      if (decoded.length !== 1) throw bad;
      rows.push(decoded[0]);
    }
  } else if (v.ciphertext) {
    rows = await unseal(v.ciphertext);
    if (rows.length > 5000) throw bad;
    items = await Promise.all(rows.map(seal));
  } else if (v.revision !== 0) throw bad;
  if (
    rows.length > 5000 ||
    rows.some(
      (r) =>
        !r ||
        typeof r.uri !== "string" ||
        !Array.isArray(r.sites) ||
        !/^([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/i.test(
          r.id,
        ),
    ) ||
    new Set(rows.map((r) => r.id)).size !== rows.length
  )
    throw bad;
  return { rows, items, revision: v.revision, limit: v.limit };
}
// An account that began with a 12-word kit keeps its messages, and the phone that sends them, on
// that key. The key is kept inside the password vault, so the 24-word kit alone opens everything.
const linkMark = () => "pvault:messages-key/" + subject;
const linkEntry = (file) =>
  JSON.parse(file.summary()).entries.find((e) => !e.trash && e.url === linkMark());
async function saveLink(sms) {
  const next = db.fork();
  try {
    const found = linkEntry(next);
    next.apply(JSON.stringify({
      op: "save", id: found?.id, folder: JSON.parse(next.summary()).groups[0].id,
      title: "pVault messages key", user: "", password: sms, url: linkMark(),
      notes: "Opens your messages. Keep this entry.", tags: "", expiry: "",
    }), empty);
    await upload(next.export(inner, localKey));
    db.free();
    db = next;
  } finally {
    if (next !== db) next.free();
  }
}
// `link` is an older key known to open this account's messages. `foreign` says the kit's own key
// doesn't open them, so without a link this is another account's kit or half of an older pair.
async function unlock({ sms, link, foreign, ...kit }) {
  await keys(kit);
  const { file, rev } = await passwords();
  const found = linkEntry(file), saved = found && file.secret(found.id, "Password");
  if (!saved && !link && foreign) {
    file.free();
    throw rev ? "older-kit" : "This kit doesn't open this account.";
  }
  const key = link || saved || sms;
  await messageKeys(key);
  portable = await codes();
  db = file;
  revision = rev;
  if (link && link !== saved && link !== sms) await saveLink(link);
  return { sms: key, state: await snapshot() };
}
async function refresh() {
  const synced = await codes();
  const { file, rev } = await passwords();
  if (rev < revision || synced.revision < (portable?.revision || 0)) {
    file.free();
    throw "Older vault revision rejected.";
  }
  db?.free();
  db = file;
  revision = rev;
  portable = synced;
  return snapshot();
}
async function snapshot() {
  summary = JSON.parse(db.summary());
  summary.entries = summary.entries.filter((e) => !e.url.startsWith("pvault:messages-key/"));
  accounts = [];
  let skipped = 0;
  const legacy = new Set();
  async function add(id, uri, kind) {
    try {
      const parsed = await parse(uri, false, kind === "KDBX");
      accounts.push({ ...parsed, id, kind });
    } catch {
      skipped++;
    }
  }
  for (const r of portable?.rows || []) await add(r.id, r.uri, "pAutofill");
  for (const entry of summary.entries.filter(e => !e.trash)) {
    try {
      const uri = keepassLink(db, entry);
      if (uri) {
        if (!entry.otp) legacy.add(entry.id);
        await add(entry.id, uri, "KDBX");
      }
    } catch {
      skipped++;
    }
  }
  return {
    ...summary,
    entries: summary.entries.map(e => e.otp || !legacy.has(e.id) ? e : {...e, otp: true}),
    managed: !!portable,
    source,
    revision,
    skipped,
    limit: portable?.limit,
    accounts: accounts.map(({ id, name, period, kind }) => ({
      id,
      name,
      period,
      kind,
    })),
  };
}
async function changeCode({ uri, id, remove }) {
  if (!portable) throw "Unlock with your Papamo recovery phrase.";
  const rows = portable.rows.slice(),
    items = portable.items.slice();
  const n = rows.findIndex((r) => r.id === id);
  if (id && n < 0) throw "Authenticator unavailable.";
  if (remove) {
    if (n < 0) throw "Authenticator unavailable.";
    rows.splice(n, 1);
    items.splice(n, 1);
  } else {
    try {
      await parse(uri);
    } catch {
      throw "Enter a valid time-based setup link.";
    }
    if (rows.length > 5000 || rows.some((r) => r.id !== id && r.uri === uri))
      throw "This authenticator is already synced.";
    const row =
      n < 0 ? { id: crypto.randomUUID(), uri, sites: [] } : { ...rows[n], uri };
    const at = n < 0 ? rows.length : n;
    rows[at] = row;
    items[at] = await seal(row);
    if (rows.length > portable.limit)
      throw "Your authenticator plan limit has been reached.";
  }
  return saveCodes(rows, items);
}
function existingLinks() {
  const seen = new Set(portable?.rows.map(row => row.uri));
  for (const entry of summary.entries.filter(e => !e.trash)) {
    try {
      const link = keepassLink(db, entry);
      if (link) seen.add(link);
    } catch { /* An unrelated malformed entry cannot be a valid duplicate. */ }
  }
  return seen;
}
async function importCodes(text) {
  if (!portable) throw "Unlock with your Papamo recovery phrase.";
  if (typeof text !== "string" || utf(text).length > 1048576)
    throw "Choose a text file up to 1 MiB.";
  const links = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (!links.length) throw "Choose a text file or paste a setup link.";
  if (links.length + portable.rows.length > portable.limit)
    throw "This import exceeds your authenticator plan limit.";
  const seen = existingLinks();
  const rows = portable.rows.slice(), items = portable.items.slice();
  for (const uri of links) {
    if (seen.has(uri)) throw "Remove duplicate or already imported setup links.";
    seen.add(uri);
    try {
      if (utf(uri).length > 8192) throw Error();
      await parse(uri);
    } catch {
      throw "Use valid time-based setup links, one per line.";
    }
    const row = { id: crypto.randomUUID(), uri, sites: [] };
    rows.push(row);
    items.push(await seal(row));
  }
  // Commit the batch once, after all links pass validation.
  return saveCodes(rows, items);
}
async function saveCodes(rows, items) {
  await request(
    "save-codes",
    JSON.stringify({ revision: portable.revision, items }),
  );
  portable = { ...portable, rows, items, revision: portable.revision + 1 };
  return snapshot();
}
async function addProtectedCode(next, otp) {
  if (existingLinks().has(otp)) throw "This authenticator is already in your vault.";
  let parsed;
  try { parsed = await parse(otp, false, true); }
  catch { throw "Use a valid time-based authenticator setup link."; }
  next.apply(JSON.stringify({
    op: "save", title: parsed.name, folder: summary.groups[0].id,
    user: "", password: "", url: "", notes: "", tags: "", expiry: "", otp,
  }), empty);
}
async function change({ command, bytes, password, keyfile, image }) {
  const next = db.fork();
  try {
    // Clear old plugin fields only when replacing or removing that account.
    // Otherwise a legacy seed would take precedence over the updated OTP.
    if (command.id && (command.otp || command.op === "link" ||
        (command.op === "field" && command.key === "otp"))) {
      const entry = summary.entries.find(e => e.id === command.id);
      for (const key of entry?.fields || []) {
        if (["TOTP Seed", "TOTP Settings", "TimeOtp-Secret-Base32", "TimeOtp-Algorithm", "TimeOtp-Length", "TimeOtp-Period"].includes(key))
          next.apply(JSON.stringify({op: "field", id: command.id, key, value: null}), empty);
      }
    }
    if (command.otp) {
      try {
        await parse(command.otp);
      } catch {
        throw "Enter a valid TOTP setup link.";
      }
    }
    let selected;
    if (command.op === "import-qr") {
      const uri = await readQR(image);
      if (portable) {
        let compatible = false;
        try { await parse(uri); compatible = true; } catch { /* KeePass-specific settings */ }
        if (compatible) return {state: await importCodes(uri)};
      }
      await addProtectedCode(next, uri);
    } else if (command.op === "merge") {
      const other = Vault.open(bytes, password, keyfile || empty);
      try {
        next.merge(other);
      } finally {
        other.free();
      }
    } else if (command.op === "link") {
      const row = portable?.rows.find((r) => r.id === command.account);
      if (!row) throw "Authenticator unavailable.";
      selected = next.apply(
        JSON.stringify({
          op: "field",
          id: command.id,
          key: "otp",
          value: row.uri,
        }),
        empty,
      );
    } else if (!(command.op === "field" && command.key === "otp" && command.value === null &&
      summary.entries.some(e => e.id === command.id && !e.otp))) {
      selected = next.apply(JSON.stringify(command), bytes || empty);
    }
    const encrypted = next.export(inner, localKey);
    if (portable) await upload(encrypted);
    db.free();
    db = next;
    return {
      state: await snapshot(),
      selected,
      download: portable ? null : encrypted,
    };
  } finally {
    if (next !== db) next.free();
  }
}
async function history(payload, record) {
  if (!healthKey) throw "Unlock your personal vault.";
  let info = { daily: false, scans: [] };
  if (payload) {
    try {
      if (payload.length > 65536) throw Error();
      const buf = decode(payload);
      const plain = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: buf.subarray(0, 12) },
        healthKey,
        buf.subarray(12),
      );
      info = JSON.parse(new TextDecoder().decode(plain));
    } catch {
      throw "Cannot read this browser’s encrypted check history.";
    }
  }
  if (!record) return info;
  if (typeof record.daily === "boolean") info.daily = record.daily;
  else info.scans = [record, ...info.scans].slice(0, 30);
  const iv = random();
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    healthKey,
    utf(JSON.stringify(info)),
  );
  return encode(new Uint8Array([...iv, ...new Uint8Array(encrypted)]));
}
async function health(online) {
  const found = new Map(),
    report = { weak: [], reused: [], exposed: [] };
  for (const e of summary.entries.filter((e) => !e.trash)) {
    const password = db.secret(e.id, "Password");
    if (!password) continue;
    const hash = (await digest("SHA-1", password)).toUpperCase();
    if (!found.has(hash)) found.set(hash, []);
    found.get(hash).push(e.id);
    if (weak(password)) report.weak.push(e.id);
  }
  for (const [hash, ids] of found) {
    if (ids.length > 1) report.reused.push(...ids);
    if (!online) continue;
    const r = await fetch(
      "https://api.pwnedpasswords.com/range/" + hash.slice(0, 5),
      {
        headers: { "Add-Padding": "true" },
        credentials: "omit",
        redirect: "error",
        referrerPolicy: "no-referrer",
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!r.ok) throw "Breach check unavailable.";
    if (
      new TextDecoder()
        .decode(await readLimited(r, 2 * 1024 * 1024))
        .split(/\r?\n/)
        .some(
          (line) =>
            line.slice(0, 35) === hash.slice(5) && Number(line.slice(36)) > 0,
        )
    )
      report.exposed.push(...ids);
  }
  return report;
}
async function run(m) {
  await ready;
  if (m.op === "unlock" || m.op === "local") Vault.check_environment();
  switch (m.op) {
    case "unlock":
      source = "Papamo";
      return unlock(m);
    case "local":
      source = m.name || "Personal.kdbx";
      inner = m.password;
      localKey = m.keyfile || empty;
      db = m.bytes ? Vault.open(m.bytes, inner, localKey) : Vault.create();
      return {
        state: await snapshot(),
        download: m.bytes ? null : db.export(inner, localKey),
      };
    case "sync":
      if (!portable) throw "Local database.";
      return refresh();
    case "codes":
      return Promise.all(
        accounts.map(async (a) => ({
          ...(await generate(a)),
          id: a.id,
          kind: a.kind,
        })),
      );
    case "import-codes":
      return importCodes(m.text);
    case "auth":
      return changeCode(m);
    case "change":
      return change(m);
    case "secret":
      return db.secret(m.id, m.key);
    case "attachment":
      return db.attachment(m.id, m.index);
    case "health":
      return health(m.online);
    case "history":
      return history(m.payload, m.record);
    case "search":
      return JSON.parse(db.search(m.query));
    case "export":
      return db.export(m.password, m.keyfile || empty);
    case "rotate": {
      if (portable || m.current !== inner)
        throw "Current master password does not match.";
      const bytes = db.export(m.password, localKey);
      inner = m.password;
      return bytes;
    }
    default:
      throw "Unknown operation.";
  }
}
let queue = Promise.resolve();
self.onmessage = ({ data }) => {
  // Countdown requests read only imported HMAC keys and must stay responsive
  // while an optional online check waits on the network.
  const respond = async () => {
    try {
      self.postMessage({ id: data.ticket, result: await run(data) });
    } catch (e) {
      self.postMessage({
        id: data.ticket,
        error:
          typeof e === "string"
            ? e
            : "Unable to open or save the vault. Check the recovery kit and connection.",
      });
    }
  };
  if (data.op === "codes") void respond();
  else queue = queue.then(respond);
};
