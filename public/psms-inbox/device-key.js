let database;
function openVault() {
  if (!database) database = new Promise((resolve, reject) => {
    const req = indexedDB.open("psms-device-archive", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("archives");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  }).catch(error => { database = undefined; throw error; });
  return database;
}
async function record(subject, change) {
  const db = await openVault();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("archives", change === undefined ? "readonly" : "readwrite");
    const store = tx.objectStore("archives");
    const request = change === undefined ? store.get(subject) : change === null ? store.delete(subject) : store.put(change, subject);
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
  });
}
export async function remember(subject, raw) {
  const wrapping = await crypto.subtle.generateKey({name:"AES-GCM",length:256}, false, ["encrypt","decrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = await crypto.subtle.encrypt({name:"AES-GCM",iv}, wrapping, new TextEncoder().encode(raw));
  await record(subject,{wrapping,iv,encrypted});
}
export async function recall(subject) {
  const saved = await record(subject);
  if (!saved) return null;
  const bytes = await crypto.subtle.decrypt({name:"AES-GCM",iv:saved.iv},saved.wrapping,saved.encrypted);
  return new TextDecoder().decode(bytes);
}
export const forget = subject => record(subject,null);

// The open vault, kept so a refresh doesn't ask for the kit again. This tab's session storage
// holds the sealed kit and the browser's database holds the key to it, which can't be exported.
// Closing the tab, locking or five quiet minutes ends it.
const kitSlot = "pv-open", kitLife = 300000;
// `still` says whether the vault is open by the time the kit is sealed: locking meanwhile wins.
export async function keepKit(subject, kit, still) {
  const id = "open:" + subject;
  let wrapping = await record(id);
  if (!wrapping) {
    wrapping = await crypto.subtle.generateKey({name:"AES-GCM",length:256}, false, ["encrypt","decrypt"]);
    await record(id, wrapping);
  }
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({name:"AES-GCM",iv}, wrapping, new TextEncoder().encode(JSON.stringify(kit))));
  if (still()) sessionStorage.setItem(kitSlot, JSON.stringify({subject, iv:[...iv], sealed:[...sealed], at:Date.now()}));
}
export function touchKit() {
  try {
    const kept = JSON.parse(sessionStorage.getItem(kitSlot));
    if (!kept || Date.now() - kept.at < 5000) return;
    sessionStorage.setItem(kitSlot, JSON.stringify({...kept, at:Date.now()}));
  } catch { /* Storage can be blocked. */ }
}
export async function keptKit(subject) {
  const kept = JSON.parse(sessionStorage.getItem(kitSlot));
  if (!kept) return null;
  const wrapping = kept.subject === subject && Date.now() - kept.at < kitLife ? await record("open:" + subject) : null;
  if (!wrapping) { dropKit(); return null; }
  const bytes = await crypto.subtle.decrypt({name:"AES-GCM",iv:new Uint8Array(kept.iv)}, wrapping, new Uint8Array(kept.sealed));
  return JSON.parse(new TextDecoder().decode(bytes));
}
// With an account, other tabs can't reopen on a refresh either.
export function dropKit(subject) {
  try { sessionStorage.removeItem(kitSlot); } catch { /* Storage can be blocked. */ }
  return subject ? record("open:" + subject, null) : undefined;
}

// The kit sealed with the Papamo password, so locking doesn't need the PDF again.
// Only this browser has it: a new one still starts with the kit.
const passwordSlot = (subject) => "password:" + subject;
async function passwordKey(password, salt, iterations) {
  const typed = await crypto.subtle.importKey("raw", new TextEncoder().encode(password.normalize("NFC")), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",hash:"SHA-256",salt,iterations}, typed, {name:"AES-GCM",length:256}, false, ["encrypt","decrypt"]);
}
export const passwordKit = (subject) => record(passwordSlot(subject));
export const forgetPassword = (subject) => record(passwordSlot(subject), null);
export async function savePassword(subject, password, kit, used) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), iterations = 600000;
  const sealed = await crypto.subtle.encrypt({name:"AES-GCM",iv}, await passwordKey(password, salt, iterations), new TextEncoder().encode(JSON.stringify(kit)));
  const saved = {salt, iv, iterations, sealed, used};
  await record(passwordSlot(subject), saved);
  return saved;
}
// Null when it was sealed with another password.
export async function openPassword(saved, password) {
  const key = await passwordKey(password, saved.salt, saved.iterations);
  const bytes = await crypto.subtle.decrypt({name:"AES-GCM",iv:saved.iv}, key, saved.sealed).catch(() => null);
  return bytes && JSON.parse(new TextDecoder().decode(bytes));
}
