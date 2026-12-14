import type { MetadataRoute } from "next";
import { URL_GOC } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: `${URL_GOC}/sitemap.xml`,
    host: URL_GOC,
  };
}
