import { test } from "node:test";
import assert from "node:assert/strict";
import { createECDH, createHash, createDecipheriv } from "node:crypto";
import { desktopReturn } from "./desktop-return.ts";

test("only the initiating desktop key can read the state-bound callback", () => {
  const app = createECDH("prime256v1");
  app.generateKeys();
  const state = "a".repeat(32);
  const key = app.getPublicKey("base64url");
  const token = "c".repeat(64);
  const url = new URL(desktopReturn("47890", state, key)(token));
  assert.equal(url.origin, "http://127.0.0.1:47890");
  assert.equal(url.searchParams.get("state"), state);
  assert.ok(!url.href.includes(token));
  const data = Buffer.from(url.searchParams.get("envelope"), "base64url");
  assert.equal(data.length, 157);
  const secret = app.computeSecret(data.subarray(0, 65));
  function open(aad) {
    const cipher = createDecipheriv(
      "aes-256-gcm",
      createHash("sha256").update(secret).digest(),
      data.subarray(65, 77),
    );
    cipher.setAuthTag(data.subarray(-16));
    cipher.setAAD(Buffer.from(aad));
    return Buffer.concat([
      cipher.update(data.subarray(77, -16)),
      cipher.final(),
    ]).toString();
  }
  assert.equal(open(state), token);
  assert.throws(() => open("b".repeat(32)));
  assert.throws(() => desktopReturn("47890@example.org", state, key));
});

test("the pAutofill hand-off carries its sessions as sealed JSON", () => {
  const app = createECDH("prime256v1");
  app.generateKeys();
  const state = "d".repeat(32);
  const payload = JSON.stringify({
    version: 1,
    username: "tester",
    subject: "42",
    plus: false,
    autofill: { server: "https://autofill.papamo.dev", token: "e".repeat(64), expires: 1, plus: false, plus_expires: null },
    sms: { server: "https://na.sms.papamo.dev/free/v1", token: "f".repeat(64), expires: 2 },
  });
  const url = new URL(desktopReturn("47891", state, app.getPublicKey("base64url"))(payload));
  assert.equal(url.pathname, "/papamo/return");
  assert.ok(!url.href.includes("e".repeat(64)) && !url.href.includes("f".repeat(64)));
  const data = Buffer.from(url.searchParams.get("envelope"), "base64url");
  assert.equal(data.length, 65 + 12 + Buffer.byteLength(payload) + 16);
  const cipher = createDecipheriv(
    "aes-256-gcm",
    createHash("sha256").update(app.computeSecret(data.subarray(0, 65))).digest(),
    data.subarray(65, 77),
  );
  cipher.setAuthTag(data.subarray(-16));
  cipher.setAAD(Buffer.from(state));
  const opened = Buffer.concat([cipher.update(data.subarray(77, -16)), cipher.final()]).toString();
  assert.deepEqual(JSON.parse(opened), JSON.parse(payload));
});
