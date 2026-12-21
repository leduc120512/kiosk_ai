import type { MetadataRoute } from "next";
import { laySite } from "@kiosk-ai/shared/utils";
import { napChung } from "@/lib/du-lieu-chung";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  await napChung();
  const site = laySite();
  return {
    name: site.tenDayDu,
    short_name: site.ten,
    description: site.moTa,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    lang: site.ngonNgu,
    // Ảnh nằm ở src/app (icon.png, apple-icon.png): Next tự phục vụ và tự gắn <link rel="icon">.
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
