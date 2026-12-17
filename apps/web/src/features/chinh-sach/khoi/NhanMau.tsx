import type { NhanMau as DuLieuNhan } from "@kiosk-web/shared/types";
import { cn } from "@/lib/cn";
import { ChuChinhSach } from "../ChuChinhSach";

const MAU: Record<DuLieuNhan["mau"], string> = {
  xam: "bg-soft text-txt",
  xanh: "bg-brand-nhat text-brand",
  xanhla: "bg-thanh-cong-nhat text-thanh-cong-dam",
};

/** Nhãn bo tròn một dòng: trạng thái, mức hoàn tiền. */
export function NhanMau({ nhan, className }: { nhan: DuLieuNhan; className?: string }) {
  return (
    <span className={cn("inline-block rounded-full px-3 py-1 text-[0.8125rem] leading-normal font-medium whitespace-nowrap", MAU[nhan.mau], className)}>
      <ChuChinhSach chu={nhan.chu} />
    </span>
  );
}
