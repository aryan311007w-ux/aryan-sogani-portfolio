import { ImageResponse } from "next/og";

export const alt =
  "ARYAN SOGANI // PORTFOLIO — Full-Stack Developer & Competitive Programmer";
export const size = {
  width: 1200,
  height: 630,
};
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
          justifyContent: "space-between",
          backgroundColor: "#F6F4EF",
          color: "#141413",
          padding: "56px 64px",
          border: "2px solid #D8D3C8",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #D8D3C8",
            paddingBottom: "24px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div
              style={{
                width: 14,
                height: 14,
                backgroundColor: "#D9481E",
              }}
            />
            <div
              style={{
                fontSize: 20,
                fontWeight: 600,
                letterSpacing: "0.14em",
                color: "#141413",
              }}
            >
              ARYAN SOGANI // PORTFOLIO
            </div>
          </div>
          <div
            style={{
              fontSize: 18,
              color: "#52524E",
              letterSpacing: "0.08em",
            }}
          >
            IIIT PUNE · B.TECH ECE (2025–2029)
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: 22,
              fontWeight: 600,
              letterSpacing: "0.12em",
              color: "#B5340D",
              textTransform: "uppercase",
            }}
          >
            FULL-STACK DEVELOPER &amp; COMPETITIVE PROGRAMMER
          </div>
          <div
            style={{
              fontSize: 64,
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              color: "#141413",
              maxWidth: "980px",
            }}
          >
            Engineering ideas into thoughtful digital products.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderTop: "1px solid #D8D3C8",
            paddingTop: "22px",
            fontSize: 18,
            color: "#52524E",
          }}
        >
          <div style={{ display: "flex", gap: "28px" }}>
            <span>Full-Stack Case Studies</span>
            <span>·</span>
            <span>Live DSA Telemetry</span>
            <span>·</span>
            <span>Engineering Journey Map</span>
          </div>
          <div style={{ color: "#141413", fontWeight: 600 }}>
            Pune, Maharashtra, India
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
