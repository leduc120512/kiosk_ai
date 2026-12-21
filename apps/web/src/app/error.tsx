"use client";

import { chu } from "@/lib/chu";

/** Trang lỗi chung (bắt lỗi render ở các route con). */
export default function Loi({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="khung grid min-h-[70svh] place-content-center justify-items-center gap-4 text-center">
      <h1 className="text-2xl sm:text-3xl">{chu("Có lỗi xảy ra")}</h1>
      <p className="text-txt">{chu("Trang chưa tải được, bạn thử lại nhé.")}</p>
      <button type="button" onClick={reset} className="font-medium text-brand hover:underline">
        {chu("Thử lại")}
      </button>
    </main>
  );
}
