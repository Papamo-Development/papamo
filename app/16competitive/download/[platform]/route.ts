import { NextResponse } from "next/server";

const RELEASES_URL = "https://github.com/keenplify/16competitive-client/releases";
const API_URL = "https://api.github.com/repos/keenplify/16competitive-client/releases/latest";
type ReleaseAsset = { name: string; browser_download_url: string };
type LatestRelease = { assets?: ReleaseAsset[] };

export async function GET(_request: Request, { params }: RouteContext<"/16competitive/download/[platform]">) {
  const { platform } = await params;
  const matches = platform === "windows" ? (name: string) => name.endsWith("-setup.exe") : platform === "linux" ? (name: string) => name.endsWith(".AppImage") : null;
  if (!matches) return NextResponse.redirect(RELEASES_URL);
  try {
    const response = await fetch(API_URL, { headers: { Accept: "application/vnd.github+json", "User-Agent": "papamo-software" }, next: { revalidate: 300 } });
    if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
    const release = await response.json() as LatestRelease;
    const asset = release.assets?.find(({ name }) => matches(name));
    return NextResponse.redirect(asset?.browser_download_url ?? RELEASES_URL);
  } catch { return NextResponse.redirect(RELEASES_URL); }
}
