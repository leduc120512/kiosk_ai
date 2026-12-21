"use client";

import { useEffect, useId, useLayoutEffect, useRef } from "react";
import { useGiaoDienStore } from "@kiosk-ai/shared/stores";
import { cuonToiViTri } from "@/components/motion/CuonMuot";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { KhungPhat, tamDung } from "./KhungPhat";

/** Còn thấy dưới mức này (phần của khung) thì dừng video: cuộn qua, vuốt sang slide hoặc tab khác. */
const CON_THAY = 0.25;

interface OPhatProps {
  /** Tên chỗ phát, trùng `tai` của NutVideo. Hai chỗ cùng tên (một cho web, một cho mobile) thì phát ở chỗ đang hiện. */
  ten: string;
  /** Có thanh tên video và nút đóng phía trên. Dùng khi video che mất nội dung cần xem lại; ảnh bìa 16:9 thì không cần. */
  coThanh?: boolean;
  className?: string;
}

/** Chỗ phát tên `ten` đang hiện trên màn, trả về id của nó. Không có thì null (NutVideo mở hộp phát thay). */
export function timOPhat(ten: string) {
  for (const o of document.querySelectorAll<HTMLElement>("[data-o-phat]")) if (o.dataset.oPhat === ten && o.getClientRects().length > 0) return o.id;
  return null;
}

/**
 * Chỗ phát video ngay trong trang: đặt trong khung có `relative`, bấm NutVideo có `tai` cùng tên thì video phủ lên khung đó.
 * Mỗi lúc chỉ một chỗ phát. Hết video, Esc, nút đóng: trả lại hình cũ. Cuộn khuất thì dừng, không tự phát lại.
 */
export function OPhat({ ten, coThanh = false, className }: OPhatProps) {
  const id = useId();
  const khung = useRef<HTMLDivElement>(null);
  const video = useGiaoDienStore((s) => (s.phatTai?.o === id ? s.phatTai.video : null));
  const tat = useGiaoDienStore((s) => s.tatPhatTai);
  const dang = video !== null;

  useLayoutEffect(() => {
    const k = khung.current;
    if (!dang || !k) return;
    const nutMo = document.activeElement;
    // Phần nằm dưới video: không bấm, không tab tới được.
    const duoi = [...(k.parentElement?.children ?? [])].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== k && !el.inert);
    for (const el of duoi) el.inert = true;
    k.querySelector<HTMLElement>("video, iframe")?.focus({ preventScroll: true });

    // Khung chưa nằm trọn trong màn thì đưa vào giữa phần nhìn thấy.
    const hop = k.getBoundingClientRect();
    const tren = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    if (hop.top < 0 || hop.bottom > window.innerHeight) cuonToiViTri(Math.max(0, window.scrollY + hop.top - Math.max(tren, (window.innerHeight + tren - hop.height) / 2)));

    let daThay = false;
    const io = new IntersectionObserver(
      ([muc]) => {
        if (!muc) return;
        if (muc.intersectionRatio >= CON_THAY) daThay = true;
        else if (daThay) tamDung(k);
      },
      { threshold: CON_THAY },
    );
    io.observe(k);
    return () => {
      io.disconnect();
      for (const el of duoi) el.inert = false;
      // Đang đứng trong khung phát thì về lại nút vừa bấm.
      if (nutMo instanceof HTMLElement && (document.activeElement === document.body || k.contains(document.activeElement))) nutMo.focus({ preventScroll: true });
    };
  }, [dang]);

  // Rời trang, hoặc khung đổi sang nội dung khác (kết quả tìm mới) thì thôi phát.
  useEffect(() => () => void (useGiaoDienStore.getState().phatTai?.o === id && tat()), [id, ten, tat]);

  return (
    <div
      ref={khung}
      id={id}
      data-o-phat={ten}
      data-dang-phat={dang || undefined}
      // Kéo thanh thời gian của video không bị hiểu là vuốt sang tab khác (useVuotNgang).
      onPointerDown={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === "Escape" && !document.fullscreenElement) tat();
      }}
      className={cn("absolute inset-0 z-3 flex flex-col place-self-stretch overflow-hidden rounded-[inherit] text-white", dang ? "bg-ink" : "pointer-events-none", className)}
    >
      {video ? (
        <>
          {coThanh ? (
            <div className="flex flex-none items-center gap-3 py-1 pr-1.5 pl-4">
              <p className="min-w-0 flex-1 truncate text-left text-sm font-medium">
                {video.ten}
                {video.ghiChu ? <span className="ml-2 font-normal text-white/65">{video.ghiChu}</span> : null}
              </p>
              <button type="button" onClick={tat} aria-label={chu("Đóng video")} className="grid size-9 flex-none place-items-center rounded-full transition hover:bg-white/15">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4.5 fill-none stroke-current stroke-2 [stroke-linecap:round]">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          ) : null}
          <KhungPhat v={video} khiHet={tat} className="min-h-0 w-full flex-1 bg-ink object-contain -outline-offset-4" />
        </>
      ) : null}
    </div>
  );
}
