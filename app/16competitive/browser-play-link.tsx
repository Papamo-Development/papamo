import type { ReactNode } from "react";

export function BrowserPlayLink({ children, className, partnerId }: {
  children: ReactNode;
  className?: string;
  partnerId?: string;
}) {
  const url = new URL("https://16competitive.papamo.dev/web");
  if (partnerId) url.searchParams.set("partnerId", partnerId);
  return <a href={url.href} className={className}>{children}</a>;
}
