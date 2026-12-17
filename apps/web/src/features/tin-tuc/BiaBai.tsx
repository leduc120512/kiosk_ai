import Image from "next/image";
import type { BaiViet, MauBia } from "@kiosk-web/shared/types";
import { NetBieuTuong } from "@/components/ui/BieuTuong";
import { NutVideo } from "@/features/video/NutVideo";
import { OPhat } from "@/features/video/OPhat";
import { cn } from "@/lib/cn";

/** Nền ảnh bìa và ô biểu tượng ở giữa. */
const MAU: Record<MauBia, { nen: string; o: string }> = {
  xanh: { nen: "bg-brand", o: "border-white/20 bg-white/12 text-white" },
  toi: { nen: "bg-ink", o: "border-white/20 bg-white/12 text-white" },
  nhat: { nen: "bg-brand-nhat", o: "border-line bg-white text-brand shadow-lg shadow-ink/10" },
  xam: { nen: "border border-line bg-soft", o: "border-line bg-white text-brand shadow-lg shadow-ink/10" },
};

interface BiaBaiProps {
  b: Pick<BaiViet, "slug" | "anh" | "moTaAnh" | "video" | "bieuTuong" | "mauBia">;
  /** Thuộc tính sizes của ảnh, theo chỗ đặt. */
  sizes: string;
  /** Ô nhỏ (dòng bài ở mobile): biểu tượng nhỏ lại. */
  nho?: boolean;
  /** Ảnh ở màn đầu trang: tải sớm. */
  preload?: boolean;
  /** Không đặt nút video lên ảnh (trang bài viết tự đặt nút lớn). */
  anNutVideo?: boolean;
  className?: string;
}

/** Đang phát trên mobile: ảnh bìa đổi sang khung vừa khít thanh tên (pt-11) và video 16:9, hết video thì trở lại. */
const LOP_KHI_PHAT = "max-sm:has-data-dang-phat:box-content max-sm:has-data-dang-phat:aspect-video max-sm:has-data-dang-phat:h-auto max-sm:has-data-dang-phat:pt-11";

/** Thẻ chứa ảnh bìa có video: giữ các lớp nổi của video trong thẻ, và thẻ không co lại khi bấm nút của video. */
export const LOP_THE_CO_BIA = "isolate has-data-dang-phat:active:scale-100";

/**
 * Ảnh bìa bài viết: có ảnh thì dùng ảnh, chưa có thì nền màu và biểu tượng.
 * Bài có video: bấm ảnh thì phát ngay tại ảnh, bấm tiêu đề mới sang bài.
 */
export function BiaBai({ b, sizes, nho = false, preload = false, anNutVideo = false, className }: BiaBaiProps) {
  const cho = `bia-${b.slug}`;
  const phanVideo =
    b.video && !anNutVideo ? (
      <>
        <NutVideo video={b.video} tai={cho} kieu="bia" />
        <OPhat ten={cho} coThanh />
      </>
    ) : null;
  if (b.anh) {
    return (
      <div className={cn("relative overflow-hidden bg-line", className, LOP_KHI_PHAT)}>
        <Image
          src={b.anh}
          alt={b.moTaAnh ?? ""}
          fill
          sizes={sizes}
          preload={preload}
          className="object-cover transition-transform duration-600 group-hover:scale-103"
        />
        {phanVideo}
      </div>
    );
  }
  const mau = MAU[b.mauBia];
  return (
    <div className={cn("relative grid place-items-center overflow-hidden", mau.nen, className, LOP_KHI_PHAT)}>
      <span
        className={cn(
          "grid place-items-center border transition-transform duration-400 group-hover:scale-108 group-hover:-rotate-5",
          nho ? "size-11 rounded-xl sm:size-22 sm:rounded-3xl" : "size-22 rounded-3xl",
          mau.o,
        )}
      >
        <NetBieuTuong khoa={b.bieuTuong} className={nho ? "size-5 sm:size-9" : "size-9"} />
      </span>
      {phanVideo}
    </div>
  );
}
