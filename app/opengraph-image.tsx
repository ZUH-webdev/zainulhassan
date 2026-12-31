import { ogContentType, ogImage, ogSize } from "@/lib/og";

export const alt = "Zain Ul Hassan, Senior Full Stack Developer (AI SaaS), with a portrait";
export const size = ogSize;
export const contentType = ogContentType;

export default function OpengraphImage() {
  return ogImage({ eyebrow: "AI SaaS", title: "From idea to revenue. I engineer the entire product.", image: "portrait" });
}
