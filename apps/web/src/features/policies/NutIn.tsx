"use client";

import { chu } from "@/lib/chu";

/** Nút mở hộp in của trình duyệt (in giấy hoặc lưu PDF). Điện thoại ẩn. Kiểu bản in: cuối globals.css. */
export function NutIn() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="hidden min-h-9 items-center gap-2 rounded-full border border-white/30 px-4 font-medium text-white transition hover:bg-white/10 active:scale-[0.97] sm:inline-flex print:hidden"
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]">
        <path d="M7 8V3h10v5M7 17H4v-7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v7h-3M7 14h10v7H7z" />
      </svg>
      {chu("In hoặc lưu PDF")}
    </button>
  );
}
