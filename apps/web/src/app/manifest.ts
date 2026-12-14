import type { MetadataRoute } from "next";
import { CAU_HINH_SITE } from "@kiosk-web/shared/data";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: CAU_HINH_SITE.tenDayDu,
    short_name: CAU_HINH_SITE.ten,
    description: CAU_HINH_SITE.moTa,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    lang: CAU_HINH_SITE.ngonNgu,
    // Ảnh nằm ở src/app (icon.png, apple-icon.png): Next tự phục vụ và tự gắn <link rel="icon">.
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
