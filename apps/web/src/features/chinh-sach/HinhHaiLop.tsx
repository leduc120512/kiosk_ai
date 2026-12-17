import type { KhoaHinh } from "@kiosk-web/shared/types";
import { cn } from "@/lib/cn";
import { NET_HAI_LOP } from "./net-hai-lop";

/** Biểu tượng hai lớp màu: lớp nền mờ và lớp nét, theo màu chữ. `toi`: đặt trên nền đậm, lớp nền rõ hơn. */
export function HinhHaiLop({ khoa, toi = false, className }: { khoa: KhoaHinh; toi?: boolean; className?: string }) {
  const { nen, net, vien } = NET_HAI_LOP[khoa];
  return (
    <svg viewBox="0 0 256 256" aria-hidden="true" className={cn("size-5 flex-none fill-current", className)}>
      <path d={nen} opacity={toi ? 0.38 : 0.2} />
      <path d={net} className={vien ? "fill-none stroke-current stroke-16 [stroke-linecap:round] [stroke-linejoin:round]" : undefined} />
    </svg>
  );
}

/** Ô vuông xanh nhạt có biểu tượng, cho thẻ và hàng bảng. */
export function OHinh({ khoa, nho = false }: { khoa: KhoaHinh; nho?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid flex-none place-items-center rounded-2xl bg-linear-to-br from-brand-nhat to-white text-brand shadow-sm ring-1 shadow-brand/10 ring-brand-vien/70",
        nho ? "size-10" : "size-12",
      )}
    >
      <HinhHaiLop khoa={khoa} className={nho ? "size-5.5" : "size-6.5"} />
    </span>
  );
}

/** Ô tròn nền đậm có biểu tượng trắng, cho ý chính và các bước. Mặc định xanh, đổi màu bằng className. */
export function OHinhDam({ khoa, className, lopHinh }: { khoa: KhoaHinh; className?: string; lopHinh?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-12 flex-none place-items-center rounded-full bg-linear-to-br from-brand to-brand-dam text-white shadow-lg shadow-brand/25",
        className,
      )}
    >
      <HinhHaiLop khoa={khoa} toi className={cn("size-6.5", lopHinh)} />
    </span>
  );
}
