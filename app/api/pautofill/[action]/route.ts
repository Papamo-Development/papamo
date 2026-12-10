import { NextRequest, NextResponse } from "next/server";
import { identity, remote } from "../../../login/service";
import { pautofillGrant, type Player } from "../../../login/pautofill-grant";

// Sign-in for the pAutofill desktop app and browser extension, which ask for the Papamo username
// and password themselves instead of opening this site.
//
//   POST /api/pautofill/sign-in  { username, password }           → the pAutofill grant
//   POST /api/pautofill/check    { username, password, subject }  → { ok: true }
//
// `check` unlocks a locked pAutofill: it confirms the password belongs to the account that is
// signed in, and issues nothing. Neither keeps the identity session it opens. Nothing here
// reads a cookie, so another site cannot act for someone through it.

function reply(data: object, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

/** The app sends no Origin; the extension sends its own. Web pages are turned away. */
function allowed(origin: string | null) {
  return (
    origin === null ||
    /^(chrome-extension|moz-extension|safari-web-extension):\/\/[A-Za-z0-9._-]+$/.test(origin)
  );
}

async function signIn(username: unknown, password: unknown) {
  if (typeof username !== "string" || typeof password !== "string" || !username || !password)
    return { error: "Enter your username and password.", status: 400 } as const;
  const r = await remote(identity + "/auth/login", undefined, { username, password });
  if (!r.ok) {
    const error = await r.json().catch(() => ({}));
    return {
      error:
        typeof error.message === "string"
          ? error.message
          : "Sign-in failed. Check your username and password.",
      status: r.status === 429 ? 429 : 401,
    } as const;
  }
  const result = await r.json();
  if (typeof result.token !== "string" || !result.player?.id)
    return { error: "Unable to verify the sign-in.", status: 502 } as const;
  return { token: result.token as string, player: result.player as Player } as const;
}

export async function POST(
  req: NextRequest,
  ctx: RouteContext<"/api/pautofill/[action]">,
) {
  if (
    !allowed(req.headers.get("origin")) ||
    !req.headers.get("content-type")?.startsWith("application/json")
  )
    return reply({ error: "Request origin rejected." }, 403);
  const { action } = await ctx.params;
  if (action !== "sign-in" && action !== "check")
    return reply({ error: "Unknown action." }, 404);
  try {
    const data = await req.json();
    const signed = await signIn(data.username, data.password);
    if ("error" in signed) return reply({ error: signed.error }, signed.status);
    try {
      if (action === "check") {
        if (String(signed.player.id) !== String(data.subject))
          return reply({ error: "That is a different Papamo account." }, 403);
        return reply({ ok: true });
      }
      const key = process.env.PAPAMO_PSMS_EXCHANGE_KEY?.trim();
      if (!key) return reply({ error: "The archive is unavailable." }, 503);
      const made = await pautofillGrant(signed.player, key);
      if ("error" in made) return reply({ error: made.error }, made.status);
      return reply(made.grant);
    } finally {
      await remote(identity + "/auth/logout", signed.token, {}).catch(() => null);
    }
  } catch {
    return reply({ error: "Sign-in is unavailable. Try again." }, 503);
  }
}
