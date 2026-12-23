"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Video } from "@kiosk-ai/shared/types";
import { chu } from "@/lib/chu";
import { nenGiamChuyenDong } from "@/lib/chuyen-dong";
import { cn } from "@/lib/cn";
import { NetPhat } from "./NetPhat";

/** Thấy từ mức này của khung thì phát, dưới mức CON_THAY thì dừng. */
const DU_THAY = 0.5;
const CON_THAY = 0.2;

const LOP_NUT = "grid size-10 place-items-center rounded-full bg-ink/70 text-white transition hover:bg-ink";
const LOP_NET = "size-5 fill-none stroke-current stroke-2 [stroke-linecap:round] [stroke-linejoin:round]";

/** Gửi lệnh cho khung YouTube (enablejsapi=1). */
const lenhYoutube = (f: HTMLIFrameElement | null, func: "playVideo" | "pauseVideo") =>
  f?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args: [] }), "https://www.youtube-nocookie.com");

/**
 * Video tự phát khi cuộn tới, lặp lại, tắt tiếng (trình duyệt chỉ cho tự phát khi tắt tiếng), cuộn qua thì dừng.
 * Trước khi video chạy hiện ảnh chờ `v.anhBia`; tệp video, khung YouTube chỉ tải khi khung đã vào màn.
 * Khách tự bấm dừng thì cuộn lại không tự phát nữa.
 */
export function VideoTuPhat({ v, className }: { v: Video; className?: string }) {
  const khung = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const yt = useRef<HTMLIFrameElement>(null);
  const khachDung = useRef(false);
  const [daToi, datDaToi] = useState(false);
  const [thay, datThay] = useState(false);
  const [daChay, datDaChay] = useState(false);
  const [dangChay, datDangChay] = useState(false);
  const [tatTieng, datTatTieng] = useState(true);
  const [loi, datLoi] = useState(false);

  useEffect(() => {
    const k = khung.current;
    if (!k) return;
    khachDung.current = nenGiamChuyenDong();
    const io = new IntersectionObserver(
      ([muc]) => {
        if (!muc) return;
        if (muc.intersectionRatio >= DU_THAY) {
          datDaToi(true);
          datThay(true);
        } else if (muc.intersectionRatio < CON_THAY) datThay(false);
      },
      { threshold: [0, CON_THAY, DU_THAY] },
    );
    io.observe(k);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!daToi) return;
    const el = video.current;
    if (!thay) {
      el?.pause();
      lenhYoutube(yt.current, "pauseVideo");
    } else if (!khachDung.current) {
      // Máy đang tiết kiệm pin có thể không cho tự phát: giữ ảnh chờ, khách bấm nút phát.
      el?.play().catch(() => undefined);
      lenhYoutube(yt.current, "playVideo");
    }
  }, [daToi, thay]);

  const bamPhat = () => {
    const el = video.current;
    if (!el) return;
    khachDung.current = !el.paused;
    if (el.paused) el.play().catch(() => undefined);
    else el.pause();
  };

  return (
    <div ref={khung} role="group" aria-label={v.ten} className={cn("relative aspect-video overflow-hidden rounded-3xl bg-ink", className)}>
      {v.youtube ? (
        daToi ? (
          <iframe
            ref={yt}
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.youtube)}?autoplay=1&mute=1&loop=1&playlist=${encodeURIComponent(v.youtube)}&rel=0&hl=vi&enablejsapi=1&playsinline=1`}
            title={v.ten}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            onLoad={() => datDaChay(true)}
            className="absolute inset-0 size-full"
          />
        ) : null
      ) : (
        <video
          ref={video}
          src={daToi ? v.tep : undefined}
          muted={tatTieng}
          loop
          playsInline
          preload="none"
          aria-label={v.ten}
          onPlaying={() => {
            datDaChay(true);
            datDangChay(true);
          }}
          onPause={() => datDangChay(false)}
          onError={() => datLoi(true)}
          className="absolute inset-0 size-full object-contain"
        />
      )}
      <Image
        src={v.anhBia}
        alt=""
        fill
        sizes="(min-width: 40rem) 42vw, 92vw"
        className={cn("pointer-events-none object-cover transition-opacity duration-500", daChay && !loi && "opacity-0")}
      />
      {v.youtube || loi ? null : (
        <div className="absolute right-3 bottom-3 flex gap-2">
          <button type="button" onClick={bamPhat} aria-label={dangChay ? chu("Dừng video") : chu("Phát video")} className={LOP_NUT}>
            {dangChay ? (
              <svg viewBox="0 0 24 24" aria-hidden="true" className={LOP_NET}>
                <path d="M9 6v12M15 6v12" />
              </svg>
            ) : (
              <NetPhat className="size-5" />
            )}
          </button>
          <button type="button" onClick={() => datTatTieng(!tatTieng)} aria-label={tatTieng ? chu("Bật tiếng") : chu("Tắt tiếng")} className={LOP_NUT}>
            <svg viewBox="0 0 24 24" aria-hidden="true" className={LOP_NET}>
              <path d="M4 10v4h3l5 4V6l-5 4z" />
              {tatTieng ? <path d="M16 10l4 4M20 10l-4 4" /> : <path d="M15.5 9.5a4 4 0 0 1 0 5M18 7a8 8 0 0 1 0 10" />}
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
