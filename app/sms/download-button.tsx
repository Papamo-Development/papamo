"use client";
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { chooseDownload, releaseBase } from "./download-target";

type Hints = { platform: string; mobile: boolean; getHighEntropyValues?: (keys: string[]) => Promise<{architecture?:string; bitness?:string}> };
export function DownloadButton({className, fallback = "/vault#downloads", label = "Download pVault"}:{className:string;fallback?:string;label?:string}) {
  const [asset, setAsset] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    const hints = (navigator as Navigator & { userAgentData?: Hints }).userAgentData;
    async function detect() {
      const values = await hints?.getHighEntropyValues?.(["architecture","bitness"]).catch(() => undefined);
      const target = chooseDownload({platform:hints?.platform || navigator.platform, ua:navigator.userAgent,
        touch:navigator.maxTouchPoints, mobile:hints?.mobile, arch:values?.architecture, bits:values?.bitness});
      if (active) setAsset(target);
    }
    void detect();
    return () => { active = false; };
  }, []);
  return <a className={className} href={asset ? releaseBase + asset : fallback}>{label} <Download size={19} aria-hidden="true"/></a>;
}
