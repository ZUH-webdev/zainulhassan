import { leadsmind } from "@/content/work/leadsmind";
import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const alt = `Title card reading "${leadsmind.title}", with a picture of the project`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ eyebrow: "Case study", title: leadsmind.title, image: leadsmind.slug });
}
