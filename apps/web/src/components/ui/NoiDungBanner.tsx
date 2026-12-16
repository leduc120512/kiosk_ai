import type { ReactNode } from "react";
import { GsapHienDan } from "@/components/motion/GsapHienDan";
import { cn } from "@/lib/cn";
import { AnhTheoMan } from "./AnhTheoMan";
import { DuongDan, type MucDuongDan } from "./DuongDan";
import { TieuDeTrang } from "./TieuDeTrang";

/** Lớp cho section bọc ngoài NoiDungBanner, tự thêm chiều cao tối thiểu. */
export const LOP_BANNER = "relative isolate flex flex-col bg-ink text-white";

interface NoiDungBannerProps {
  /** Ảnh nền .webp trong public/images cho web (từ 640px), nên rộng từ 1400px. */
  anh: string;
  /**
   * Ảnh riêng cho mobile (dưới 640px), khung dọc, vd "/images/banner-tin-tuc-mobile.webp"; tỉ lệ từng banner ở docs/ANH.md.
   * Cùng nội dung nên dùng chung `moTaAnh`. Thiếu thì mobile dùng `anh` (cắt giữa ảnh).
   */
  anhMobile?: string;
  moTaAnh: string;
  /** Điểm giữ lại khi ảnh bị cắt, vd "object-[50%_55%]". */
  lopAnh?: string;
  /** Desktop: ảnh chỉ nằm nửa phải rồi tan vào nền tối, hợp với ảnh nhỏ hơn 1400px. Mobile vẫn phủ cả banner. */
  anhBenPhai?: boolean;
  duongDan: MucDuongDan[];
  /** Nội dung h1 của trang. */
  tieuDe: ReactNode;
  moTa: string;
  /** Nhãn nhỏ ngay trên h1. */
  nhan?: ReactNode;
  lopTieuDe?: string;
  /** Các nút ngay dưới mô tả. */
  nut?: ReactNode;
  /** Phần nằm dưới mô tả, vẫn trên nền ảnh. */
  children?: ReactNode;
  /** Cột bên phải chữ ở desktop (vd hình minh hoạ trên thẻ trắng), nằm dưới chữ ở mobile. Chữ trong cột này màu ink. */
  ben?: ReactNode;
}

/** Ảnh nền phủ tối, đường dẫn, h1 và mô tả của banner đầu trang. Đặt trong section có LOP_BANNER. */
export function NoiDungBanner({ anh, anhMobile, moTaAnh, lopAnh, anhBenPhai = false, duongDan, tieuDe, moTa, nhan, lopTieuDe, nut, children, ben }: NoiDungBannerProps) {
  const chu = (
    <GsapHienDan boChon=":scope > *" className={cn("grid gap-4 sm:gap-5", ben ? "content-center" : "my-auto pt-6")}>
      {nhan ? <div className="justify-self-start">{nhan}</div> : null}
      <TieuDeTrang className={cn(lopTieuDe, "leading-[1.15] text-balance sm:leading-[1.15]")}>{tieuDe}</TieuDeTrang>
      <p className="max-w-[54ch] text-[0.9375rem] leading-relaxed text-pretty text-white/85 sm:text-lg">{moTa}</p>
      {nut ? <div className="mt-1.5 flex flex-wrap gap-2 sm:mt-2 sm:gap-2.5">{nut}</div> : null}
    </GsapHienDan>
  );
  return (
    <>
      {/* Phủ tối cho chữ dễ đọc: mobile đều cả ảnh, desktop đậm bên trái rồi nhạt dần để lộ ảnh. */}
      <div className={cn("absolute inset-y-0 right-0 -z-1 w-full", anhBenPhai && "sm:w-3/5")}>
        <AnhTheoMan anh={anh} anhMobile={anhMobile} alt={moTaAnh} sizesWeb={anhBenPhai ? "60vw" : "100vw"} uuTien className={cn("object-cover", lopAnh)} />
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 bg-ink/70 sm:bg-transparent sm:bg-linear-to-r",
            anhBenPhai ? "sm:from-ink sm:via-ink/45 sm:to-ink/10" : "sm:from-ink/90 sm:via-ink/65 sm:to-ink/30",
          )}
        />
        {anhBenPhai ? <div aria-hidden="true" className="absolute inset-x-0 bottom-0 hidden h-2/3 bg-linear-to-t from-ink to-transparent sm:block" /> : null}
      </div>
      {anhBenPhai ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-1 hidden bg-[radial-gradient(60rem_40rem_at_0%_100%,color-mix(in_srgb,var(--color-brand)_55%,transparent),transparent)] sm:block"
        />
      ) : null}
      <div className="khung flex flex-1 flex-col pt-5 pb-7 sm:pt-9 sm:pb-12">
        <DuongDan toi ds={duongDan} />
        {ben ? (
          <div className="my-auto grid items-center gap-7 pt-6 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] sm:gap-12 sm:pt-8">
            {chu}
            <div className="min-w-0 text-ink">{ben}</div>
          </div>
        ) : (
          chu
        )}
        {children}
      </div>
    </>
  );
}
