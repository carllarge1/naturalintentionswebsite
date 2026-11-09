import { ImageResponse } from "next/og";

export const alt = "Natural Intentions Soap — Handmade Natural Soaps";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #5e6f52 0%, #36402e 100%)",
          color: "#faf6ee",
          padding: 80,
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 30, letterSpacing: 10, opacity: 0.85 }}>
          EST. 2009 · AUSTRALIA
        </div>
        <div style={{ fontSize: 92, fontWeight: 700, marginTop: 24, lineHeight: 1.1 }}>
          Natural Intentions Soap
        </div>
        <div style={{ fontSize: 38, marginTop: 28, opacity: 0.9 }}>
          Handmade natural soaps &amp; personal care
        </div>
      </div>
    ),
    { ...size },
  );
}
