import { ImageResponse } from "next/og";

export const alt = "ApnaPick — find local places in Pune";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#4a1036",
        color: "#fff7fb",
        padding: "72px",
      }}
    >
      <div style={{ display: "flex", fontSize: 42, letterSpacing: "-0.04em" }}>
        Apna<span style={{ color: "#f0a8cf" }}>Pick</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div
          style={{
            display: "flex",
            maxWidth: 920,
            fontSize: 76,
            lineHeight: 1.02,
            letterSpacing: "-0.045em",
          }}
        >
          What are you looking for?
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#e9cbdc" }}>
          The dish, the service, the budget. Found nearby.
        </div>
      </div>
    </div>,
    size,
  );
}
