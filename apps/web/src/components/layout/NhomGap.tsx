"use client";

import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Một nhóm ở chân trang. Mobile: gập lại, bấm tên nhóm mới mở. Web: luôn mở, tên nhóm là tiêu đề cột.
 * Nội dung luôn có trong HTML (Google đọc được); lúc gập thì `invisible` để phím Tab không lọt vào link đang ẩn.
 */
export function NhomGap({ tieuDe, children }: { tieuDe: string; children: ReactNode }) {
  const [mo, setMo] = useState(false);
  const id = useId();
  return (
    <div className="border-b border-white/10 sm:border-0">
      <button
        type="button"
        aria-expanded={mo}
        aria-controls={id}
        onClick={() => setMo(!mo)}
        className="flex min-h-13 w-full items-center justify-between gap-4 text-left text-sm font-semibold text-white sm:hidden"
      >
        {tieuDe}
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={cn("size-5 fill-none stroke-white/60 stroke-2 transition-transform duration-300 [stroke-linecap:round] [stroke-linejoin:round]", mo && "rotate-180")}
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {/* Dùng <p> thay heading để không làm rối cây heading của trang. */}
      <p className="mb-4 hidden text-sm font-semibold tracking-[0.12em] text-white uppercase sm:block">{tieuDe}</p>
      <div
        id={id}
        className={cn("grid transition-[grid-template-rows,visibility] duration-300 sm:visible sm:grid-rows-[1fr]", mo ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr]")}
      >
        <div className="overflow-hidden sm:overflow-visible">
          <div className="pb-4 sm:pb-0">{children}</div>
        </div>
      </div>
    </div>
  );
}
