import "server-only";
import { createHmac } from "node:crypto";
import { archive, remote } from "./service";

export const autofillServer = "https://autofill.papamo.dev";
// The pAutofill receiver trusts this site with a key derived from the pVault exchange key.
export const autofillKey = (key: string) =>
  createHmac("sha256", key).update("pautofill-account-exchange-v1").digest("hex");

export type Player = { id: string | number; username: string };

/**
 * What pAutofill keeps after signing in: a year-long session for one-time codes from pSMS
 * and one for the pAutofill receiver. The desktop app gets it sealed through its loopback
 * hand-off; the app and the extension get it directly when they sign in with a password.
 */
export async function pautofillGrant(
  player: Player,
  key: string,
): Promise<{ grant: object } | { error: string; status: number }> {
  const owner = await remote(archive + "/auth/exchange", key, {
    subject: player.id,
    username: player.username,
  });
  if (!owner.ok) return { error: "Could not connect your messages.", status: 503 };
  const { token } = await owner.json();
  let plus = false,
    sms: { token: string; expires_at: number | null } | undefined,
    refused = 503;
  try {
    const me = await remote(archive + "/me", token).catch(() => null);
    if (me?.ok) plus = ["plus", "enterprise"].includes((await me.json()).plan?.id);
    const issued = await remote(archive + "/computers", token, { client: "pAutofill" });
    if (issued.ok) sms = await issued.json();
    else refused = issued.status === 402 ? 402 : 503;
  } finally {
    await remote(archive + "/auth/session", token, undefined, "DELETE").catch(() => null);
  }
  if (!sms || typeof sms.token !== "string")
    return {
      error:
        refused === 402
          ? "One-time codes are not included in your pVault plan."
          : "Could not connect your messages.",
      status: refused,
    };
  const issued = await remote(autofillServer + "/v1/account/exchange", autofillKey(key), {
    subject: String(player.id),
    plus,
    desktop: true,
  }).catch(() => null);
  const account = issued?.ok ? await issued.json() : null;
  if (typeof account?.token !== "string") {
    await remote(archive + "/auth/session", sms.token, undefined, "DELETE").catch(() => null);
    return { error: "Could not connect pAutofill.", status: 503 };
  }
  return {
    grant: {
      version: 1,
      username: player.username,
      subject: String(player.id),
      plus,
      autofill: {
        server: autofillServer,
        token: account.token,
        expires: account.expires,
        plus: account.plus === true,
        plus_expires: account.plus_expires ?? null,
      },
      sms: {
        server: archive,
        token: sms.token,
        expires: sms.expires_at === null ? null : sms.expires_at * 1000,
      },
    },
  };
}
