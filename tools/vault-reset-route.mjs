// In-memory test of the lost-key reset calls. No user sessions, servers or network calls.
import { build } from "esbuild";
import { randomUUID, randomBytes } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
const dir = mkdtempSync(join(process.cwd(), "node_modules/.reset-test-"));
try {
  await build({
    stdin: { contents: 'export {POST} from "./app/login/api/[action]/route";export {seal,sessionCookie} from "./app/login/service";export {NextRequest} from "next/server";', resolveDir: process.cwd() },
    bundle: true, platform: "node", format: "cjs", outfile: join(dir, "route.cjs"), external: ["next/*"],
    plugins: [{ name: "server-only", setup(b) {
      b.onResolve({ filter: /^server-only$/ }, () => ({ path: "empty", namespace: "test" }));
      b.onLoad({ filter: /.*/, namespace: "test" }, () => ({ contents: "" }));
    } }],
  });
  process.env.PAPAMO_SESSION_SIGNING_KEY = randomUUID();
  process.env.PAPAMO_PSMS_EXCHANGE_KEY = randomUUID();
  const { default: route } = await import(join(dir, "route.cjs"));
  const subject = randomUUID(), origin = "https://example.test", token = randomBytes(32).toString("hex");
  let email = "someone@example.com", calls = [], fail = {}, other = null;
  globalThis.fetch = async (url, opts) => {
    const u = new URL(url), body = opts.body && JSON.parse(opts.body), name = u.host.split(".")[0] + u.pathname + (body?.check ? "?check" : "");
    calls.push({ name, body });
    if (fail[name]) return new Response(null, { status: fail[name] });
    if (u.pathname === "/auth/login") return body.password === "right" ? Response.json({ token: "checked", player: { id: other ?? subject } }) : new Response(null, { status: 401 });
    if (u.pathname === "/auth/session") return Response.json({ player: { id: subject, username: "Demo", email } });
    if (u.pathname.endsWith("/auth/exchange")) return Response.json({ token: "owner" });
    if (u.pathname.endsWith("/auth/reset")) return Response.json({ token });
    if (u.pathname.endsWith("/auth/reset/confirm")) return Response.json({ subject });
    return new Response(null, { status: opts.method === "DELETE" ? 204 : 202 });
  };
  const run = async (action, data, signedIn = true) => {
    calls = [];
    const headers = { origin, "content-type": "application/json" };
    if (signedIn) headers.cookie = route.sessionCookie + "=" + route.seal("session", randomUUID());
    const res = await route.POST(new route.NextRequest(origin + "/login/api/" + action, { method: "POST", headers, body: JSON.stringify(data) }), { params: Promise.resolve({ action }) });
    const text = await res.text();
    assert(!text.includes(token) || action !== "vault-reset", "The link must only travel by email");
    return { status: res.status, ...JSON.parse(text) };
  };
  const names = () => calls.map((c) => c.name);

  assert.equal((await run("vault-reset", {}, false)).status, 401);
  assert.deepEqual(await run("vault-reset", {}), { status: 200, email: "so•••@example.com" });
  assert.deepEqual(calls.at(-1), { name: "autofill/v1/account/reset/mail", body: { email, token } });
  assert.equal((await run("vault-reset", { subject: randomUUID() })).status, 409);
  fail = { "na/free/v1/auth/reset": 429 };
  assert.equal((await run("vault-reset", {})).status, 429);
  assert(!names().some((n) => n.includes("mail")));
  fail = {};
  email = null;
  assert.equal((await run("vault-reset", {})).status, 409);
  assert.deepEqual(names(), ["16competitive/auth/session"]);

  // The Papamo password unlocks the web vault: checked for the signed-in account only, and the
  // session made by checking it ends.
  assert.equal((await run("password-check", { password: "right" }, false)).status, 401);
  assert.deepEqual(await run("password-check", { password: "right" }), { status: 200, ok: true });
  assert.deepEqual(names(), ["16competitive/auth/session", "16competitive/auth/login", "16competitive/auth/logout"]);
  assert.equal(calls[1].body.username, "Demo");
  assert.deepEqual(await run("password-check", { password: "wrong", username: "Someone" }), { status: 403, error: "Wrong password." });
  assert.equal(calls[1].body.username, "Demo");
  assert.equal((await run("password-check", {})).status, 400);
  other = randomUUID();
  assert.equal((await run("password-check", { password: "right" })).status, 403);
  assert.equal(names().at(-1), "16competitive/auth/logout");
  fail = { "16competitive/auth/login": 429 };
  assert.equal((await run("password-check", { password: "right" })).status, 429);
  fail = {};

  // The link works without signing in, and is spent last.
  assert.equal((await run("vault-reset-confirm", { token: "short" }, false)).status, 400);
  assert.equal(calls.length, 0);
  assert.deepEqual(await run("vault-reset-confirm", { token }, false), { status: 200, subject });
  assert.deepEqual(names(), ["na/free/v1/auth/reset/confirm?check", "autofill/v1/account/reset", "na/free/v1/auth/reset/confirm"]);
  fail = { "na/free/v1/auth/reset/confirm?check": 410 };
  assert.equal((await run("vault-reset-confirm", { token }, false)).status, 410);
  assert.equal(calls.length, 1);
  fail = { "autofill/v1/account/reset": 503 };
  assert.equal((await run("vault-reset-confirm", { token }, false)).status, 503);
  assert.equal(calls.length, 2);
  console.log("Reset route checks passed");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
