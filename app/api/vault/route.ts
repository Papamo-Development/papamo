import { NextRequest } from "next/server";
import {
  archive,
  identity,
  remote,
  sessionCookie,
  unseal,
} from "../../login/service";
import { autofillKey, autofillServer } from "../../login/pautofill-grant";

const headers = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};
const fail = (status: number) => new Response(null, { status, headers });
const limit = 32 * 1024 * 1024;

class TooLarge extends Error {}
async function bounded(req: NextRequest, max: number) {
  if (Number(req.headers.get("content-length")) > max) throw new TooLarge();
  const reader = req.body?.getReader();
  if (!reader) return new ArrayBuffer(0);
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await reader.cancel();
      throw new TooLarge();
    }
    chunks.push(value);
  }
  const data = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    data.set(chunk, offset);
    offset += chunk.length;
  }
  return data.buffer;
}

// No owner or receiver bearer credential leaves this route. Requests are always
// scoped to the verified personal account, regardless of the inbox selection.
export async function POST(req: NextRequest) {
  if (
    req.headers.get("origin") !== req.nextUrl.origin ||
    req.headers.get("x-psms-inbox")
  )
    return fail(403);
  const action = req.headers.get("x-vault-action");
  if (!["read", "write", "codes", "save-codes", "icon", ...Object.keys(inboxCalls)].includes(action ?? ""))
    return fail(400);
  try {
    const session = unseal("session", req.cookies.get(sessionCookie)?.value);
    if (!session) return fail(401);
    if (action === "icon") return await icon(req);
    const auth = await remote(identity + "/auth/session", session);
    if (!auth.ok) return fail(auth.status === 401 ? 401 : 503);
    const { player } = await auth.json();
    const subject = String(player.id);
    if (req.headers.get("x-pvault-subject") !== subject) return fail(409);
    const key = process.env.PAPAMO_PSMS_EXCHANGE_KEY?.trim();
    if (!key) return fail(503);
    if (action && action in inboxCalls)
      return await inboxes(req, subject, key, inboxCalls[action]);
    const grant = await remote(archive + "/auth/exchange", key, {
      subject: player.id,
      username: player.username,
    });
    if (!grant.ok) return fail(503);
    const { token } = await grant.json();
    if (!token) return fail(503);
    try {
      if (action === "codes" || action === "save-codes")
        return await codes(req, token, subject, key, action === "save-codes");
      return await passwords(req, token, subject, action === "write");
    } finally {
      await remote(archive + "/auth/session", token, undefined, "DELETE").catch(
        () => null,
      );
    }
  } catch (e) {
    return fail(
      e instanceof TooLarge ? 413 : e instanceof SyntaxError ? 400 : 503,
    );
  }
}

async function passwords(
  req: NextRequest,
  token: string,
  subject: string,
  write: boolean,
) {
  const data = write ? await bounded(req, limit) : undefined;
  if (
    data &&
    (data.byteLength < 44 ||
      new TextDecoder().decode(data.slice(0, 8)) !== "PVBACK01")
  )
    return fail(400);
  const response = await fetch(archive + "/password-vault", {
    method: write ? "PUT" : "GET",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(30000),
    headers: {
      Authorization: "Bearer " + token,
      "x-pvault-subject": subject,
      "Content-Type": "application/octet-stream",
    },
    body: data,
  });
  if (!response.ok) return fail(response.status);
  if (write) return fail(204);
  if (response.headers.get("x-pvault-subject") !== subject) return fail(409);
  return new Response(response.body, {
    status: response.status,
    headers: {
      ...headers,
      "Content-Type": "application/octet-stream",
      "x-pvault-subject": subject,
      ETag: response.headers.get("etag") ?? "",
    },
  });
}

async function codes(
  req: NextRequest,
  owner: string,
  subject: string,
  key: string,
  write: boolean,
) {
  const me = await remote(archive + "/me", owner);
  if (!me.ok) return fail(503);
  const plus = ["plus", "enterprise"].includes((await me.json()).plan?.id);
  const grant = await remote(
    autofillServer + "/v1/account/exchange",
    autofillKey(key),
    { subject, plus },
  );
  if (!grant.ok) return fail(503);
  const { token } = await grant.json();
  if (!token) return fail(503);
  try {
    const writer = req.headers.get("x-pvault-writer") ?? "";
    if (write && !/^[a-f0-9]{64}$/.test(writer)) return fail(403);
    const data = write
      ? JSON.parse(new TextDecoder().decode(await bounded(req, 16_100_000)))
      : undefined;
    if (
      write &&
      (!Number.isSafeInteger(data?.revision) ||
        data.revision < 0 ||
        !Array.isArray(data.items) ||
        data.items.length > 5000 ||
        !data.items.every(
          (s: unknown) =>
            typeof s === "string" && /^[A-Za-z0-9+/]{38,}={0,2}$/.test(s),
        ))
    )
      return fail(400);
    const r = await remote(
      autofillServer + "/v1/authenticator-vault?format=2",
      token,
      write ? { revision: data.revision, items: data.items } : undefined,
      write ? "PUT" : "GET",
      write ? { "x-pvault-writer": writer } : undefined,
    );
    if (!r.ok || write) return fail(r.ok ? 204 : r.status);
    return new Response(r.body, {
      headers: { ...headers, "Content-Type": "application/json" },
    });
  } finally {
    await remote(
      autofillServer + "/v1/account/session",
      token,
      undefined,
      "DELETE",
    ).catch(() => null);
  }
}

// The receiver keeps one connector address per connected inbox. Its Gmail confirmation is
// encrypted for the page that asks, so this route never sees the link.
const inboxCalls: Record<string, { method: string; path: string }> = {
  inboxes: { method: "GET", path: "/v1/inboxes" },
  "add-inbox": { method: "POST", path: "/v1/inboxes" },
  "remove-inbox": { method: "DELETE", path: "/v1/inboxes" },
  "inbox-confirmation": { method: "POST", path: "/v1/setup/confirmation" },
};
async function inboxes(
  req: NextRequest,
  subject: string,
  key: string,
  { method, path }: { method: string; path: string },
) {
  let body: object | undefined;
  if (method !== "GET") {
    const data = JSON.parse(new TextDecoder().decode(await bounded(req, 2048)));
    if (path === "/v1/inboxes") {
      if (typeof data?.email !== "string") return fail(400);
      body = { email: data.email };
    } else {
      if (typeof data?.publicKey !== "string") return fail(400);
      body = { scope: "account", publicKey: data.publicKey };
    }
  }
  const grant = await remote(
    autofillServer + "/v1/account/exchange",
    autofillKey(key),
    { subject },
  );
  if (!grant.ok) return fail(503);
  const { token } = await grant.json();
  if (!token) return fail(503);
  try {
    const r = await remote(autofillServer + path, token, body, method);
    if (r.status !== 200) return fail(r.status);
    return new Response(await r.text(), {
      headers: { ...headers, "Content-Type": "application/json" },
    });
  } finally {
    await remote(
      autofillServer + "/v1/account/session",
      token,
      undefined,
      "DELETE",
    ).catch(() => null);
  }
}

async function icon(req: NextRequest) {
  if (Number(req.headers.get("content-length")) > 253) return fail(400);
  const host = new TextDecoder().decode(await bounded(req, 253));
  if (host.length > 253 || !/^[a-z0-9.-]+$/.test(host)) return fail(400);
  const r = await fetch("https://icons.papamo.dev/v1/icon", {
    method: "POST",
    body: host,
    signal: AbortSignal.timeout(7000),
    redirect: "error",
    cache: "no-store",
  });
  if (!r.ok || r.headers.get("content-type") !== "image/png") return fail(404);
  return new Response(r.body, {
    headers: { ...headers, "Content-Type": "image/png" },
  });
}
