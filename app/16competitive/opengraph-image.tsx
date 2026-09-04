import { ImageResponse } from "next/og";

export const alt = "1.6 Competitive by Papamo — Classic aim. Modern competition.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        color: "#f4f1e8",
        background: "#070b10",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ position: "absolute", inset: 0, display: "flex", opacity: 0.16, backgroundImage: "linear-gradient(#22b8f4 1px, transparent 1px), linear-gradient(90deg, #22b8f4 1px, transparent 1px)", backgroundSize: "52px 52px" }} />
      <div style={{ position: "absolute", right: -150, top: -220, width: 700, height: 700, display: "flex", borderRadius: 700, border: "110px solid #14314a", opacity: 0.72 }} />
      <div style={{ position: "absolute", right: 0, top: 0, width: 22, height: "100%", display: "flex", background: "#ffbf00" }} />

      <div style={{ width: "100%", padding: "58px 68px 54px", display: "flex", flexDirection: "column", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 24, fontWeight: 900, letterSpacing: "-1px" }}>
            PAPA<span style={{ color: "#ff5a23" }}>MO</span>
            <span style={{ marginLeft: 13, marginTop: 6, color: "#8ca0af", fontSize: 11, letterSpacing: "3px" }}>SOFTWARE</span>
          </div>
          <div style={{ display: "flex", color: "#ffbf00", fontSize: 14, fontWeight: 700, letterSpacing: "3px" }}>ALPHA · WINDOWS / LINUX</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 76 }}>
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <span style={{ color: "#ffbf00", fontSize: 112, fontWeight: 900, lineHeight: 0.78, letterSpacing: "-10px" }}>1.6</span>
            <span style={{ marginLeft: 25, fontSize: 68, fontWeight: 900, lineHeight: 0.82, letterSpacing: "-3px" }}>COMPETITIVE</span>
          </div>
          <div style={{ display: "flex", marginTop: 42, fontSize: 47, fontWeight: 900, letterSpacing: "-2px" }}>CLASSIC AIM. MODERN COMPETITION.</div>
        </div>

        <div style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 23, borderTop: "2px solid #32414d" }}>
          <span style={{ color: "#b8c1c8", fontSize: 20 }}>A modern matchmaking launcher for Counter-Strike 1.6.</span>
          <span style={{ color: "#ffbf00", fontSize: 18, fontWeight: 800, letterSpacing: "2px" }}>PAPAMO.DEV/16COMPETITIVE</span>
        </div>
      </div>
    </div>,
    size,
  );
}
