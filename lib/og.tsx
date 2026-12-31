/* eslint-disable @next/next/no-img-element -- these are drawn into a PNG, not rendered on a page */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { MARK } from "@/lib/mark";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

/** The image generator reads neither woff2 nor variable fonts, so these are single weights of the site's own two fonts. */
const font = (file: string) => readFile(join(process.cwd(), "app", "fonts", file));

/** Pictures sized for the card by scripts/brand-assets.mts: the portrait, or a project screenshot named by its slug. */
const picture = async (name: string) => {
  const data = await readFile(join(process.cwd(), "lib", "og", `${name}.jpg`));
  return `data:image/jpeg;base64,${data.toString("base64")}`;
};

const PORTRAIT = { width: 440, height: 630 };
const SHOT = { width: 620, height: 470 };

type Card = {
  eyebrow: string;
  title: string;
  /** "portrait" for pages about me, a project slug for case studies. Left out, the title takes the full width. */
  image?: string;
};

function titleSize(length: number, image?: string) {
  if (!image) return length > 70 ? 74 : length > 45 ? 88 : length > 12 ? 108 : 190;
  if (image === "portrait") return length > 40 ? 76 : 92;
  return length > 50 ? 52 : length > 28 ? 60 : 72;
}

/** Shared 1200x630 share card: white, with the mark and name from the header, the page title set large and an optional picture. */
export async function ogImage({ eyebrow, title, image }: Card) {
  const [display, text, src] = await Promise.all([
    font("BricolageGrotesque-600.woff"),
    font("DMSans-500.woff"),
    image ? picture(image) : undefined,
  ]);
  const portrait = image === "portrait";
  const pill = (
    <div style={{ display: "flex", padding: "12px 28px", borderRadius: 99, background: "#0a0a0a", color: "#ffffff", fontSize: 26 }}>{eyebrow}</div>
  );
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", position: "relative", background: "#ffffff", color: "#0a0a0a", fontFamily: "DM Sans" }}>
        <div
          style={{
            width: !image ? 1200 : portrait ? 760 : 580,
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            alignItems: "stretch",
            padding: image ? "64px 32px 64px 72px" : "64px 72px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20, fontFamily: "Bricolage", fontSize: 38, letterSpacing: "-0.03em" }}>
              <svg width="60" height="60" viewBox="0 0 32 32">
                <rect width="32" height="32" rx="8" fill="#0a0a0a" />
                <path d={MARK} fill="#ffffff" />
              </svg>
              Zain Ul Hassan
            </div>
            {!image && pill}
          </div>
          <div style={{ display: "flex", fontFamily: "Bricolage", fontSize: titleSize(title.length, image), lineHeight: 1, letterSpacing: "-0.05em" }}>{title}</div>
          {image && !portrait ? (
            <div style={{ display: "flex" }}>{pill}</div>
          ) : (
            <div style={{ display: "flex", fontSize: portrait ? 25 : 28, color: "#565957" }}>Senior full stack developer building AI-powered SaaS</div>
          )}
        </div>
        {src && portrait && <img src={src} alt="" {...PORTRAIT} style={{ position: "absolute", right: 0, top: 0 }} />}
        {src && !portrait && (
          <div
            style={{
              display: "flex",
              position: "absolute",
              left: 600,
              top: 80,
              ...SHOT,
              overflow: "hidden",
              borderRadius: "24px 0 0 24px",
              border: "1px solid #e6e7e6",
            }}
          >
            <img src={src} alt="" {...SHOT} />
          </div>
        )}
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
