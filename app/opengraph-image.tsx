import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const alt = "Zain Ul Hassan, Senior Full Stack Developer (AI SaaS)";
export const size = ogSize;
export const contentType = ogContentType;

export default function OpengraphImage() {
  return ogImage({ eyebrow: "AI SaaS", title: "I build AI SaaS products that ship." });
}
