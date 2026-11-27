import { archive, remote } from "../../../login/service";

// The phone's setup page calls this when the person finishes, so the inbox shows the recovery kit.
export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  const token = data?.token;
  if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token))
    return new Response(null, { status: 400 });
  const result = await remote(archive + "/pair/ready", token, {}).catch(() => null);
  return new Response(null, {
    status: result?.ok ? 204 : result?.status === 401 ? 401 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
