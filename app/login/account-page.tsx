import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { identity, remote, sessionCookie, unseal } from "./service";
import Login from "./screen";
import { PlusBilling } from "../sms/plus-billing";

type Params = Record<string, string | string[] | undefined>;

/** The sign-in page (/login) and the registration page (/register): one layout, two forms. */
export async function AccountPage({ params, registering }: { params: Params; registering: boolean }) {
  const token = unseal("session", (await cookies()).get(sessionCookie)?.value);
  let username: string | undefined;
  if (token) {
    const r = await remote(identity + "/auth/session", token).catch(() => null);
    if (r?.ok) username = (await r.json()).player?.username;
  }
  if (username && params.product === "pautofill")
    redirect("/autofill/connected");
  if (username && params.product === "psms-plus") return <PlusBilling />;
  if (username && params.product === "pvault") redirect("/sms/inbox#passwords");
  if (username && params.product === "psms") redirect("/vault?tab=messages");
  return (
    <Login
      username={username}
      registering={registering}
      steam={params.steam !== undefined}
      product={typeof params.product === "string" ? params.product : undefined}
    />
  );
}
