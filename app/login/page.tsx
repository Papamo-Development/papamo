import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { identity, remote, sessionCookie, unseal } from "./service";
import Login from "./screen";
import { vaultTab } from "../sms/inbox/tabs";
import { PlusBilling } from "../sms/plus-billing";
export const metadata = {
  title: "Papamo account",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: false },
};
export default async function Page({ searchParams }: PageProps<"/login">) {
  const token = unseal("session", (await cookies()).get(sessionCookie)?.value);
  let username: string | undefined;
  if (token) {
    const r = await remote(identity + "/auth/session", token).catch(() => null);
    if (r?.ok) username = (await r.json()).player?.username;
  }
  const params = await searchParams;
  if (username && params.product === "pautofill")
    redirect("/autofill/connected");
  if (username && params.product === "psms-plus") return <PlusBilling />;
  if (username && params.product === "pvault") redirect("/vault/" + (vaultTab(params.tab) ? params.tab : "passwords"));
  if (username && params.product === "psms") redirect("/vault/sms");
  return (
    <Login
      username={username}
      registering={params.mode === "register"}
      product={typeof params.product === "string" ? params.product : undefined}
    />
  );
}
