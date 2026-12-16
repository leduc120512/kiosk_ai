import Image from "next/image";
import type { BaiViet, MauBia } from "@kiosk-web/shared/types";
import { NetBieuTuong } from "@/components/ui/BieuTuong";
import { cn } from "@/lib/cn";

/** Nền ảnh bìa và ô biểu tượng ở giữa. */
const MAU: Record<MauBia, { nen: string; o: string }> = {
  xanh: { nen: "bg-brand", o: "border-white/20 bg-white/12 text-white" },
  toi: { nen: "bg-ink", o: "border-white/20 bg-white/12 text-white" },
  nhat: { nen: "bg-brand-nhat", o: "border-line bg-white text-brand shadow-lg shadow-ink/10" },
  xam: { nen: "border border-line bg-soft", o: "border-line bg-white text-brand shadow-lg shadow-ink/10" },
};

interface BiaBaiProps {
  b: Pick<BaiViet, "anh" | "moTaAnh" | "bieuTuong" | "mauBia">;
  /** Thuộc tính sizes của ảnh, theo chỗ đặt. */
  sizes: string;
  /** Ô nhỏ (dòng bài ở mobile): biểu tượng nhỏ lại. */
  nho?: boolean;
  /** Ảnh ở màn đầu trang: tải sớm. */
  preload?: boolean;
  className?: string;
}

/** Ảnh bìa bài viết: có ảnh thì dùng ảnh, chưa có thì nền màu và biểu tượng. */
export function BiaBai({ b, sizes, nho = false, preload = false, className }: BiaBaiProps) {
  if (b.anh) {
    return (
      <div className={cn("relative overflow-hidden bg-line", className)}>
        <Image
          src={b.anh}
          alt={b.moTaAnh ?? ""}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover transition-transform duration-600 group-hover:scale-103"
        />
      </div>
    );
  }
  const mau = MAU[b.mauBia];
  return (
    <div aria-hidden="true" className={cn("grid place-items-center overflow-hidden", mau.nen, className)}>
      <span
        className={cn(
          "grid place-items-center border transition-transform duration-400 group-hover:scale-108 group-hover:-rotate-5",
          nho ? "size-11 rounded-xl sm:size-22 sm:rounded-3xl" : "size-22 rounded-3xl",
          mau.o,
        )}
      >
        <NetBieuTuong khoa={b.bieuTuong} className={nho ? "size-5 sm:size-9" : "size-9"} />
      </span>
    </div>
  );
}
