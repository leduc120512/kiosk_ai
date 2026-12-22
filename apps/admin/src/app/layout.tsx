import type { Metadata } from "next";
import { Google_Sans } from "next/font/google";
import { KichBanDau } from "@/components/layout/KichBanDau";
import "@/styles/globals.css";

// Font Google Sans như web khách, tự host qua next/font (không gọi Google lúc chạy).
// Next chưa có số đo của Google Sans nên không tạo được font dự phòng khớp cỡ; tắt để build không cảnh báo (như web khách).
const googleSans = Google_Sans({ subsets: ["latin", "vietnamese"], variable: "--font-google-sans", display: "swap", adjustFontFallback: false });

export const metadata: Metadata = {
  title: { default: "Quản lý website · Kiosk AI", template: "%s · Quản lý website" },
  robots: { index: false, follow: false },
};

// Trang quản trị luôn đọc dữ liệu mới nhất.
export const dynamic = "force-dynamic";

// Chạy trước khi vẽ: lấy chế độ sáng tối, trạng thái thu cột đã lưu, tránh nháy.
const KICH_BAN_DAU = `try{var h=document.documentElement;if(localStorage.getItem('ldp-theme')==='dark')h.classList.add('dark');if(localStorage.getItem('ldp-an-cot')==='1')h.setAttribute('data-an-cot','')}catch(e){}`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className={googleSans.variable} suppressHydrationWarning>
      <head>
        <KichBanDau html={KICH_BAN_DAU} />
      </head>
      <body>{children}</body>
    </html>
  );
}
