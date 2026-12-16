"use client";

import { useId, useState } from "react";
import type { CauHoi } from "@kiosk-web/shared/types";
import { cn } from "@/lib/cn";

/**
 * Danh sách câu hỏi dạng accordion: mở câu này thì đóng câu khác. Kiểu danh sách kẻ mảnh, không thẻ, không ô màu.
 * Câu trả lời trượt xuống bằng grid-rows 0fr -> 1fr (mượt, không cần đo chiều cao).
 * Nội dung trả lời luôn có trong HTML (chỉ ẩn bằng chiều cao) nên Google vẫn đọc được.
 */
export function DanhSachCauHoi({ ds }: { ds: CauHoi[] }) {
  const [mo, setMo] = useState<string | null>(ds[0]?.id ?? null);
  const goc = useId();

  return (
    <ul className="border-b border-line">
      {ds.map((c, i) => {
        const dangMo = mo === c.id;
        const idNut = `${goc}-hoi-${c.id}`;
        const idDap = `${goc}-dap-${c.id}`;
        return (
          // AOS gắn class lên thẻ có data-aos: thẻ đó giữ className cố định, class đổi theo trạng thái để ở thẻ con,
          // nếu không React viết lại className sẽ xoá class của AOS và thẻ bị ẩn.
          <li key={c.id} data-aos="fade-up" data-aos-delay={i * 60} className="border-t border-line">
            <h3 className="text-base">
              <button
                id={idNut}
                type="button"
                aria-expanded={dangMo}
                aria-controls={idDap}
                onClick={() => setMo(dangMo ? null : c.id)}
                className="group flex w-full items-baseline gap-3 py-4 text-left font-medium sm:gap-6 sm:py-6"
              >
                <span
                  className={cn("w-6 flex-none text-sm tabular-nums transition-colors duration-300", dangMo ? "text-brand" : "text-mute")}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex-1 text-ink transition-colors duration-300 group-hover:text-brand">{c.hoi}</span>
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className={cn(
                    "size-5 flex-none self-center fill-none stroke-current stroke-[1.5] [stroke-linecap:round] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)]",
                    dangMo ? "rotate-45 text-ink" : "text-mute",
                  )}
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </button>
            </h3>
            <div
              id={idDap}
              role="region"
              aria-labelledby={idNut}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(.22,1,.36,1)]",
                dangMo ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden" inert={!dangMo}>
                <p
                  className={cn(
                    "max-w-[60ch] pr-8 pb-4 pl-9 text-sm leading-relaxed text-txt transition-transform duration-500 sm:pb-6 sm:pl-12 sm:text-base",
                    dangMo ? "translate-y-0" : "-translate-y-2",
                  )}
                >
                  {c.dap}
                </p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
