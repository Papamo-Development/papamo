import { ImageResponse } from "next/og";

export const alt = "1.6 Competitive by Papamo - Classic aim. Modern competition.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const dustBackground = "https://papamo.dev/images/16competitive/dust.jpg";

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
      <img
        src={dustBackground}
        alt=""
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          background: "linear-gradient(90deg, rgba(3,5,8,0.97) 0%, rgba(3,5,8,0.9) 38%, rgba(3,5,8,0.62) 68%, rgba(3,5,8,0.34) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          background: "linear-gradient(0deg, rgba(3,5,8,0.82) 0%, rgba(3,5,8,0.28) 45%, rgba(3,5,8,0.12) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 170,
          display: "flex",
          background: "linear-gradient(0deg, rgba(2,4,6,0.98) 0%, rgba(2,4,6,0.82) 42%, rgba(2,4,6,0.36) 72%, rgba(2,4,6,0) 100%)",
        }}
      />
      <div style={{ position: "absolute", right: 0, top: 0, width: 22, height: "100%", display: "flex", background: "#ffbf00" }} />

      <div style={{ width: "100%", padding: "58px 68px 54px", display: "flex", flexDirection: "column", position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 24, fontWeight: 900, letterSpacing: "-1px" }}>
            PAPA<span style={{ color: "#ff5a23" }}>MO</span>
            <span style={{ marginLeft: 13, marginTop: 6, color: "#c6d0d8", fontSize: 11, letterSpacing: "3px" }}>SOFTWARE</span>
          </div>
          <div
            style={{
              display: "flex",
              color: "#ffbf00",
              background: "rgba(5,8,12,0.78)",
              border: "1px solid rgba(255,191,0,0.5)",
              borderRadius: 8,
              padding: "10px 14px 9px",
              fontSize: 14,
              fontWeight: 800,
              letterSpacing: "3px",
              boxShadow: "0 4px 14px rgba(0,0,0,0.28)",
            }}
          >
            ALPHA · WINDOWS / LINUX
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", marginTop: 76 }}>
          <div style={{ display: "flex", alignItems: "flex-end" }}>
            <span style={{ color: "#ffbf00", fontSize: 112, fontWeight: 900, lineHeight: 0.78, letterSpacing: "-10px", textShadow: "0 2px 10px rgba(0,0,0,0.65)" }}>1.6</span>
            <span style={{ marginLeft: 25, fontSize: 68, fontWeight: 900, lineHeight: 0.82, letterSpacing: "-3px", textShadow: "0 2px 10px rgba(0,0,0,0.65)" }}>COMPETITIVE</span>
          </div>
          <div style={{ display: "flex", marginTop: 42, fontSize: 47, fontWeight: 900, letterSpacing: "-2px", textShadow: "0 2px 10px rgba(0,0,0,0.65)" }}>CLASSIC AIM. MODERN COMPETITION.</div>
        </div>

        <div style={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: 23, borderTop: "2px solid rgba(255,255,255,0.28)" }}>
          <span style={{ color: "#eef2f5", fontSize: 20, textShadow: "0 2px 8px rgba(0,0,0,0.75)" }}>A modern matchmaking launcher for Counter-Strike 1.6.</span>
          <span style={{ color: "#ffbf00", fontSize: 18, fontWeight: 800, letterSpacing: "2px", textShadow: "0 2px 8px rgba(0,0,0,0.75)" }}>PAPAMO.DEV/16COMPETITIVE</span>
        </div>
      </div>
    </div>,
    size,
  );
}
