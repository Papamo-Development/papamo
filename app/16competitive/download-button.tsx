"use client";

import Link from "next/link";
import type { ReactNode } from "react";

export function LinuxDownloadLink({ children, className }: { children: ReactNode; className?: string }) {
  return <Link className={className} href="#linux-downloads" onClick={() => {
    const options = document.getElementById("linux-downloads");
    if (options instanceof HTMLDetailsElement) options.open = true;
  }}>{children}</Link>;
}
