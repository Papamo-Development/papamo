/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from "next/og";
import { getOgFonts } from "../../og-fonts";
import { normalizeLocale, resolveLocale, translations } from "../i18n";

export const runtime = "nodejs";

function clamp(value: string | null, maxLength: number): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, maxLength);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const explicitLocale = normalizeLocale(url.searchParams.get("lang"));
  const locale =
    explicitLocale ?? resolveLocale(request.headers.get("accept-language"));
  const copy = translations[locale];

  const eyebrow =
    clamp(url.searchParams.get("eyebrow"), 80) ?? copy.hero.eyebrow;
  const title =
    clamp(url.searchParams.get("title"), 110) ??
    `${copy.hero.headlineTop} ${copy.hero.headlineBottom}`;
  const subtitle =
    clamp(url.searchParams.get("subtitle"), 260) ?? copy.hero.description;
  const background = new URL("/images/16competitive/dust.jpg", request.url).toString();

  return new ImageResponse(
    (
      <div
        lang={locale}
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          background: "#090b0f",
          color: "white",
          fontFamily: "Rajdhani, Noto Sans",
        }}
      >
        <img
          src={background}
          alt=""
          width="1200"
          height="630"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "blur(10px) brightness(0.45)",
            transform: "scale(1.08)",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            background:
              "linear-gradient(90deg, rgba(4,5,8,.94) 0%, rgba(4,5,8,.88) 42%, rgba(4,5,8,.72) 72%, rgba(4,5,8,.82) 100%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 9,
            display: "flex",
            background: "#ffbf00",
          }}
        />
        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "62px 68px 58px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 12,
                fontWeight: 900,
                letterSpacing: "-0.05em",
              }}
            >
              <span style={{ fontSize: 44, color: "#ffbf00" }}>1.6</span>
              <span
                style={{
                  fontSize: 17,
                  letterSpacing: "0.18em",
                  color: "#f4f1e8",
                }}
              >
                COMPETITIVE
              </span>
            </div>
            <div
              style={{
                display: "flex",
                height: 1,
                width: 86,
                background: "rgba(255,255,255,.35)",
              }}
            />
            <span
              style={{
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: "0.14em",
                color: "#d2d5da",
                textTransform: "uppercase",
              }}
            >
              PAPAMO.DEV
            </span>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: 790,
              maxWidth: "72%",
            }}
          >
            <div
              style={{
                display: "flex",
                marginBottom: 18,
                fontSize: 16,
                fontWeight: 800,
                letterSpacing: "0.12em",
                color: "#ffca28",
                textTransform: "uppercase",
              }}
            >
              {eyebrow}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: title.length > 72 ? 52 : 62,
                lineHeight: 1.02,
                fontWeight: 900,
                letterSpacing: "-0.055em",
                textShadow: "0 4px 30px rgba(0,0,0,.45)",
              }}
            >
              {title}
            </div>
            <div
              style={{
                display: "flex",
                marginTop: 24,
                maxWidth: 760,
                fontSize: 22,
                lineHeight: 1.4,
                fontWeight: 500,
                color: "#d3d6db",
                textShadow: "0 2px 18px rgba(0,0,0,.6)",
              }}
            >
              {subtitle}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontSize: 15,
              fontWeight: 800,
              letterSpacing: "0.08em",
              color: "#f1f2f3",
              textTransform: "uppercase",
            }}
          >
            <span>{locale === "pt" ? "MATCHMAKING 5V5" : locale === "es" ? "EMPAREJAMIENTO 5V5" : "5V5 MATCHMAKING"}</span>
            <span style={{ color: "#ffbf00" }}>•</span>
            <span>FFA</span>
            <span style={{ color: "#ffbf00" }}>•</span>
            <span>{locale === "pt" || locale === "es" ? "SKINS DE ARMAS" : "WEAPON SKINS"}</span>
            <span style={{ color: "#ffbf00" }}>•</span>
            <span>{locale === "pt" ? "MMR RANQUEADO" : locale === "es" ? "MMR CLASIFICATORIO" : "RANKED MMR"}</span>
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: await getOgFonts(),
      headers: {
        "Cache-Control":
          "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800",
      },
    },
  );
}
