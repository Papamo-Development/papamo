// In-memory route contract test. No user sessions, servers or network calls.
import { build } from "esbuild";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
const { outputFiles } = await build({
  stdin: {
    contents:
      'export {POST} from "./app/api/vault/route";export {seal} from "./app/login/service";',
    resolveDir: process.cwd(),
  },
  bundle: true,
  platform: "node",
  format: "esm",
  write: false,
  plugins: [
    {
      name: "server-context",
      setup(b) {
        b.onResolve({ filter: /^server-only$/ }, () => ({
          path: "empty",
          namespace: "test",
        }));
        b.onLoad({ filter: /.*/, namespace: "test" }, () => ({ contents: "" }));
      },
    },
  ],
});
const { POST, seal } = await import(
  "data:text/javascript;base64," +
    Buffer.from(outputFiles[0].contents).toString("base64")
);
process.env.PAPAMO_SESSION_SIGNING_KEY = randomUUID();
process.env.PAPAMO_PSMS_EXCHANGE_KEY = randomUUID();
const subject = randomUUID(),
  origin = "https://example.test",
  cookie = seal("session", randomUUID());
let grants = 0,
  revoked = 0,
  upstreamOwner = subject,
  uploads = 0;
globalThis.fetch = async (url, opts) => {
  const path = new URL(url).pathname;
  if (opts.method === "DELETE") {
    revoked++;
    return new Response(null, { status: 204 });
  }
  if (path.endsWith("/auth/session"))
    return Response.json({ player: { id: subject, username: "Demo" } });
  if (path.endsWith("/exchange")) {
    if (JSON.parse(opts.body).subject !== subject)
      return new Response(null, { status: 403 });
    grants++;
    return Response.json({ token: randomUUID() });
  }
  if (path.endsWith("/me")) return Response.json({ plan: { id: "free" } });
  if (path.endsWith("/password-vault")) {
    if (opts.method === "PUT") {
      uploads++;
      return new Response(null, { status: 409 });
    }
    return new Response(null, {
      status: 204,
      headers: { "x-pvault-subject": upstreamOwner, etag: '"0"' },
    });
  }
  if (path.endsWith("/authenticator-vault"))
    return Response.json({ revision: 0, limit: 5 });
  throw Error("Unexpected upstream");
};
async function run(action, headers = {}, body, session = cookie) {
  const req = new Request(origin + "/api/vault", {
    method: "POST",
    body,
    headers: {
      origin,
      "x-pvault-subject": subject,
      "x-vault-action": action,
      ...headers,
    },
  });
  req.nextUrl = new URL(req.url);
  req.cookies = { get: () => ({ value: session }) };
  const r = await POST(req);
  assert.equal(r.headers.get("cache-control"), "private, no-store");
  assert.equal(grants, revoked);
  return r.status;
}
assert.equal(await run("read", { origin: "https://other.test" }), 403);
assert.equal(await run("read", { "x-psms-inbox": "team" }), 403);
assert.equal(await run("read", {}, undefined, ""), 401);
assert.equal(await run("read", { "x-pvault-subject": randomUUID() }), 409);
assert.equal(grants, 0);
assert.equal(await run("read"), 204);
upstreamOwner = randomUUID();
assert.equal(await run("read"), 409);
assert.equal(await run("codes"), 200);
assert.equal(await run("save-codes", {}, "{}"), 403);
assert.equal(
  await run("write", { "content-length": String(32 * 1024 * 1024 + 1) }, ""),
  413,
);
assert.equal(await run("icon", {}, "a".repeat(254)), 413);
assert.equal(await run("write", {}, new Uint8Array(44)), 400);
assert.equal(uploads, 0);
const envelope = new Uint8Array(44);
envelope.set(new TextEncoder().encode("PVBACK01"));
envelope[15] = 1;
assert.equal(await run("write", {}, envelope), 409);
assert.equal(uploads, 1);
console.log("Web vault route checks passed");
