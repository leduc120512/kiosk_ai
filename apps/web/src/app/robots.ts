import type { MetadataRoute } from "next";
import { napChung } from "@/lib/du-lieu-chung";
import { urlGoc } from "@/lib/seo";

// Địa chỉ gốc sửa được ở quản trị nên phải dựng lại theo nhịp.
export const revalidate = 3600;

export default async function robots(): Promise<MetadataRoute.Robots> {
  await napChung();
  const goc = urlGoc();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/quan-tri"] }],
    sitemap: `${goc}/sitemap.xml`,
    host: goc,
  };
}
