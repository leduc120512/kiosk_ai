import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import { CAU_HINH_SITE } from "@kiosk-web/shared/data";
import { URL_GOC } from "@/lib/seo";
import "@/styles/globals.css";

// Font tự host qua next/font: không gọi Google lúc chạy, không nháy chữ.
const font = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  // Không tải 700: tiêu đề chỉ dùng 600, chữ đậm hơn tự lấy 600. Mỗi độ đậm thêm 3 tệp font (khoảng 25KB).
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-be-vietnam",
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
    <html lang={CAU_HINH_SITE.ngonNgu} className={font.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
