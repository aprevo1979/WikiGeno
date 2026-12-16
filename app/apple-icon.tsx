import { ImageResponse } from "next/og";

// Symbol für den Startbildschirm von iPhone und iPad (PNG, 180 × 180).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#3366cc",
          color: "#ffffff",
          fontSize: 96,
          fontWeight: 700,
          letterSpacing: -4,
        }}
      >
        WG
      </div>
    ),
    size,
  );
}
