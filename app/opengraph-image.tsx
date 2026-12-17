import { ImageResponse } from "next/og";
import { SITE } from "@/lib/site";

// Vorschaubild für geteilte Links (PNG, 1200 × 630). Gilt für alle Seiten.
export const alt = `${SITE.name} – ${SITE.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 90,
          background: "#ffffff",
          borderLeft: "40px solid #3366cc",
          color: "#202122",
        }}
      >
        <div style={{ fontSize: 132, fontWeight: 700, letterSpacing: -4, color: "#3366cc" }}>{SITE.name}</div>
        <div style={{ fontSize: 46, marginTop: 24, lineHeight: 1.3 }}>{SITE.tagline}</div>
        <div style={{ fontSize: 30, marginTop: 60, color: "#54595d" }}>{new URL(SITE.url).host}</div>
      </div>
    ),
    size,
  );
}
