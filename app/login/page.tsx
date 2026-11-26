import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { identity, remote, sessionCookie, unseal } from "./service";
import Login from "./screen";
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
  if (username && (await searchParams).product === "psms")
    redirect("/sms/inbox");
  return (
    <Login
      username={username}
      registering={(await searchParams).mode === "register"}
    />
  );
}
