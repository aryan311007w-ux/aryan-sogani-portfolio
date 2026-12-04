import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#141413",
          padding: 18,
          border: "2px solid #3a3934",
        }}
      >
        <div
          style={{
            width: 24,
            height: 24,
            backgroundColor: "#D9481E",
          }}
        />
        <div
          style={{
            fontSize: 82,
            fontWeight: 700,
            color: "#F6F4EF",
            letterSpacing: "-0.04em",
            lineHeight: 1,
          }}
        >
          AS
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
