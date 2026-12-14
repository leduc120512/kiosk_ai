import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface TieuDeKhoiProps {
  tieuDe: ReactNode;
  moTa?: ReactNode;
  canGiua?: boolean;
  className?: string;
}

/** Tiêu đề một khối (h2) + đoạn mô tả. */
export function TieuDeKhoi({ tieuDe, moTa, canGiua = true, className }: TieuDeKhoiProps) {
  return (
    <div className={cn("mb-8 grid max-w-2xl gap-2.5 md:mb-10", canGiua && "mx-auto text-center", className)} data-aos="fade-up">
      <h2 className="text-[1.75rem] leading-tight md:text-[2.25rem]">{tieuDe}</h2>
      {moTa ? <p className="text-[1.0625rem] leading-relaxed text-txt">{moTa}</p> : null}
    </div>
  );
}
