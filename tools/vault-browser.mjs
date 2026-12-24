// Run from the site root with Playwright and Chrome installed. All data is synthetic.
// No requests are allowed off the in-memory test origin.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright");
(async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true, args: ["--no-sandbox"] });
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(15000);
    let pageError = false,
      conflict = false,
      wrongRevision = false,
      breachQueries = 0;
    page.on("pageerror", () => {
      pageError = true;
    });
    await page.route("**/*", (route) => route.abort());
    let snapshot = Buffer.alloc(0),
      codes = { revision: 0, limit: 5 },
      owner = "12345678-1234-4321-9876-123456789abc";
    await page.route("https://api.pwnedpasswords.com/**", (route) => {
      const req = route.request();
      if (
        !/^\/range\/[A-F0-9]{5}$/.test(new URL(req.url()).pathname) ||
        req.headers()["add-padding"] !== "true" ||
        req.headers().cookie
      )
        pageError = true;
      breachQueries++;
      return route.fulfill({
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-headers": "Add-Padding",
        },
        body: "",
      });
    });
    await page.route("http://localhost:4501/**", async (route) => {
      const req = route.request(),
        u = new URL(req.url()),
        action = req.headers()["x-vault-action"];
      if (u.pathname.startsWith("/login/api/"))
        return route.fulfill({
          json: {
            subject: owner,
            username: "Demo",
            messages: [],
            next_offset: null,
            used: 0,
            limit: 500,
          },
        });
      if (action === "icon") return route.fulfill({ status: 404 });
      if (action === "read")
        return route.fulfill({
          status: snapshot.length ? 200 : 204,
          headers: {
            "x-pvault-subject": owner,
            etag: snapshot.length
              ? 'W/"' + (snapshot.readBigUInt64BE(8) + BigInt(wrongRevision)) + '"'
              : '"0"',
          },
          body: snapshot,
        });
      if (action === "codes") return route.fulfill({ json: codes });
      if (action === "write") {
        if (conflict) return route.fulfill({ status: 409 });
        const next = req.postDataBuffer();
        if (
          next.subarray(0, 8).toString() !== "PVBACK01" ||
          next.readBigUInt64BE(8) !==
            (snapshot.length ? snapshot.readBigUInt64BE(8) : 0n) + 1n
        )
          throw Error("Invalid revision");
        snapshot = next;
        return route.fulfill({ status: 204 });
      }
      if (action === "save-codes") {
        codes = { ...req.postDataJSON(), limit: 5, revision: 1 };
        return route.fulfill({ status: 204 });
      }
      if (u.pathname === "/sms/icon.svg")
        return route.fulfill({ path: "app/sms/icon.svg" });
      if (u.pathname === "/")
        return route.fulfill({
          headers: {
            "Content-Security-Policy": fs
              .readFileSync("app/sms/inbox/route.ts", "utf8")
              .match(/"(default-src [^"]+)"/)[1],
          },
          contentType: "text/html",
          body: fs.readFileSync("app/sms/inbox/shell.ts", "utf8").split("`")[1],
        });
      if (!fs.existsSync(path.join(process.cwd(), "public", u.pathname)))
        return route.fulfill({ status: 404 });
      return route.fulfill({
        path: path.join(process.cwd(), "public", u.pathname),
      });
    });
    // Setup has its own steps; this covers the vault behind them.
    await page.addInitScript((id) => localStorage.setItem("pv-setup-v1:" + id, "done"), owner);
    await page.goto("http://localhost:4501/");
    const click = async (s) => page.locator(s).first().click(),
      btn = async (name) =>
        page.getByRole("button", { name, exact: true }).first().click();
    try {
      await btn("Passwords");
      await page.waitForSelector(".pv-unlock button:enabled");
      const unlock = async () => {
        await page.evaluate(async () => {
          document.querySelector(".pv-words").value = (
            await import("/psms-inbox/recovery-kit.js")
          )
            .recoveryWords("00".repeat(32))
            .join(" ");
        });
        await click(".pv-unlock button");
      };
      const pdf = await page.evaluate(async () => {
        const kit = await import("/psms-inbox/recovery-kit.js");
        const pdf = await kit.recoveryPdf("00".repeat(32), "Demo");
        let checked = false;
        await kit.keyFromKit(pdf, (words) => {
          checked = kit.vaultEntropy(words).length === 32;
        });
        return checked;
      });
      if (!pdf) throw Error("PDF recovery failed");
      await unlock();
      await btn("Not now");
      await btn("+ New login");
      await page.getByLabel("Title", { exact: true }).fill("Example");
      await page.getByLabel("Username", { exact: true }).fill("Demo");
      await btn("Generate password");
      const h = () =>
        page.locator(".pv-generator").evaluate((e) => e.offsetHeight);
      const before = await h();
      await btn("Passphrase");
      if ((await h()) !== before) throw Error("height");
      await click(".pv-generator .primary");
      await btn("Save");
      await btn("Edit");
      await page
        .locator(".pv-dialog")
        .getByLabel("Notes", { exact: true })
        .fill("Sample");
      await btn("Save");
      await page.waitForSelector(".pv-detail details");
      const find = page.locator(".pv-tools input");
      await find.fill("title:missing");
      await page.waitForSelector(".pv-empty");
      await find.fill("title:Example notes:Sample -user:Absent");
      await page.waitForSelector(".pv-detail");
      await find.fill("");
      await page.waitForFunction(
        () => document.querySelector(".pv-tools input")?.value === "",
      );
      conflict = true;
      await btn("Edit");
      await page.locator(".pv-dialog textarea").fill("New value");
      await btn("Save");
      await page.waitForFunction(() =>
        document
          .querySelector(".pv-dialog [role=alert]")
          ?.textContent.includes("Sync"),
      );
      await btn("Cancel");
      conflict = false;
      if (
        !(await page
          .locator(".pv-detail")
          .getByText("Sample", { exact: true })
          .count())
      )
        throw Error("Failed save changed original");

      page.once("dialog", (dialog) => dialog.accept());
      await page
        .locator(".pv-tools select")
        .selectOption({ label: "Check exposed passwords" });
      await page.waitForFunction(() =>
        document
          .getElementById("pv-message")
          .textContent.includes("Check complete"),
      );
      if (!breachQueries) throw Error("Missing breach request");
      await page
        .locator(".pv-tools select")
        .selectOption({ label: "Check history and daily checks" });
      await page.waitForSelector(".pv-dialog small");
      await btn("Close");
      await btn("Authenticators");
      await btn("+ Add authenticator");
      await page
        .locator(".pv-dialog input")
        .fill(
          "otpauth://totp/Example?secret=" +
            "A".repeat(16) +
            "&digits=8&period=45&algorithm=SHA256",
        );
      await btn("Save");
      await page.waitForFunction(
        () =>
          document.querySelector(".pv-code output")?.textContent.length === 8,
      );
      await btn("Copy to login");
      await btn("Copy");
      await page.waitForFunction(
        () => document.querySelectorAll(".pv-code").length === 2,
      );
      await btn("Messages");
      await btn("Lock");
      wrongRevision = true;
      await unlock();
      await page.getByText("Invalid backup revision.", { exact: true }).waitFor();
      wrongRevision = false;
      await unlock();
      await btn("Not now");
      await btn("Passwords");
      await page.waitForSelector(".pv-detail");
      await page.setViewportSize({ width: 390, height: 820 });
      if (
        await page.evaluate(
          () => document.documentElement.scrollWidth > innerWidth,
        )
      )
        throw Error("Mobile overflow");
      await btn("Authenticators");
      await page.waitForFunction(
        () => document.querySelectorAll(".pv-code").length === 2,
      );
      await btn("Lock");
      if (
        pageError ||
        (await page.locator(".pv-code,.pv-detail,.pv-dialog").count())
      )
        throw Error("Page or lock failure");
      await btn("Use a KeePass file");
      await btn("New KDBX");
      const password = await page.evaluate(() => crypto.randomUUID());
      await page
        .locator(".pv-dialog input[type=password]")
        .first()
        .fill(password);
      await page
        .locator(".pv-dialog input[type=password]")
        .last()
        .fill(password);
      const file = page.waitForEvent("download");
      await btn("Create");
      const local = await file;
      await btn("Passwords");
      await page.waitForSelector(".pv-tools");
      await btn("Lock");
      const original = snapshot;
      await page.evaluate(() => {
        window.showOpenFilePicker = undefined;
      });
      await btn("Use a KeePass file");
      await btn("Open KDBX");
      await page
        .locator(".pv-dialog input[type=file]")
        .first()
        .setInputFiles({
          name: "Papamo",
          mimeType: "application/octet-stream",
          buffer: fs.readFileSync(await local.path()),
        });
      await page.locator(".pv-dialog input[type=password]").fill(password);
      await btn("Open");
      await btn("+ New login");
      await page.locator(".pv-dialog input").first().fill("Local");
      const next = page.waitForEvent("download");
      await btn("Save");
      await next;
      if (original !== snapshot) throw Error("Local edit wrote to cloud");
      await btn("Lock");
      console.log("Web vault test passed");
    } catch (e) {
      console.error(
        "Vault test failed",
        e.name,
        e.stack?.match(/vault-browser.mjs:\d+/)?.[0],
      );
      process.exitCode = 1;
    }
  } finally {
    await browser.close();
  }
})();
