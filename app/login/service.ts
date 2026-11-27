import "server-only";
export const identity = "https://16competitive.papamo.dev";
export const archive = "https://na.sms.papamo.dev/free/v1";
export const sessionCookie = "__Host-papamo_session";
export const attemptCookie = "__Host-papamo_attempt";
export const productCookie = "__Host-papamo_psms";
export const cookieOptions = {
  secure: true,
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
};
export function remote(
  url: string,
  token?: string,
  body?: object,
  method?: string,
  extra?: Record<string, string>,
) {
  return fetch(url, {
    method: method || (body ? "POST" : "GET"),
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(12000),
    headers: {
      "content-type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
      ...(extra || {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}
import { createHmac, timingSafeEqual } from "node:crypto";
export function seal(kind: string, value: string) {
  const key = process.env.PAPAMO_SESSION_SIGNING_KEY?.trim();
  if (!key) throw new Error("Identity service is unavailable.");
  const signature = createHmac("sha256", key)
    .update("papamo-cookie-v1:" + kind + ":" + value)
    .digest("base64url");
  return value + "." + signature;
}
export function unseal(kind: string, cookie?: string) {
  if (!cookie) return;
  const split = cookie.lastIndexOf(".");
  if (split < 1) return;
  const value = cookie.slice(0, split),
    expected = Buffer.from(seal(kind, value)),
    given = Buffer.from(cookie);
  return expected.length === given.length && timingSafeEqual(expected, given)
    ? value
    : undefined;
}
