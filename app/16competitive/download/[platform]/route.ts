import { NextResponse } from "next/server";

const RELEASES_URL = "https://github.com/keenplify/16competitive-client/releases";
const API_URL = "https://api.github.com/repos/keenplify/16competitive-client/releases/latest";
type ReleaseAsset = { name: string; browser_download_url: string };
type LatestRelease = { assets?: ReleaseAsset[] };

type LinuxArchitecture = "x64" | "arm64";

function normalizeArchitecture(value: string | null): LinuxArchitecture | null {
  const architecture = value?.replace(/["']/g, "").toLowerCase();
  if (!architecture) return null;
  if (["arm64", "aarch64", "armv8"].includes(architecture)) return "arm64";
  if (["x86_64", "amd64", "x64"].includes(architecture)) return "x64";
  return null;
}

export async function GET(request: Request, { params }: RouteContext<"/16competitive/download/[platform]">) {
  const { platform } = await params;
  const query = new URL(request.url).searchParams;
  const partnerId = query.get("partnerId") ?? query.get("parnerId");
  if (partnerId && /^[a-f0-9]{8}-[a-f0-9]{4}-[1-5][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(partnerId) && ["windows","linux"].includes(platform)) {
    const url = new URL(`/partners/download/${platform}`, "https://16competitive.papamo.dev");
    url.searchParams.set("partnerId", partnerId);
    if (platform === "linux") url.searchParams.set("arch", normalizeArchitecture(query.get("arch")) ?? "x64");
    return NextResponse.redirect(url);
  }
  const linuxArchitecture = platform === "linux" ? normalizeArchitecture(new URL(request.url).searchParams.get("arch")) : null;
  if (platform === "linux" && !linuxArchitecture) {
    return NextResponse.redirect(new URL("/16competitive#linux-downloads", request.url));
  }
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
