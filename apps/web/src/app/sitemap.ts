import type { MetadataRoute } from "next";
import { conChoChot } from "@kiosk-ai/shared/utils";
import { duLieu } from "@/lib/du-lieu";
import { napChung } from "@/lib/du-lieu-chung";
import { urlGoc } from "@/lib/seo";

/** sitemap.xml tự sinh: trang tĩnh + mọi giải pháp, bài viết, vị trí tuyển dụng (trừ bài, tin đặt Ẩn khỏi Google), trang chính sách đã chốt. Làm mới cùng nhịp tin tức. */
export const revalidate = 600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [giaiPhap, baiViet, viTri, chinhSach] = await Promise.all([
    duLieu.layDanhSachGiaiPhap(),
    duLieu.layDanhSachBaiViet(),
    duLieu.layViTriTuyenDung(),
    duLieu.layDanhSachChinhSach(),
    napChung(),
  ]);
  const goc = urlGoc();
  const tinh: MetadataRoute.Sitemap = [
    { url: `${goc}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${goc}/giai-phap`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${goc}/ve-chung-toi`, changeFrequency: "yearly", priority: 0.6 },
    { url: `${goc}/tin-tuc`, changeFrequency: "daily", priority: 0.7 },
    { url: `${goc}/tuyen-dung`, changeFrequency: "weekly", priority: 0.6 },
  ];
  return [
    ...tinh,
    ...giaiPhap.map((g) => ({ url: `${goc}/giai-phap/${g.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...baiViet
      .filter((b) => !b.khongIndex)
      .map((b) => ({ url: `${goc}/tin-tuc/${b.slug}`, lastModified: b.ngayDang, priority: 0.6 })),
    ...viTri.filter((v) => !v.khongIndex).map((v) => ({ url: `${goc}/tuyen-dung/${v.id}`, changeFrequency: "weekly" as const, priority: 0.5 })),
    ...chinhSach
      .filter((c) => !conChoChot(c))
      .map((c) => ({ url: `${goc}/${c.slug}`, lastModified: c.capNhat, changeFrequency: "yearly" as const, priority: 0.3 })),
  ];
}
