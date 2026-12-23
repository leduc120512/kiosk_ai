"use client";

import { useEffect, useRef } from "react";

/**
 * Hộp nổi dưới một nút (dùng thẻ `details` nên chưa tải JS vẫn mở được).
 * Có JS thì bấm ra ngoài hoặc nhấn Esc là đóng, như bảng thả xuống ở ERP.
 */
export function HopNoi({ nut, nhan, khiMo, rong = "w-[min(28rem,calc(100vw-2rem))]", children }: { nut: React.ReactNode; /** Tên nút khi nút chỉ có biểu tượng. */ nhan?: string; khiMo?: () => void; rong?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const dong = (e: Event) => {
      const el = ref.current;
      if (!el?.open) return;
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !el.contains(e.target as Node)) el.open = false;
    };
    document.addEventListener("pointerdown", dong);
    document.addEventListener("keydown", dong);
    return () => {
      document.removeEventListener("pointerdown", dong);
      document.removeEventListener("keydown", dong);
    };
  }, []);
  return (
    <details ref={ref} onToggle={(e) => e.currentTarget.open && khiMo?.()} className="group relative">
      <summary aria-label={nhan} className="list-none [&::-webkit-details-marker]:hidden">
        {nut}
      </summary>
      <div className={`absolute right-0 z-30 mt-2 ${rong} rounded-xl border border-line bg-the p-4 text-sm shadow-the-noi`}>{children}</div>
    </details>
  );
}
