import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Không tìm thấy trang",
  robots: { index: false, follow: false },
};

export default function KhongTimThay() {
  return (
    <main className="khung grid min-h-[70svh] place-content-center justify-items-center gap-4 text-center">
      <p className="text-sm font-semibold text-brand">404</p>
      <h1 className="text-2xl sm:text-3xl">Không tìm thấy trang</h1>
      <p className="text-txt">Trang bạn tìm không có hoặc đã được chuyển đi.</p>
      <Link href="/" className="font-medium text-brand hover:underline">Về trang chủ</Link>
    </main>
  );
}
