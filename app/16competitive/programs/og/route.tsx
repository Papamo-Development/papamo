/* eslint-disable @next/next/no-img-element */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { getOgFonts } from "../../../og-fonts";
import { normalizeLocale } from "../../i18n";
import { getPartners } from "../../partner-showcase";
import { openSlot } from "../open-slot";

export const runtime = "nodejs";

const MAX_LOGOS = 4; // Six 160px tiles fit in one row, with our logo and the open slot.
const tile = { display: "flex", alignItems: "center", justifyContent: "center", width: 160, height: 160, flexShrink: 0, background: "#0a1114", border: "3px solid #34454d", fontWeight: 700 } as const;

// Embedded, so one missing or unsupported logo cannot break the whole thumbnail.
async function getLogo(url: string): Promise<string | null> {
  try {
    const response = await fetch(url, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(3000) });
    const type = response.headers.get("content-type")?.split(";")[0] ?? "";
    if (!response.ok || !["image/png", "image/jpeg"].includes(type)) return null;
    return `data:${type};base64,${Buffer.from(await response.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  const locale = normalizeLocale(new URL(request.url).searchParams.get("lang")) ?? "en";
  // The image renderer does not join Hindi letters correctly, so Hindi gets the English line.
  const title = openSlot[locale === "hi" ? "en" : locale];
  const partners = await getPartners();
  const shown = partners.length > MAX_LOGOS ? MAX_LOGOS - 1 : MAX_LOGOS;
  const [logos, icon] = await Promise.all([
    Promise.all(partners.slice(0, shown).map(async ({ id, name, logoUrl }) => ({ id, name, src: await getLogo(logoUrl) }))),
    readFile(join(process.cwd(), "public/images/16competitive/icon.png")),
  ]);
  const hidden = partners.length - logos.length;

  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "60px 64px", background: "#10181d", borderBottom: "14px solid #b9f241", color: "#f5f4eb", fontFamily: "Rajdhani" }}>
      <div style={{ display: "flex", fontSize: 80, fontWeight: 700, lineHeight: 1.05, maxWidth: 1060 }}>{title}</div>
      <div style={{ display: "flex", gap: 20 }}>
        {logos.map((logo) => <div key={logo.id} style={tile}>{logo.src ? <img src={logo.src} alt="" width={140} height={140} style={{ objectFit: "contain" }} /> : <span style={{ fontSize: 64 }}>{logo.name.slice(0, 1)}</span>}</div>)}
        {hidden > 0 && <div style={{ ...tile, fontSize: 52 }}>{`+${hidden}`}</div>}
        <div style={tile}><img src={`data:image/png;base64,${icon.toString("base64")}`} alt="" width={152} height={152} /></div>
        <div style={{ ...tile, background: "transparent", border: "4px dashed #b9f241", color: "#b9f241", fontSize: 110 }}>+</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, fontWeight: 700 }}><span>1.6 Competitive</span><span style={{ color: "#b9f241" }}>papamo.dev/16competitive/programs</span></div>
    </div>,
    { width: 1200, height: 630, fonts: await getOgFonts(), headers: { "Cache-Control": "public, max-age=0, s-maxage=300, stale-while-revalidate=86400" } },
  );
}
