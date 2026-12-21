import Link from "next/link";
import type { Metadata } from "next";
import { chu } from "@/lib/chu";
import { napChung } from "@/lib/du-lieu-chung";

export async function generateMetadata(): Promise<Metadata> {
  await napChung();
  return {
    title: chu("Không tìm thấy trang"),
    robots: { index: false, follow: false },
  };
}

export default async function KhongTimThay() {
  await napChung();
  return (
    <main className="khung grid min-h-[70svh] place-content-center justify-items-center gap-4 text-center">
      <p className="text-sm font-semibold text-brand">404</p>
      <h1 className="text-2xl sm:text-3xl">{chu("Không tìm thấy trang")}</h1>
      <p className="text-txt">{chu("Trang bạn tìm không có hoặc đã được chuyển đi.")}</p>
      <Link href="/" className="font-medium text-brand hover:underline">{chu("Về trang chủ")}</Link>
    </main>
  );
}
