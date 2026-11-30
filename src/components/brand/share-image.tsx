import { ImageResponse } from "next/og";
import { MARK_PATH } from "./brand-mark";

export const shareSize = { width: 1200, height: 630 };
export const shareContentType = "image/png";

export function shareImage(title: string, eyebrow: string) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#fafaf7",
        color: "#0b1320",
        padding: 72,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 20,
          fontSize: 34,
          fontWeight: 700,
        }}
      >
        <svg
          aria-hidden="true"
          width="66"
          height="46"
          viewBox="0 0 596 410"
          fill="#0b1320"
        >
          <path d={MARK_PATH} />
        </svg>
        MallaHub
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <span
          style={{
            color: "#8a5a00",
            fontSize: 24,
            letterSpacing: 3,
            textTransform: "uppercase",
          }}
        >
          {eyebrow}
        </span>
        <div style={{ fontSize: 62, fontWeight: 700, lineHeight: 1.12 }}>
          {title}
        </div>
      </div>
      <div style={{ width: 180, height: 10, background: "#e9a80f" }} />
    </div>,
    shareSize,
  );
}
