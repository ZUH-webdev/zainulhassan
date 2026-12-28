import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** The mark from app/icon.svg, edge to edge: phones round the corners themselves. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0a0a0a" }}>
        <svg width="150" height="150" viewBox="0 0 32 32">
          <path d="M7 7h18v4.6L14 20.4h11V25H7v-4.6L18 11.6H7z" fill="#fff" />
        </svg>
      </div>
    ),
    size,
  );
}
