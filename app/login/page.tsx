import { redirect } from "next/navigation";
import { AccountPage } from "./account-page";
export const metadata = {
  title: "Papamo account",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: false },
};
export default async function Page({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  // Registration used to be a mode of this page; old links keep working.
  if (params.mode === "register")
    redirect("/register" + (typeof params.product === "string" ? "?product=" + encodeURIComponent(params.product) : ""));
  return <AccountPage params={params} registering={false} />;
}
