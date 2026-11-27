import { cookies } from "next/headers";
import { archive, productCookie, sessionCookie, unseal } from "../../../login/service";

// Live feed for the signed-in inbox. Passes the archive's arrival events through as
// server-sent events; the browser reconnects on its own when this ends.
export const maxDuration = 300;

export async function GET(request: Request) {
  const jar = await cookies();
  const session = unseal("session", jar.get(sessionCookie)?.value);
  const token = unseal("product", jar.get(productCookie)?.value)?.split(":")[1];
  if (!session || !token) return new Response(null, { status: 401 });
  const upstream = await fetch(archive + "/events", {
    headers: { Authorization: "Bearer " + token, Accept: "text/event-stream" },
    cache: "no-store",
    redirect: "error",
    signal: request.signal,
  }).catch(() => null);
  if (!upstream?.ok || !upstream.body)
    return new Response(null, { status: upstream?.status === 401 ? 401 : 503 });
  return new Response(upstream.body, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
