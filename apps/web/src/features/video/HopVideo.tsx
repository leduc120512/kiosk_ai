"use client";

import { useState } from "react";
import type { Video } from "@kiosk-web/shared/types";
import { useGiaoDienStore } from "@kiosk-web/shared/stores";
import { HopThoai } from "@/components/ui/HopThoai";
import { NutLienKet } from "@/components/ui/NutBam";

const ID_TIEU_DE = "ten-video";
const LOP_KHUNG = "block aspect-video w-full bg-ink";

/** Phần phát: file mp4 của web, hoặc YouTube khi có mã. Người xem vừa bấm nút nên phát luôn. */
function KhungPhat({ v }: { v: Video }) {
  const [loi, datLoi] = useState(false);
  if (v.youtube) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.youtube)}?autoplay=1&rel=0&hl=vi`}
        title={v.ten}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className={LOP_KHUNG}
      />
    );
  }
  if (loi || !v.tep) {
    return <p className="grid aspect-video w-full place-items-center bg-ink px-6 text-center text-white">Chưa phát được video này. Bạn tải lại trang rồi thử lại nhé.</p>;
  }
  return <video src={v.tep} poster={v.anhBia} controls autoPlay playsInline onError={() => datLoi(true)} aria-label={v.ten} className={LOP_KHUNG} />;
}

/** Hộp phát video, mở bằng NutVideo. Đóng hộp thì gỡ luôn khung phát nên video dừng hẳn. */
export function HopVideo() {
  const v = useGiaoDienStore((s) => s.video);
  const tat = useGiaoDienStore((s) => s.tatVideo);
  return (
    <HopThoai
      mo={v !== null}
      tat={tat}
      idTieuDe={ID_TIEU_DE}
      lopNoiDung="p-0 sm:p-0"
      // Bề rộng tính cả theo chiều cao màn: điện thoại xoay ngang vẫn thấy trọn video.
      className="w-[min(64rem,calc(100%-1.5rem),max(17rem,calc((100svh-11rem)*16/9)))]"
    >
      {v ? (
        <>
          <p id={ID_TIEU_DE} className="flex min-h-17 items-center py-3 pr-16 pl-5 font-tieu-de text-base leading-snug font-semibold text-ink sm:pl-6 sm:text-lg">
            {v.ten}
          </p>
          <KhungPhat v={v} />
          <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
            <p className="min-w-0 text-sm text-pretty text-mute">{v.ghiChu}</p>
            {/* Đóng hộp trước rồi CuonMuot mới cuộn tới form hoặc mở popup tư vấn. */}
            <span onClickCapture={tat} className="flex-none">
              <NutLienKet href="/#lien-he">Nhận tư vấn</NutLienKet>
            </span>
          </div>
        </>
      ) : null}
    </HopThoai>
  );
}
