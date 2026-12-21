import { AccountPage } from "../login/account-page";
export const metadata = {
  title: "Create a Papamo account",
  alternates: { canonical: "/register" },
  robots: { index: false, follow: false },
};
export default async function Page({ searchParams }: PageProps<"/register">) {
  return <AccountPage params={await searchParams} registering />;
}
