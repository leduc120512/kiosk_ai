import type { Metadata, Viewport } from "next";
import { Google_Sans, Nunito_Sans } from "next/font/google";
import { laySite } from "@kiosk-ai/shared/utils";
import { URL_GOC } from "@/lib/seo";
import { maNapChung, napChung } from "@/lib/du-lieu-chung";
import { MA_GIAM_CHUYEN_DONG } from "@/lib/chuyen-dong";
import { MA_THU_PHONG } from "@/lib/thu-phong";
import "@/styles/globals.css";

// Font tự host qua next/font: không gọi Google lúc chạy, không nháy chữ.
// Hai font, đều bản variable (không khai weight): một tệp mỗi bộ chữ, đủ mọi độ đậm.
// Google Sans: tiêu đề, nút, menu, nhãn (`font-tieu-de`). Nunito Sans: chữ đọc, là font mặc định (`font-sans`).
const fontTieuDe = Google_Sans({
  subsets: ["vietnamese", "latin"],
  display: "swap",
  // Next chưa có số đo của Google Sans nên không tự tạo được font dự phòng khớp cỡ; tắt hẳn để build không cảnh báo.
  adjustFontFallback: false,
  variable: "--font-google-sans",
});

const fontDoc = Nunito_Sans({
  subsets: ["vietnamese", "latin"],
  display: "swap",
  variable: "--font-nunito-sans",
});

/** Metadata mặc định (tên, mô tả sửa ở quản trị > Thông tin chung). Mỗi page ghi đè bằng taoMetadata() (src/lib/seo.ts). */
export async function generateMetadata(): Promise<Metadata> {
  await napChung();
  const site = laySite();
  return {
    metadataBase: new URL(URL_GOC),
    title: { default: site.tenDayDu, template: `%s | ${site.ten}` },
    description: site.moTa,
    applicationName: site.ten,
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Chữ đã sửa và thông tin chung từ backend: máy chủ đặt ngay, trình duyệt nhận qua thẻ script đầu <head>.
  const chung = await napChung();
  return (
    <html lang={laySite().ngonNgu} className={`${fontTieuDe.variable} ${fontDoc.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: maNapChung(chung) }} />
        {/* Ghi data-phong, --phong, data-giam-chuyen-dong lên <html> trước khi vẽ, nên thẻ html cần suppressHydrationWarning. */}
        <script dangerouslySetInnerHTML={{ __html: MA_THU_PHONG }} />
        <script dangerouslySetInnerHTML={{ __html: MA_GIAM_CHUYEN_DONG }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
