"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";

interface HopThoaiProps {
  mo: boolean;
  tat: () => void;
  /** id của tiêu đề bên trong hộp. */
  idTieuDe: string;
  children: ReactNode;
  className?: string;
  /** Lớp cho phần bọc nội dung, vd bỏ lề để video chạm mép hộp. */
  lopNoiDung?: string;
}

/** Hộp thoại dùng <dialog> có sẵn: khoá focus, Esc hoặc bấm nền để đóng. Đóng thì gỡ nội dung bên trong. */
export function HopThoai({ mo, tat, idTieuDe, children, className, lopNoiDung }: HopThoaiProps) {
  const hop = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = hop.current;
    if (!d) return;
    if (mo && !d.open) d.showModal();
    if (!mo && d.open) d.close();
  }, [mo]);

  return (
    <dialog
      ref={hop}
      aria-labelledby={idTieuDe}
      onClose={tat}
      onClick={(e) => e.target === hop.current && tat()}
      className={cn(
        "hop-hien m-auto max-h-[calc(100svh-2rem)] w-[min(39rem,calc(100%-2rem))] overflow-auto rounded-3xl p-0 shadow-2xl backdrop:bg-ink/50",
        className,
      )}
    >
      {mo ? (
        <div className={cn("relative px-5 pt-8 pb-6 sm:px-8 sm:pt-9 sm:pb-8", lopNoiDung)}>
          <button
            type="button"
            onClick={tat}
            aria-label={chu("Đóng")}
            className="absolute top-3.5 right-3.5 z-1 grid size-10 place-items-center rounded-full text-mute transition hover:bg-soft hover:text-ink"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-none stroke-current stroke-2 [stroke-linecap:round]">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
          {children}
        </div>
      ) : null}
    </dialog>
  );
}
