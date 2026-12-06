import { ImageResponse } from "next/og";
export const alt =
  "Lingesh Sashi Kumar — Building useful software. Exploring what’s next.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  const label = { fontSize: 20, letterSpacing: 2, color: "#737373" };
  return new ImageResponse(
    <div
      style={{
        background: "#f5f5f3",
        color: "#171717",
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        padding: "64px 72px",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          borderBottom: "1px solid #d4d4d4",
          paddingBottom: 20,
          ...label,
        }}
      >
        <span>00 PORTFOLIO</span>
        <span>SOFTWARE · AI · CLOUD · SECURITY</span>
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          fontSize: 128,
          fontWeight: 500,
          letterSpacing: -6,
          lineHeight: 0.95,
          marginTop: 64,
        }}
      >
        <span>Lingesh</span>
        <span>Sashi Kumar.</span>
      </div>
      <div
        style={{ display: "flex", height: 10, background: "#a1a1a1", marginTop: 56 }}
      />
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 24,
          fontSize: 28,
        }}
      >
        <span>Building useful software.</span>
        <span style={{ color: "#737373" }}>Rutgers University–New Brunswick</span>
      </div>
    </div>,
    size,
  );
}
