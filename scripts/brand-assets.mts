/**
 * Rebuilds the image files made from other images: `npm run brand:assets`.
 * - public/icons/*.png and app/favicon.ico from app/icon.svg
 * - lib/og/*.jpg (pictures inside the share cards) from public/projects and the portrait
 * Run it after replacing the icon, the portrait or a project screenshot, then commit the results.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";

const svg = readFileSync("app/icon.svg", "utf8");
const icon = (source: string, size: number) =>
  sharp(Buffer.from(source), { density: (72 * size) / 32 }).resize(size, size).png().toBuffer();

mkdirSync("public/icons", { recursive: true });
mkdirSync("lib/og", { recursive: true });

for (const size of [192, 512]) writeFileSync(`public/icons/icon-${size}.png`, await icon(svg, size));
// Android cuts its own shape out of this one, so the black runs to the edges.
writeFileSync("public/icons/icon-maskable-512.png", await icon(svg.replace(' rx="8"', ""), 512));

const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => icon(svg, s)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((s, i) => {
  const at = 6 + 16 * i;
  head[at] = s;
  head[at + 1] = s;
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(pngs[i].length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += pngs[i].length;
});
writeFileSync("app/favicon.ico", Buffer.concat([head, ...pngs]));

/** Which side of each screenshot to keep when it is cropped to the card. */
const shots: Record<string, string> = {
  kova: "left top",
  leadsmind: "right",
  mylivetools: "top",
  velocity: "left",
  sentinel: "left top",
  pulse: "left top",
  flutron: "left",
  "world-teachers-academy": "centre",
};
for (const [slug, position] of Object.entries(shots))
  await sharp(`public/projects/${slug}.webp`)
    .resize(620, 470, { fit: "cover", position })
    .jpeg({ quality: 88 })
    .toFile(`lib/og/${slug}.jpg`);

// The portrait stands on the bottom edge of a light panel.
const person = await sharp("public/zain-headshot.webp").resize({ height: 520 }).toBuffer({ resolveWithObject: true });
const left = Math.round((person.info.width - 440) / 2);
const cut = await sharp(person.data).extract({ left, top: 0, width: 440, height: 520 }).toBuffer();
await sharp({ create: { width: 440, height: 630, channels: 3, background: "#f2f4f2" } })
  .composite([{ input: cut, left: 0, top: 110 }])
  .jpeg({ quality: 90 })
  .toFile("lib/og/portrait.jpg");
