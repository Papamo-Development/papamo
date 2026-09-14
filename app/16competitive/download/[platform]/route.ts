import { NextResponse } from "next/server";

const RELEASES_URL = "https://github.com/keenplify/16competitive-client/releases";
const API_URL = "https://api.github.com/repos/keenplify/16competitive-client/releases/latest";
type ReleaseAsset = { name: string; browser_download_url: string };
type LatestRelease = { assets?: ReleaseAsset[] };

type LinuxArchitecture = "x64" | "arm64" | "armv7l";

function normalizeArchitecture(value: string | null): LinuxArchitecture | null {
  const architecture = value?.replace(/["']/g, "").toLowerCase();
  if (!architecture) return null;
  if (["arm64", "aarch64", "armv8"].includes(architecture)) return "arm64";
  if (["arm", "armv7", "armv7l", "armhf"].includes(architecture)) return "armv7l";
  if (["x86_64", "amd64", "x64"].includes(architecture)) return "x64";
  return null;
}

function detectLinuxArchitecture(request: Request): LinuxArchitecture {
  const requested = normalizeArchitecture(new URL(request.url).searchParams.get("arch"));
  if (requested) return requested;

  const clientHint = normalizeArchitecture(request.headers.get("sec-ch-ua-arch"));
  if (clientHint) return clientHint;

  const userAgent = request.headers.get("user-agent") ?? "";
  if (/aarch64|arm64|armv8/i.test(userAgent)) return "arm64";
  if (/armv7|armhf|armv6/i.test(userAgent)) return "armv7l";
  return "x64";
}

export async function GET(request: Request, { params }: RouteContext<"/16competitive/download/[platform]">) {
  const { platform } = await params;
  const linuxArchitecture = platform === "linux" ? detectLinuxArchitecture(request) : null;
  const matches = platform === "windows"
    ? (name: string) => name.endsWith("-setup.exe")
    : platform === "linux"
      ? (name: string) => name.endsWith(`-${linuxArchitecture}.AppImage`)
      : null;
  if (!matches) return NextResponse.redirect(RELEASES_URL);
  try {
    const response = await fetch(API_URL, { headers: { Accept: "application/vnd.github+json", "User-Agent": "papamo-software" }, next: { revalidate: 300 } });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const release = await response.json() as LatestRelease;
    let asset = release.assets?.find(({ name }) => matches(name));
    // Older releases used an unqualified filename for x64 only.
    if (!asset && linuxArchitecture === "x64") {
      asset = release.assets?.find(({ name }) => name.endsWith(".AppImage") && !/-arm(?:64|v7l)\.AppImage$/.test(name));
    }
    return NextResponse.redirect(asset?.browser_download_url ?? RELEASES_URL);
  } catch { return NextResponse.redirect(RELEASES_URL); }
}
