import Image from "next/image";
import type { BaiViet, MauBia } from "@kiosk-web/shared/types";
import { NetBieuTuong } from "@/components/ui/BieuTuong";
import { NetPhat } from "@/features/video/NetPhat";
import { cn } from "@/lib/cn";

/** Nền ảnh bìa và ô biểu tượng ở giữa. */
const MAU: Record<MauBia, { nen: string; o: string }> = {
  xanh: { nen: "bg-brand", o: "border-white/20 bg-white/12 text-white" },
  toi: { nen: "bg-ink", o: "border-white/20 bg-white/12 text-white" },
  nhat: { nen: "bg-brand-nhat", o: "border-line bg-white text-brand shadow-lg shadow-ink/10" },
  xam: { nen: "border border-line bg-soft", o: "border-line bg-white text-brand shadow-lg shadow-ink/10" },
};

interface BiaBaiProps {
  b: Pick<BaiViet, "anh" | "moTaAnh" | "video" | "bieuTuong" | "mauBia">;
  /** Thuộc tính sizes của ảnh, theo chỗ đặt. */
  sizes: string;
  /** Ô nhỏ (dòng bài ở mobile): biểu tượng nhỏ lại. */
  nho?: boolean;
  /** Ảnh ở màn đầu trang: tải sớm. */
  preload?: boolean;
  /** Không vẽ dấu video lên ảnh (trang bài viết đã có nút bật ở giữa ảnh). */
  anDauVideo?: boolean;
  className?: string;
}

/** Dấu tròn ở góc ảnh cho biết bài có video. Không bấm được: cả thẻ là link vào bài. */
function DauVideo({ nho }: { nho: boolean }) {
  return (
    <span
      className={cn(
        "absolute grid place-items-center rounded-full bg-white/95 text-brand shadow-md shadow-ink/20",
        nho ? "right-1.5 bottom-1.5 size-7 sm:right-3 sm:bottom-3 sm:size-9" : "right-3 bottom-3 size-10 sm:right-4 sm:bottom-4 sm:size-11",
      )}
    >
      <NetPhat className={nho ? "size-3.5 sm:size-4.5" : "size-5"} />
      <span className="sr-only">Bài có video</span>
    </span>
  );
}

/** Ảnh bìa bài viết: có ảnh thì dùng ảnh, chưa có thì nền màu và biểu tượng. */
export function BiaBai({ b, sizes, nho = false, preload = false, anDauVideo = false, className }: BiaBaiProps) {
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
        {b.video && !anDauVideo ? <DauVideo nho={nho} /> : null}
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
