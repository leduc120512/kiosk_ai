"use client";

import type { Video } from "@kiosk-ai/shared/types";
import { useGiaoDienStore } from "@kiosk-ai/shared/stores";
import { dinhDangThoiLuong } from "@kiosk-ai/shared/utils";
import { taiHopVideo } from "@/components/layout/CacHopTaiSau";
import { NutBam } from "@/components/ui/NutBam";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { NetPhat } from "./NetPhat";
import { timOPhat } from "./OPhat";

interface NutVideoProps {
  video: Video;
  /**
   * "phu": phủ kín khung ảnh (khung cha phải `relative`), nút tròn ở giữa.
   * "bia": như "phu" cho ảnh bìa trong danh sách: không nhấp nháy, nút tự nhỏ theo bề rộng ảnh, nổi trên link phủ cả thẻ.
   * "toi": nút viền trên nền tối, đứng cạnh các nút khác.
   * "nho": nút nhỏ trong thẻ, nổi trên link phủ cả thẻ.
   */
  kieu: "phu" | "bia" | "toi" | "nho";
  /** Tên chỗ phát (OPhat) trong trang: video phát ngay tại đó. Không có thì mở hộp phát. */
  tai?: string;
  nhan?: string;
  className?: string;
}

/** Nút xem video: phát ngay trong trang (`tai`) hoặc trong hộp phát. Code hộp và file video chỉ tải khi sắp bấm hoặc đã bấm. */
export function NutVideo({ video, kieu, tai, nhan = chu("Xem video"), className }: NutVideoProps) {
  const moHop = useGiaoDienStore((s) => s.batVideo);
  const phatTai = useGiaoDienStore((s) => s.batPhatTai);
  const dai = dinhDangThoiLuong(video.thoiLuong);
  const chung = {
    "aria-label": chu("{nhan}: {ten}, dài {dai}", { nhan, ten: video.ten, dai }),
    ...(tai ? {} : { "aria-haspopup": "dialog" as const, onPointerEnter: () => void taiHopVideo(), onFocus: () => void taiHopVideo() }),
    onClick: () => {
      const o = tai ? timOPhat(tai) : null;
      if (o) phatTai(o, video);
      else moHop(video);
    },
  };

  if (kieu === "toi") {
    return (
      <NutBam {...chung} kieu="vien-toi" className={cn("gap-2 pl-2 sm:pl-2", className)}>
        <span className="grid size-7.5 place-items-center rounded-full bg-white text-brand">
          <NetPhat className="size-4" />
        </span>
        {nhan}
        <span className="text-white/70 tabular-nums">{dai}</span>
      </NutBam>
    );
  }

  if (kieu === "nho") {
    return (
      <button
        type="button"
        {...chung}
        className={cn(
          "relative z-2 inline-flex min-h-9 items-center gap-2 rounded-full border border-line bg-white py-1 pr-3 pl-1 text-sm font-medium text-ink transition hover:border-brand hover:text-brand active:scale-[0.97]",
          className,
        )}
      >
        <span className="grid size-7 place-items-center rounded-full bg-brand text-white">
          <NetPhat className="size-3.5" />
        </span>
        {nhan}
        <span className="text-mute tabular-nums">{dai}</span>
      </button>
    );
  }

  if (kieu === "bia") {
    return (
      <button
        type="button"
        {...chung}
        className={cn("group/phat @container absolute inset-0 z-2 grid size-full place-items-center rounded-[inherit] transition-colors hover:bg-ink/20 focus-visible:-outline-offset-4", className)}
      >
        <span className="grid size-9 place-items-center rounded-full bg-white/95 text-brand shadow-lg shadow-ink/25 transition-transform duration-300 group-hover/phat:scale-110 group-active/phat:scale-95 @min-[12rem]:size-13">
          <NetPhat className="size-4.5 @min-[12rem]:size-6.5" />
        </span>
        <span className="absolute right-3 bottom-3 hidden rounded-full bg-ink/75 px-2.5 py-0.75 text-xs font-medium text-white tabular-nums @min-[12rem]:block">{dai}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      {...chung}
      className={cn("group/phat absolute inset-0 z-2 grid place-items-center rounded-[inherit] bg-ink/15 transition-colors hover:bg-ink/30 focus-visible:-outline-offset-4", className)}
    >
      <span className="relative grid size-15 place-items-center rounded-full bg-white text-brand shadow-xl shadow-ink/30 transition-transform duration-300 group-hover/phat:scale-110 group-active/phat:scale-95 sm:size-18">
        <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-white/50 [animation-duration:2.4s] motion-reduce:hidden" />
        <NetPhat className="relative size-7 sm:size-8" />
      </span>
      <span className="absolute right-3.5 bottom-3.5 rounded-full bg-ink/75 px-2.5 py-0.75 text-xs font-medium text-white tabular-nums">{dai}</span>
    </button>
  );
}
