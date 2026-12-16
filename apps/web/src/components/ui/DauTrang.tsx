import type { ReactNode } from "react";
import { GsapHienDan } from "@/components/motion/GsapHienDan";
import { cn } from "@/lib/cn";
import { DuongDan, type MucDuongDan } from "./DuongDan";
import { TieuDeTrang } from "./TieuDeTrang";

interface DauTrangProps {
  duongDan: MucDuongDan[];
  /** Nội dung h1 của trang. */
  tieuDe: ReactNode;
  moTa: ReactNode;
  /** Nhãn nhỏ ngay trên h1. */
  nhan?: ReactNode;
  /** Nút, cam kết dưới đoạn mô tả. */
  children?: ReactNode;
  /** Cột bên phải (desktop), nằm dưới phần chữ ở mobile. Không có thì chữ căn giữa ở desktop. */
  ben?: ReactNode;
  className?: string;
}

/** Phần đầu của trang con: đường dẫn, h1, mô tả. Mobile luôn căn trái. */
export function DauTrang({ duongDan, tieuDe, moTa, nhan, children, ben, className }: DauTrangProps) {
  return (
    <section className={cn("xen-ke overflow-hidden", className)}>
      <div className={cn("khung pt-6 pb-4 sm:pt-12 sm:pb-16", ben != null && "grid items-center gap-8 sm:grid-cols-2 sm:gap-16")}>
        <GsapHienDan
          boChon=":scope > *"
          className={cn("grid justify-items-start gap-3 sm:gap-5", !ben && "sm:justify-items-center sm:text-center")}
        >
          <DuongDan ds={duongDan} />
          {nhan}
          <TieuDeTrang className={ben ? "sm:max-w-[20ch]" : "sm:max-w-[24ch]"}>{tieuDe}</TieuDeTrang>
          <p className="max-w-[62ch] text-[0.9375rem] text-pretty leading-relaxed text-txt sm:text-[1.0625rem]">{moTa}</p>
          {children}
        </GsapHienDan>
        {ben}
      </div>
    </section>
  );
}
