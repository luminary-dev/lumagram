import { ImageResponse } from "next/og";

export const alt = "Lumagram — architecture diagrams from text, drawing, or AI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#0b0b0d",
          color: "#f4f4f5",
          fontFamily: "sans-serif",
        }}
      >
        {/* faint dot grid, echoing the canvas */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.08) 1.5px, transparent 1.5px)",
            backgroundSize: "36px 36px",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", fontSize: 34, fontWeight: 700, letterSpacing: "-0.03em" }}>
          Luminary<span style={{ color: "#a3e635" }}>.</span>
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 96,
            fontWeight: 800,
            letterSpacing: "-0.045em",
            display: "flex",
          }}
        >
          Lumagram
        </div>
        <div style={{ marginTop: 20, fontSize: 34, color: "#a1a1aa", display: "flex", maxWidth: 900, lineHeight: 1.4 }}>
          Architecture diagrams from text, drawing, or AI — with 8,000+ cloud and dev icons.
        </div>
        <div
          style={{
            marginTop: 48,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              display: "flex",
              padding: "14px 32px",
              borderRadius: 999,
              background: "#a3e635",
              color: "#0d0d0f",
              fontSize: 26,
              fontWeight: 700,
            }}
          >
            lumagram.luminary-dev.xyz
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
