// The unlock screen, 12-word upgrade and lost-key reset, end to end in Chrome. Run from the site
// root with Playwright installed. All data is synthetic and every request stays in this file.
// Pass a folder to save screenshots.
import { createRequire } from "node:module";
import { webcrypto as crypto, createHmac, randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
const shots = process.argv[2];
const origin = "http://localhost:4501", hex = (b) => Buffer.from(b).toString("hex");
const shell = fs.readFileSync("app/sms/inbox/shell.ts", "utf8").split("`")[1];
const resetPage = fs.readFileSync("app/vault/reset/route.ts", "utf8").split("`")[1];
const csp = fs.readFileSync("app/sms/inbox/route.ts", "utf8").match(/"(default-src [^"]+)"/)[1];
const resetCsp = fs.readFileSync("app/vault/reset/route.ts", "utf8").match(/"(default-src [^"]+)"/)[1];
const old12 = "11".repeat(16), old24 = "22".repeat(32);
// The messages key a 24-word kit gives.
const messages24 = createHmac("sha256", Buffer.from(old24, "hex")).update("pSMS archive encryption v2").digest("hex");

async function message(raw) {
  const key = await crypto.subtle.importKey("raw", raw.length === 64 ? Buffer.from(raw, "hex") : Buffer.from(raw), "AES-GCM", false, ["encrypt"]);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const body = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, Buffer.from(JSON.stringify({ sender: "Demo Bank", body: "Hello there", time: 1700000000 })));
  return { id: randomUUID(), sender: "papamo:encrypted:v1", body: Buffer.concat([iv, Buffer.from(body)]).toString("base64"), received_at: 1700000000, read: true };
}
const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--no-sandbox"] });
// One account, on a browser that has never seen it.
async function visit(account, url = "/") {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, colorScheme: "dark", reducedMotion: "reduce", acceptDownloads: true });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => { account.errors.push(e.stack || e.message); });
  await page.route("**/*", (route) => route.abort());
  await page.route(origin + "/**", async (route) => {
    const req = route.request(), u = new URL(req.url()), vault = req.headers()["x-vault-action"];
    if (u.pathname === "/login/api/vault-reset") return route.fulfill({ json: { email: "ac•••@example.com" } });
    if (u.pathname === "/login/api/vault-reset-confirm") {
      account.confirmed.push(req.postDataJSON().token);
      return account.spent ? route.fulfill({ status: 410, json: { error: "This link has expired or was already used." } }) : route.fulfill({ json: { subject: account.id } });
    }
    if (u.pathname === "/login/api/password-check") return req.postDataJSON().password === account.password
      ? route.fulfill({ json: { ok: true } }) : route.fulfill({ status: 403, json: { error: "Wrong password." } });
    if (u.pathname.startsWith("/login/api/")) return route.fulfill({ json: { subject: account.id, username: "Demo", messages: account.messages, next_offset: null, used: account.messages.length, limit: 500, phones: [], cards: [], chats: [] } });
    if (vault === "read") return route.fulfill({
      status: account.file.length ? 200 : 204, body: account.file,
      headers: { "x-pvault-subject": account.id, etag: '"' + (account.file.length ? account.file.readBigUInt64BE(8) : 0) + '"' },
    });
    if (vault === "write") { account.file = req.postDataBuffer(); return route.fulfill({ status: 204 }); }
    if (vault === "codes") return route.fulfill({ json: account.codes });
    if (vault === "save-codes") { account.codes = { ...req.postDataJSON(), limit: 5, revision: account.codes.revision + 1 }; return route.fulfill({ status: 204 }); }
    if (vault) return route.fulfill({ status: 404 });
    if (["/", "/sms/inbox", "/vault", "/vault/passwords", "/vault/authenticator", "/vault/sms"].includes(u.pathname)) return route.fulfill({ contentType: "text/html", headers: { "Content-Security-Policy": csp }, body: shell });
    if (u.pathname === "/vault/reset") return route.fulfill({ contentType: "text/html", headers: { "Content-Security-Policy": resetCsp }, body: resetPage });
    if (u.pathname === "/vault/icon.svg") return route.fulfill({ path: "app/vault/icon.svg" });
    const file = path.join("public", u.pathname);
    return fs.existsSync(file) ? route.fulfill({ path: file }) : route.fulfill({ status: 404 });
  });
  await page.goto(origin + url);
  if (!url.startsWith("/vault/reset")) await page.waitForFunction(() => !document.getElementById("pv-startup"));
  const see = (t) => page.getByText(t, { exact: true }).first().waitFor();
  const press = (name) => page.getByRole("button", { name, exact: true }).first().click();
  const words = (raw) => page.evaluate(async (raw) => (await import("/psms-inbox/recovery-kit.js")).recoveryWords(raw).join(" "), raw);
  return {
    page, see, press, words,
    // A kit that opens the vault is followed by an offer to choose a password.
    async type(raw) { await page.locator(".pv-words").fill(await words(raw)); await press("Unlock"); },
    async skip() { await page.getByRole("dialog", { name: "Unlock with your Papamo password?" }).getByRole("button", { name: /^(Not now|Back)$/ }).click(); },
    async turnOn(password) {
      const box = page.getByRole("dialog", { name: "Unlock with your Papamo password?" });
      await box.getByLabel("Papamo password", { exact: true }).fill(password);
      await box.getByRole("button", { name: "Turn on" }).click();
    },
    async password(value) { await page.locator(".pv-unlock input").fill(value); await press("Unlock"); },
    async upload(raw) {
      const pdf = await page.evaluate(async (raw) => Array.from(await (await import("/psms-inbox/recovery-kit.js")).recoveryPdf(raw, "Demo")), raw);
      await page.locator("#kit-file").setInputFiles({ name: "kit.pdf", mimeType: "application/pdf", buffer: Buffer.from(pdf) });
    },
    shown: () => page.evaluate(() => ["pv-tabs", "pv-lock", "pair", "account", "workspace", "foot"].filter((id) => document.getElementById(id).checkVisibility())),
    async shot(name) { if (shots) await page.screenshot({ path: path.join(shots, name + ".png") }); },
    close: () => context.close(),
  };
}
const person = (messages = [], more = {}) => ({ id: randomUUID(), messages, file: Buffer.alloc(0), codes: { revision: 0, limit: 5 }, errors: [], confirmed: [], password: "correct horse", ...more });
const open = ["pv-tabs", "pv-lock", "pair", "account"];
const tests = {
  async "each tab has its own address"() {
    const me = person([await message(messages24)]);
    const tab = async (v, name, path) => {
      await v.page.waitForFunction((path) => location.pathname === path, path);
      assert.equal(await v.page.locator('#pv-tabs [aria-pressed="true"]').textContent(), name);
      assert.equal(await v.page.title(), name + " · pVault");
      assert.equal(await v.page.evaluate(() => location.search + location.hash), "");
    };
    let v = await visit(me, "/vault/authenticator");
    await tab(v, "Authenticators", "/vault/authenticator");
    await v.type(old24);
    await v.skip();
    await v.page.locator("#pv-tabs").waitFor();
    await tab(v, "Authenticators", "/vault/authenticator");
    await v.press("Messages");
    await tab(v, "Messages", "/vault/sms");
    await v.press("Passwords");
    await tab(v, "Passwords", "/vault/passwords");
    await v.page.goBack();
    await tab(v, "Messages", "/vault/sms");
    await v.page.goBack();
    await tab(v, "Authenticators", "/vault/authenticator");
    await v.page.goForward();
    await tab(v, "Messages", "/vault/sms");
    await v.page.reload();
    await tab(v, "Messages", "/vault/sms");
    await v.close();
    // Older addresses.
    v = await visit(me, "/sms/inbox#passwords");
    await tab(v, "Passwords", "/vault/passwords");
    await v.close();
    v = await visit(me, "/vault?tab=messages");
    await tab(v, "Messages", "/vault/sms");
    await v.close();
    return me;
  },
  async "pAutofill still finds the page at /sms/inbox"() {
    const me = person([await message(messages24)]);
    const v = await visit(me, "/sms/inbox");
    const at = () => v.page.evaluate(() => location.pathname);
    assert.equal(await at(), "/sms/inbox");
    assert.equal((await v.page.evaluate(() => window.connectPapamoAutofill())).state, "needs-key");
    await v.page.evaluate((words) => {
      document.getElementById("autofill-phrase").value = words;
      document.getElementById("autofill-words").requestSubmit();
    }, await v.words(old24));
    await v.page.locator("#pv-tabs").waitFor();
    assert.equal(await at(), "/sms/inbox");
    await v.page.evaluate(() => { document.getElementById("autofill-dialog").close(); document.querySelector('[data-tab="passwords"]').click(); });
    assert.equal(await at(), "/sms/inbox");
    await v.page.evaluate(() => { window.papamoAutofillConnected("Demo"); document.getElementById("autofill-dialog").close(); document.querySelector('[data-tab="authenticators"]').click(); });
    assert.equal(await at(), "/vault/authenticator");
    await v.close();
    return me;
  },
  async "a 12-word account moves to one kit, which then opens everything"() {
    const me = person([await message(old12)]);
    let v = await visit(me);
    await v.see("Unlock pVault");
    assert.deepEqual(await v.shown(), ["account"]);
    await v.shot("1-unlock");
    await v.page.setViewportSize({ width: 390, height: 780 });
    assert(!(await v.page.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
    await v.shot("1-unlock-phone");
    await v.page.setViewportSize({ width: 1280, height: 860 });
    await v.type("33".repeat(16));
    await v.page.getByText("This kit doesn't open this account.", { exact: false }).waitFor();
    assert.deepEqual(await v.shown(), ["account"]);
    await v.shot("1-unlock-wrong");
    await v.upload(old12);
    await v.see("Get one kit for everything");
    assert.deepEqual(await v.shown(), open);
    await v.shot("2-upgrade");
    await v.press("Make new kit");
    const pdf = v.page.waitForEvent("download");
    await v.press("Download PDF");
    const kit = fs.readFileSync(await (await pdf).path());
    await v.shot("2-upgrade-save");
    await v.press("I saved my kit");
    await v.skip();
    await v.press("+ New login");
    await v.page.getByLabel("Title", { exact: true }).fill("Example");
    await v.press("Save");
    await v.page.locator(".pv-table").getByText("Example").waitFor();
    assert.equal(await v.page.getByText("pVault messages key").count(), 0);
    await v.press("Messages");
    await v.page.locator("#conversations").getByText("Demo Bank").waitFor();
    await v.close();

    // Another browser, the new kit alone.
    v = await visit(me);
    await v.page.locator("#kit-file").setInputFiles({ name: "kit.pdf", mimeType: "application/pdf", buffer: kit });
    await v.skip();
    await v.page.locator("#conversations").getByText("Demo Bank").waitFor();
    await v.press("Passwords");
    await v.page.locator(".pv-table").getByText("Example").waitFor();
    await v.press("Authenticators");
    await v.press("+ Add authenticator");
    await v.page.locator(".pv-dialog input").first().fill("otpauth://totp/Example?secret=" + "A".repeat(16));
    await v.press("Save");
    await v.page.locator(".pv-code output").waitFor();
    // The phone and pAutofill keep the key they already have.
    assert.equal(await v.page.evaluate(async () => (await window.connectPapamoAutofill()).key), old12);
    await v.page.evaluate(() => document.getElementById("autofill-dialog").close());
    // A refresh keeps everything open, on the same tab, until it's locked.
    for (let i = 0; i < 2; i++) {
      await v.page.goto(origin + "/vault/passwords");
      await v.page.locator(".pv-table").getByText("Example").waitFor();
    }
    // The kit isn't readable where it's kept, and five quiet minutes end it.
    const slot = await v.page.evaluate(() => sessionStorage.getItem("pv-open"));
    assert(!/raw|entropy/.test(slot));
    await v.page.evaluate(() => addEventListener("pagehide", () => {
      const kept = JSON.parse(sessionStorage.getItem("pv-open"));
      sessionStorage.setItem("pv-open", JSON.stringify({ ...kept, at: kept.at - 300000 }));
    }));
    await v.page.reload();
    await v.see("Unlock passwords");
    assert.equal(await v.page.evaluate(() => sessionStorage.getItem("pv-open")), null);
    await v.page.locator("#kit-file").setInputFiles({ name: "kit.pdf", mimeType: "application/pdf", buffer: kit });
    await v.skip();
    await v.page.locator(".pv-table").getByText("Example").waitFor();
    await v.press("Lock");
    await v.see("Unlock pVault");
    assert.deepEqual(await v.shown(), ["account"]);
    await v.page.reload();
    await v.see("Unlock pVault");
    await v.close();

    // The old kit still opens messages, and doesn't offer a second new kit.
    v = await visit(me);
    await v.type(old12);
    await v.see("Unlock passwords");
    await v.press("Messages");
    await v.page.locator("#conversations").getByText("Demo Bank").waitFor();
    await v.page.reload();
    await v.page.locator("#conversations").getByText("Demo Bank").waitFor();
    assert.deepEqual(await v.shown(), [...open, "workspace", "foot"]);
    await v.close();
    return me;
  },
  async "separate 24 and 12-word kits are joined once"() {
    // Passwords made with a 24-word kit before any messages existed.
    const me = person();
    let v = await visit(me);
    await v.see("Unlock your vault");
    await v.shot("3-new-account");
    await v.type(old24);
    await v.skip();
    await v.see("Import a KeePass database?");
    await v.page.getByRole("button", { name: "Not now", exact: true }).click();
    await v.page.evaluate((id) => localStorage.setItem("pv-setup-v1:" + id, "done"), me.id);
    await v.page.reload();
    await v.press("Passwords");
    await v.press("+ New login");
    await v.page.getByLabel("Title", { exact: true }).fill("Before");
    await v.press("Save");
    await v.page.locator(".pv-table").getByText("Before").waitFor();
    await v.close();
    me.messages = [await message(old12)];
    v = await visit(me);
    await v.upload(old24);
    await v.see("Add your older kit");
    assert.deepEqual(await v.shown(), ["account"]);
    await v.shot("4-older-kit");
    await v.type(old12);
    await v.skip();
    await v.page.locator("#conversations").getByText("Demo Bank").waitFor();
    await v.press("Passwords");
    await v.page.locator(".pv-table").getByText("Before").waitFor();
    await v.close();
    v = await visit(me);
    await v.upload(old24);
    await v.skip();
    await v.page.locator("#conversations").getByText("Demo Bank").waitFor();
    await v.close();
    // An account with a vault but no messages is locked too, not new.
    me.messages = [];
    v = await visit(me);
    await v.see("Unlock pVault");
    assert.deepEqual(await v.shown(), ["account"]);
    await v.close();
    return me;
  },
  async "another account's 24-word kit is refused"() {
    const me = person([await message(old12)]);
    const v = await visit(me);
    await v.type(old24);
    await v.page.getByText("This kit doesn't open this account.", { exact: false }).waitFor();
    assert.deepEqual(await v.shown(), ["account"]);
    await v.close();
    return me;
  },
  async "not remembering messages leaves nothing behind"() {
    const me = person([await message(old12)]);
    const v = await visit(me);
    await v.page.getByLabel("Remember messages on this browser").uncheck();
    await v.type(old12);
    await v.see("Get one kit for everything");
    await v.press("Not now");
    await v.page.locator("#conversations").getByText("Demo Bank").waitFor();
    await v.page.reload();
    await v.see("Unlock pVault");
    await v.close();
    return me;
  },
  async "a new account can still set up an iPhone"() {
    const me = person();
    const v = await visit(me);
    await v.see("Unlock your vault");
    await v.press("Skip for now");
    await v.see("Set up my iPhone");
    assert.deepEqual(await v.shown(), ["pv-tabs", "account", "workspace", "foot"]);
    await v.press("I already have a recovery kit");
    await v.see("Unlock pVault");
    await v.close();
    return me;
  },
  async "the Papamo password opens it after the kit was used once"() {
    const me = person([await message(messages24)]);
    let v = await visit(me, "/vault/passwords");
    await v.upload(old24);
    await v.page.getByRole("dialog", { name: "Unlock with your Papamo password?" }).waitFor();
    await v.shot("7-choose");
    await v.turnOn("wrong horse");
    await v.see("Wrong password.");
    await v.turnOn("correct horse");
    await v.press("+ New login");
    await v.page.getByLabel("Title", { exact: true }).fill("Example");
    await v.press("Save");
    const open = () => v.page.locator(".pv-table").getByText("Example").waitFor();
    await open();
    // Neither the words, the key nor the password is readable in this browser's storage.
    await v.press("Lock");
    await v.see("Unlock pVault");
    assert.equal(await v.page.getByText("Upload recovery PDF").count(), 0);
    assert.deepEqual(await v.shown(), ["account"]);
    const kept = await v.page.evaluate(() => new Promise((done) => {
      const req = indexedDB.open("psms-device-archive", 1);
      req.onsuccess = () => {
        const all = req.result.transaction("archives").objectStore("archives").getAll();
        all.onsuccess = () => done(all.result.map((r) => r.sealed ? new TextDecoder("latin1").decode(r.sealed) : Object.keys(r).join()).join() + JSON.stringify([{ ...localStorage }, { ...sessionStorage }]));
      };
    }));
    assert(!kept.includes(messages24) && !kept.includes(old24) && !kept.includes("correct horse"));
    await v.shot("7-password");
    await v.page.setViewportSize({ width: 390, height: 780 });
    assert(!(await v.page.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
    await v.shot("7-password-phone");
    await v.page.setViewportSize({ width: 1280, height: 860 });
    await v.password("wrong horse");
    await v.see("Wrong password.");
    await v.shot("7-password-wrong");
    await v.password("correct horse");
    await open();
    // It works after a refresh while locked, and opens messages too.
    await v.press("Lock");
    await v.page.reload();
    await v.password("correct horse");
    await open();
    await v.press("Messages");
    await v.page.locator("#conversations").getByText("Demo Bank").waitFor();
    // pAutofill can use it as well.
    await v.press("Lock");
    await v.see("Unlock pVault");
    assert.equal((await v.page.evaluate(() => window.connectPapamoAutofill())).state, "needs-key");
    await v.shot("7-autofill");
    await v.page.locator("#autofill-phrase").fill("correct horse");
    await v.page.locator("#autofill-words button").click();
    await v.page.locator("#autofill-status").getByText("Connecting pAutofill…").waitFor();
    assert.equal(await v.page.evaluate(async () => (await window.connectPapamoAutofill()).key), messages24);
    await v.page.evaluate(() => { window.papamoAutofillConnected("Demo"); document.getElementById("autofill-dialog").close(); });
    // The Papamo password changed: the kit opens it once more, then the new password does.
    me.password = "another horse";
    await v.press("Lock");
    await v.press("Forgot password? Use recovery kit");
    await v.press("Use password");
    await v.press("Forgot password? Use recovery kit");
    await v.press("Use password");
    await v.password("another horse");
    await v.see("Your Papamo password changed. Use your recovery kit once.");
    await v.press("Forgot password? Use recovery kit");
    await v.upload(old24);
    await v.turnOn("another horse");
    await v.press("Lock");
    await v.password("correct horse");
    await v.see("Wrong password.");
    await v.password("another horse");
    await v.press("Passwords");
    await open();
    // The vault was deleted elsewhere: the old kit must not start a new one.
    await v.press("Lock");
    me.messages = []; me.file = Buffer.alloc(0); me.codes = { revision: 0, limit: 5 };
    await v.page.evaluate((id) => localStorage.setItem("pv-setup-v1:" + id, "done"), me.id);
    await v.page.reload();
    await v.password("another horse");
    await v.see("Your recovery kit changed. Use the new one.");
    assert.equal(me.file.length, 0);
    await v.close();
    return me;
  },
  async "locking wins over a key that is still being saved"() {
    const me = person([await message(messages24)]);
    for (const wait of [0, 150, 350, 600]) {
      const v = await visit(me, "/vault/passwords");
      // Slow sealing, so Lock lands while the kit and the messages key are being saved.
      await v.page.evaluate(() => {
        const encrypt = crypto.subtle.encrypt.bind(crypto.subtle);
        crypto.subtle.encrypt = async (...args) => { await new Promise((r) => setTimeout(r, 400)); return encrypt(...args); };
      });
      await v.page.locator(".pv-words").fill(await v.words(old24));
      await v.page.evaluate((wait) => {
        const seen = new MutationObserver(() => {
          if (!document.querySelector(".pv-table, #pv-body input[type=search]")) return;
          seen.disconnect();
          setTimeout(() => { document.getElementById("pv-lock").click(); window.lockPressed = true; }, wait);
        });
        seen.observe(document.body, { childList: true, subtree: true });
      }, wait);
      await v.press("Unlock");
      await v.page.waitForFunction(() => window.lockPressed);
      await v.see("Unlock pVault");
      await v.page.waitForTimeout(1500);
      assert.equal(await v.page.locator(".pv-dialog").count(), 0);
      assert.equal(await v.page.evaluate(() => sessionStorage.getItem("pv-open")), null);
      await v.page.reload();
      await v.see("Unlock pVault");
      assert.deepEqual(await v.shown(), ["account"]);
      await v.close();
    }
    return me;
  },
  async "a KeePass file opens without a kit"() {
    const me = person([await message(old12)]);
    const v = await visit(me);
    await v.press("Use a KeePass file");
    await v.press("New KDBX");
    for (const field of await v.page.locator(".pv-dialog input[type=password]").all()) await field.fill("correct horse");
    const file = v.page.waitForEvent("download");
    await v.press("Create");
    await file;
    await v.press("Passwords");
    await v.press("+ New login");
    await v.press("Cancel");
    await v.press("Messages");
    await v.see("Unlock messages");
    await v.close();
    return me;
  },
  async "a lost key is reset from the emailed link"() {
    const me = person([await message(old12)]);
    let v = await visit(me);
    await v.press("Forgot recovery key?");
    await v.see("Delete everything?");
    await v.shot("5-reset");
    await v.press("Keep my vault");
    await v.see("Unlock pVault");
    await v.press("Forgot recovery key?");
    await v.press("Email delete link");
    await v.see("Check your email");
    await v.see("ac•••@example.com");
    await v.shot("5-reset-sent");
    await v.close();
    const token = hex(crypto.getRandomValues(new Uint8Array(32)));
    v = await visit(me, "/vault/reset#" + token);
    const destroy = v.page.locator("#destroy");
    assert(await destroy.isDisabled());
    assert(!v.page.url().includes(token));
    await v.shot("6-confirm");
    await v.page.setViewportSize({ width: 390, height: 780 });
    assert(!(await v.page.evaluate(() => document.documentElement.scrollWidth > innerWidth)));
    await v.shot("6-confirm-phone");
    await v.page.locator("#word").fill("delet");
    assert(await destroy.isDisabled());
    await v.page.locator("#word").fill("delete");
    me.spent = true;
    await destroy.click();
    await v.see("This link has expired or was already used.");
    me.spent = false;
    await destroy.click();
    await v.see("Your vault is gone");
    assert.deepEqual(me.confirmed, [token, token]);
    await v.shot("6-gone");
    await v.close();
    v = await visit(me, "/vault/reset");
    await v.see("This link is incomplete. Open it from the email again.");
    await v.close();
    return me;
  },
};
const results = await Promise.all(Object.entries(tests).map(async ([name, run]) => {
  try {
    const me = await run();
    assert.deepEqual(me.errors, []);
    return "ok   " + name;
  } catch (e) {
    process.exitCode = 1;
    return "FAIL " + name + "\n" + e.stack.split("\n").slice(0, 14).join("\n");
  }
}));
console.log(results.join("\n"));
await browser.close();
