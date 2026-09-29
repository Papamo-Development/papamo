"use client";

import { useEffect } from "react";

export function LadderRedirect() {
  useEffect(() => {
    window.location.replace("/16competitive");
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: 24,
        background: "#090b0f",
        color: "#f5f7fa",
        fontFamily: "Arial, sans-serif",
        textAlign: "center",
      }}
    >
      <div>
        <p
          style={{
            margin: 0,
            color: "#ffca28",
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: ".12em",
            textTransform: "uppercase",
          }}
        >
          1.6 Competitive
        </p>
        <h1 style={{ margin: "12px 0 8px", fontSize: 28 }}>
          Opening the competitive page...
        </h1>
        <p style={{ margin: 0, color: "#aeb6c0" }}>
          <a href="/16competitive" style={{ color: "#ffca28" }}>
            Continue to 1.6 Competitive
          </a>
        </p>
      </div>
    </main>
  );
}
