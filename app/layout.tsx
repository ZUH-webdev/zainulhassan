import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Analytics from "@/components/Analytics";
import CustomCursor from "@/components/CustomCursor";
import Footer from "@/components/Footer";
import ModalProvider from "@/components/hire/ModalProvider";
import Nav from "@/components/Nav";
import BookCallFab from "@/components/BookCallFab";
import { BRAND } from "@/lib/seo";
import { BIO, SITE, isIndexable } from "@/lib/site";
import "./globals.css";

// All fonts are self-hosted (latin subset downloaded from Google Fonts). Fetching them via
// next/font/google breaks the Vercel Turbopack build with
// "next/font/google queries have exactly one entry", and it removes a network hop from the build.

// Variable font: opsz 12–96, wght 200–800.
const bricolage = localFont({
  src: [{ path: "./fonts/BricolageGrotesque-latin.woff2", weight: "200 800", style: "normal" }],
  display: "swap",
  adjustFontFallback: "Arial",
  fallback: ["system-ui", "sans-serif"],
  variable: "--font-bricolage",
});

// Variable font (wght 100–1000), clamped to the 400–600 range the site was designed with.
const dmSans = localFont({
  src: [{ path: "./fonts/DMSans-latin.woff2", weight: "400 600", style: "normal" }],
  display: "swap",
  adjustFontFallback: "Arial",
  fallback: ["system-ui", "sans-serif"],
  variable: "--font-dm-sans",
});

const jetbrainsMono = localFont({
  src: [
    { path: "./fonts/JetBrainsMono-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/JetBrainsMono-500.woff2", weight: "500", style: "normal" },
  ],
  display: "swap",
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
  variable: "--font-jetbrains",
});

const verification: Metadata["verification"] = {
  google: process.env.GOOGLE_SITE_VERIFICATION || "IuCCjzGIXyIIXwIQL82oV3_9lkj6MADZ9FXWOhbhTjw",
  ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
};

/** Site-wide defaults; every page overrides title/description/canonical/OG via buildMetadata(). */
export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: BRAND, template: `%s | ${BRAND}` },
  description: BIO,
  applicationName: BRAND,
  appleWebApp: { title: BRAND },
  authors: [{ name: SITE.name, url: `${SITE.url}/about` }],
  creator: SITE.name,
  publisher: SITE.name,
  alternates: { types: { "application/rss+xml": `${SITE.url}/feed.xml` } },
  robots: isIndexable
    ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" } }
    : { index: false, follow: false },
  verification,
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${bricolage.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <link rel="me" href={SITE.linkedin} />
        <link rel="me" href={SITE.github} />
      </head>
      <body>
        <div
          style={
            {
              "--ac": "#D4FF3F",
              background: "#0A0B0D",
              color: "#ECEAE4",
              fontFamily: "var(--font-dm-sans),'DM Sans',system-ui,sans-serif",
              fontSize: 17,
              lineHeight: 1.6,
              overflowX: "clip",
            } as React.CSSProperties
          }
        >
          <ModalProvider>
            <Nav />
            {children}
            <Footer />
            <BookCallFab />
          </ModalProvider>
        </div>
        <Analytics />
        <CustomCursor />
      </body>
    </html>
  );
}
