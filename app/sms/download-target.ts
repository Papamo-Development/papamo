export const releaseBase = "https://github.com/keenplify/psms/releases/latest/download/psms-";

export interface DeviceInfo {
  platform: string;
  ua: string;
  arch?: string;
  bits?: string;
  mobile?: boolean;
  touch: number;
}

export function chooseDownload({platform, ua, arch = "", bits = "", mobile, touch}: DeviceInfo) {
  const os = platform || ua;
  if (mobile || /Android|iPhone|iPad|iPod|CrOS/i.test(ua) || (/Mac/i.test(os) && touch > 1)) return null;
  if (bits && bits !== "64") return null;
  const arm = arch ? /^(arm|arm64|aarch64)$/i.test(arch) && (bits === "64" || /64/.test(arch)) : /aarch64|arm64/i.test(ua);
  const x64 = arch ? (/^(x86|x86_64|amd64)$/i.test(arch) && (bits === "64" || /64/.test(arch))) : /Win64|WOW64|x86_64|amd64/i.test(ua);
  if (/Win/i.test(os)) return x64 ? "windows-x64-setup.exe" : null;
  if (/Mac/i.test(os)) return arm ? "macos-arm64.tar.gz" : x64 ? "macos-intel.tar.gz" : null;
  if (!/Linux/i.test(os) || (!arm && !x64)) return null;
  const suffix = /Ubuntu|Debian/i.test(ua) ? "deb" : /Fedora/i.test(ua) ? "rpm" : "tar.gz";
  return `linux-${arm ? "arm64" : "x64"}.${suffix}`;
}
