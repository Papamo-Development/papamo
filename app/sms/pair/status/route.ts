import { archive, remote } from "../../../login/service";

// Lets the phone's setup page see whether its token opened the page and stored a message.
export async function POST(request: Request) {
  const data = await request.json().catch(() => null);
  const token = data?.token;
  if (typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token))
    return Response.json({ error: "Invalid token." }, { status: 400 });
  const result = await remote(archive + "/pair/seen", token).catch(() => null);
  if (!result?.ok)
    return Response.json({ error: "Unavailable." }, { status: result?.status === 401 ? 401 : 503 });
  const { opened, used, ready } = await result.json();
  return Response.json(
    { opened: opened === true, used: used === true, ready: ready === true },
    { headers: { "Cache-Control": "no-store" } },
  );
}
