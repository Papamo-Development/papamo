import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { keepassLink } from "../../public/psms-inbox/keepass-otp.js";
import { parse, generate } from "../../public/psms-inbox/vault-otp.js";

const seed = Array.from(randomBytes(32), byte => "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"[byte % 32]).join("");
function read(fields) {
  return keepassLink({
    secret(_, field) {
      assert.ok(Object.hasOwn(fields, field));
      return fields[field];
    },
  }, { id: "sample", title: "Example", user: "Person", fields: Object.keys(fields), otp: "otp" in fields });
}

test("ordinary logins have no authenticator", () => {
  assert.equal(read({}), null);
});

test("KeePass 2, KeeOtp and KeePassXC retain non-default settings", async () => {
  for (const fields of [
    { "TimeOtp-Secret-Base32": seed, "TimeOtp-Algorithm": "HMAC-SHA-256", "TimeOtp-Length": "8", "TimeOtp-Period": "45" },
    { otp: "key=" + seed + "&size=8&step=45&otpHashMode=SHA256" },
    { otp: "otpauth://totp/Example?secret=" + seed + "&algorithm=SHA256&digits=8&period=45" },
  ]) {
    const entry = await parse(read(fields), false, true);
    assert.equal(entry.digits, 8);
    assert.equal(entry.period, 45);
    assert.equal(entry.key.algorithm.hash.name, "SHA-256");
    assert.equal(entry.key.extractable, false);
  }
});

test("legacy Steam codes use the five-character alphabet only in KeePass mode", async () => {
  const uri = read({ "TOTP Seed": seed, "TOTP Settings": "30;S" });
  await assert.rejects(parse(uri));
  const entry = await parse(uri, false, true);
  const result = await generate(entry, 123456);
  assert.ok(/^[23456789BCDFGHJKMNPQRTVWXY]{5}$/.test(result.code));
  assert.equal(result.expires, 150000);
});
