import Link from "next/link";
import type { ReactNode } from "react";

export function LinuxDownloadLink({ children, className }: { children: ReactNode; className?: string }) {
  return <Link className={className} href="#linux-downloads">{children}</Link>;
}
