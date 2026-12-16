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
    <div className={cn("mb-6 grid max-w-2xl gap-2 sm:mb-10 sm:gap-2.5", canGiua && "mx-auto text-center", className)} data-aos="fade-up">
      <h2 className="text-2xl leading-tight sm:text-3xl">{tieuDe}</h2>
      {moTa ? <p className="text-[0.9375rem] leading-relaxed text-pretty text-txt sm:text-[1.0625rem]">{moTa}</p> : null}
    </div>
  );
}
