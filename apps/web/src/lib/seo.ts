import type { Metadata } from "next";
import { CAU_HINH_SITE } from "@kiosk-ai/shared/data";
import { chonUrlGoc, laySite } from "@kiosk-ai/shared/utils";

/** Tên miền chính của project trên Vercel (Vercel tự điền, không có "https://"). Chỗ dựa cuối khi chưa khai gì. */
const TEN_MIEN_VERCEL = process.env.VERCEL_PROJECT_PRODUCTION_URL;

/**
 * Địa chỉ gốc của web cho canonical, sitemap, robots, link chia sẻ. Gọi SAU `await napChung()`.
 * Lấy ô "Địa chỉ web" đã xuất bản ở quản trị; ô đó trống hoặc còn là địa chỉ nội bộ (localhost) thì về NEXT_PUBLIC_SITE_URL.
 * NEXT_PUBLIC_URL_GOC là tên cũ của biến này, vẫn nhận.
 */
export function urlGoc(): string {
  return chonUrlGoc(
    laySite().urlGoc,
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.NEXT_PUBLIC_URL_GOC,
    TEN_MIEN_VERCEL ? `https://${TEN_MIEN_VERCEL}` : "",
    CAU_HINH_SITE.urlGoc,
  );
}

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
