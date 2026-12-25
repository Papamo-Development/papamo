import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getOgFonts } from "../og-fonts";

export const alt = "pVault: passwords, codes and texts in one vault, open in the browser";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const asset = async (file: string, type: string) =>
  `data:${type};base64,${(await readFile(join(process.cwd(), "public/images", file))).toString("base64")}`;

export default async function OpenGraphImage() {
  const [icon, vault] = await Promise.all([asset("pvault/icon.svg", "image/svg+xml"), asset("pvault/og-vault.jpg", "image/jpeg")]);
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", overflow: "hidden", background: "#b9f241", color: "#101d22", fontFamily: "Rajdhani" }}>
      <div style={{ display: "flex", flexDirection: "column", width: 540, padding: "62px 0 52px 74px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 92, fontWeight: 700, lineHeight: 1, letterSpacing: "-3px" }}><img src={icon} alt="" width={96} height={96} style={{ width: 96, height: 96 }} />pVault</div>
        <div style={{ display: "flex", flexDirection: "column", marginTop: 40, fontSize: 64, fontWeight: 700, lineHeight: 0.95, letterSpacing: "-2px" }}><div>Passwords, codes</div><div>and texts.</div><div>One vault.</div></div>
        <div style={{ display: "flex", marginTop: 18, fontSize: 24, lineHeight: 1.3, color: "#101d22" }}>Encrypted with your key, and ready in any browser.</div>
        <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ display: "flex", padding: "8px 14px 6px", background: "#101d22", color: "#b9f241", fontSize: 20, fontWeight: 700, letterSpacing: "1px" }}>FREE · OPEN SOURCE</div>
          <div style={{ display: "flex", fontSize: 20, fontWeight: 700, letterSpacing: "2px" }}>PAPAMO.DEV/VAULT</div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 640, top: 78, width: 760, height: 482, display: "flex", border: "3px solid #101d22", boxShadow: "10px 10px #101d22", background: "#1b1e24", overflow: "hidden" }}>
        <img src={vault} alt="" width={1000} height={640} style={{ width: 1000, height: 640, flexShrink: 0 }} />
      </div>
    </div>,
    { ...size, fonts: await getOgFonts() },
  );
}
