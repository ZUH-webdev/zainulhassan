import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

/** The image generator reads neither woff2 nor variable fonts, so these are single weights of the site's own two fonts. */
const font = (file: string) => readFile(join(process.cwd(), "app", "fonts", file));

/** Shared 1200x630 share card: white, with the mark and name from the header and the page title set large. */
export async function ogImage({ eyebrow, title }: { eyebrow: string; title: string }) {
  const [display, text] = await Promise.all([font("BricolageGrotesque-600.woff"), font("DMSans-500.woff")]);
  const size = title.length > 70 ? 74 : title.length > 45 ? 88 : title.length > 12 ? 108 : 190;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background: "#ffffff",
          color: "#0a0a0a",
          fontFamily: "DM Sans",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: "Bricolage", fontSize: 38, letterSpacing: "-0.03em" }}>
            <svg width="60" height="60" viewBox="0 0 32 32">
              <rect width="32" height="32" rx="8" fill="#0a0a0a" />
              <path d="M7 7h18v4.6L14 20.4h11V25H7v-4.6L18 11.6H7z" fill="#ffffff" />
            </svg>
            Zain Ul Hassan
          </div>
          <div style={{ display: "flex", padding: "12px 28px", borderRadius: 99, background: "#0a0a0a", color: "#ffffff", fontSize: 26 }}>{eyebrow}</div>
        </div>
        <div style={{ display: "flex", fontFamily: "Bricolage", fontSize: size, lineHeight: 0.98, letterSpacing: "-0.05em" }}>{title}</div>
        <div style={{ display: "flex", fontSize: 28, color: "#565957" }}>Senior full stack developer building AI-powered SaaS</div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Bricolage", data: display, weight: 600, style: "normal" },
        { name: "DM Sans", data: text, weight: 500, style: "normal" },
      ],
    },
  );
}
