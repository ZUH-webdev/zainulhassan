import { ImageResponse } from "next/og";
import { MARK } from "@/lib/mark";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** The mark from app/icon.svg, edge to edge: phones round the corners themselves. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0a0a0a" }}>
        <svg width="150" height="150" viewBox="0 0 32 32">
          <path d={MARK} fill="#fff" />
        </svg>
      </div>
    ),
    size,
  );
}
