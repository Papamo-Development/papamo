import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { identity, remote, sessionCookie, unseal } from "../../login/service";
import { shell } from "./shell";
import { vaultTab } from "./tabs";

export async function GET(request: NextRequest) {
  const token = unseal("session", (await cookies()).get(sessionCookie)?.value);
  const session = token
    ? await remote(identity + "/auth/session", token).catch(() => null)
    : null;
  if (
    token &&
    (!session ||
      (!session.ok && session.status !== 401 && session.status !== 403))
  )
    return new Response(
      "Papamo sign-in is temporarily unavailable. Please try again.",
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  if (!session?.ok) {
    // The address is the one asked for, or the rewritten one, depending on where this runs.
    const { searchParams, pathname } = request.nextUrl;
    const tab = searchParams.get("tab") ?? pathname.split("/").pop();
    return NextResponse.redirect(
      new URL(vaultTab(tab) ? "/login?product=pvault&tab=" + tab : "/login?product=psms", request.url),
    );
  }
  return new Response(shell, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy":
        "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; style-src 'self'; img-src 'self' data: blob:; connect-src 'self' https://api.pwnedpasswords.com; frame-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
    },
  });
}
