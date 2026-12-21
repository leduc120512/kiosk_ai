"use client";

import { useState } from "react";
import type { Video } from "@kiosk-ai/shared/types";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";

interface KhungPhatProps {
  v: Video;
  className?: string;
  /** Video của web chạy hết. Video YouTube không báo. */
  khiHet?: () => void;
}

/** Phần phát, dùng chung cho hộp phát và phát tại chỗ: file mp4 của web, hoặc YouTube khi có mã. Người xem vừa bấm nút nên phát luôn. */
export function KhungPhat({ v, className, khiHet }: KhungPhatProps) {
  const [loi, datLoi] = useState(false);
  if (v.youtube) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.youtube)}?autoplay=1&rel=0&hl=vi&enablejsapi=1&playsinline=1`}
        title={v.ten}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className={className}
      />
    );
  }
  if (loi || !v.tep) {
    return (
      <p className={cn("grid place-items-center px-6 text-center text-sm text-white sm:text-base", className)}>
        {chu("Chưa phát được video này. Bạn tải lại trang rồi thử lại nhé.")}
      </p>
    );
  }
  return (
    <video src={v.tep} poster={v.anhBia} controls autoPlay playsInline onEnded={khiHet} onError={() => datLoi(true)} aria-label={v.ten} className={className} />
  );
}

/** Dừng video đang phát trong `khung`, giữ nguyên chỗ đang xem. */
export function tamDung(khung: HTMLElement) {
  khung.querySelector("video")?.pause();
  khung.querySelector("iframe")?.contentWindow?.postMessage(JSON.stringify({ event: "command", func: "pauseVideo", args: [] }), "https://www.youtube-nocookie.com");
}
