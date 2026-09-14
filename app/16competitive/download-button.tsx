"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

type LinuxArchitecture = "x64" | "arm64" | "armv7l";

function normalizeArchitecture(value: string): LinuxArchitecture | null {
  const architecture = value.toLowerCase();
  if (["arm64", "aarch64", "armv8"].includes(architecture)) return "arm64";
  if (["arm", "armv7", "armv7l", "armhf"].includes(architecture)) return "armv7l";
  if (["x86_64", "amd64", "x64"].includes(architecture)) return "x64";
  return null;
}

function detectFromUserAgent(userAgent: string): LinuxArchitecture {
  if (/aarch64|arm64|armv8/i.test(userAgent)) return "arm64";
  return /arm/i.test(userAgent) ? "armv7l" : "x64";
}

export function LinuxDownloadLink({ children, className }: { children: ReactNode; className: string }) {
  const [architecture, setArchitecture] = useState<LinuxArchitecture | null>(null);

  useEffect(() => {
    const userAgentData = (navigator as Navigator & {
      userAgentData?: { getHighEntropyValues?: (hints: string[]) => Promise<{ architecture?: string }> };
    }).userAgentData;

    void (async () => {
      try {
        const hinted = userAgentData?.getHighEntropyValues
          ? normalizeArchitecture((await userAgentData.getHighEntropyValues(["architecture"])).architecture ?? "")
          : null;
        setArchitecture(hinted ?? normalizeArchitecture(navigator.platform) ?? detectFromUserAgent(navigator.userAgent));
      } catch {
        setArchitecture(detectFromUserAgent(navigator.userAgent));
      }
    })();
  }, []);

  const href = architecture ? `/16competitive/download/linux?arch=${architecture}` : "/16competitive/download/linux";
  return <Link className={className} href={href}>{children}</Link>;
}
