import type { Metadata } from "next";
import { CAU_HINH_SITE } from "@kiosk-ai/shared/data";
import { laySite } from "@kiosk-ai/shared/utils";

export const URL_GOC = (process.env.NEXT_PUBLIC_URL_GOC ?? CAU_HINH_SITE.urlGoc).replace(/\/$/, "");

interface ThamSoMetadata {
  /** Tiêu đề trang, template tự thêm " | Kiosk AI". Nên 50 đến 60 ký tự. */
  tieuDe: string;
  /** Mô tả, nên 120 đến 160 ký tự. */
  moTa: string;
  /** Đường dẫn bắt đầu bằng "/", dùng làm canonical. */
  duongDan: string;
  /** Ảnh OG .webp trong public, mặc định /images/og-mac-dinh.webp. */
  anh?: string;
  /** true: trang không cho máy tìm kiếm lập chỉ mục (quản trị, trang lỗi). */
  khongIndex?: boolean;
  kieu?: "website" | "article";
}

/** Dựng metadata chuẩn SEO cho MỌI page: title, description, canonical, OG, Twitter, robots. */
export function taoMetadata({
  tieuDe,
  moTa,
  duongDan,
  anh = "/images/og-mac-dinh.webp",
  khongIndex = false,
  kieu = "website",
}: ThamSoMetadata): Metadata {
  return {
    title: tieuDe,
    description: moTa,
    alternates: { canonical: duongDan },
    openGraph: {
      type: kieu,
      locale: "vi_VN",
      siteName: laySite().ten,
      title: tieuDe,
      description: moTa,
      url: duongDan,
      images: [{ url: anh, width: 1200, height: 630, type: "image/webp" }],
    },
    twitter: { card: "summary_large_image", title: tieuDe, description: moTa, images: [anh] },
    robots: khongIndex ? { index: false, follow: false } : { index: true, follow: true },
  };
}
