import { archive, remote } from "../../../login/service";

// Called by the phone's pairing page so the computer's dialog can move on.
// The upload token is the only credential; it never leaves this request.
export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  const token = data?.token;
  if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token))
    return new Response(null, { status: 400 });
  const result = await remote(archive + "/pair/seen", token, {}).catch(() => null);
  return new Response(null, {
    status: result?.ok ? 204 : result?.status === 401 ? 401 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
