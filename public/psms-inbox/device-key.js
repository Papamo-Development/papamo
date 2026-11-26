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
