import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const alt = "Privacy Policy for Zain Ul Hassan's website";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return ogImage({ eyebrow: "Legal", title: "Privacy Policy" });
}
