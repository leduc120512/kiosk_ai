import type { Metadata, Viewport } from "next";
import { Google_Sans, Nunito_Sans } from "next/font/google";
import { CAU_HINH_SITE } from "@kiosk-web/shared/data";
import { URL_GOC } from "@/lib/seo";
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

/** Metadata mặc định. Mỗi page ghi đè bằng taoMetadata() (src/lib/seo.ts). */
export const metadata: Metadata = {
  metadataBase: new URL(URL_GOC),
  title: { default: CAU_HINH_SITE.tenDayDu, template: `%s | ${CAU_HINH_SITE.ten}` },
  description: CAU_HINH_SITE.moTa,
  applicationName: CAU_HINH_SITE.ten,
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={CAU_HINH_SITE.ngonNgu} className={`${fontTieuDe.variable} ${fontDoc.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        {/* Ghi data-phong, --phong, data-giam-chuyen-dong lên <html> trước khi vẽ, nên thẻ html cần suppressHydrationWarning. */}
        <script dangerouslySetInnerHTML={{ __html: MA_THU_PHONG }} />
        <script dangerouslySetInnerHTML={{ __html: MA_GIAM_CHUYEN_DONG }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
