"use client";

import { useGiaoDienStore } from "@kiosk-ai/shared/stores";
import { HopThoai } from "@/components/ui/HopThoai";
import { NutLienKet } from "@/components/ui/NutBam";
import { chu } from "@/lib/chu";
import { KhungPhat } from "./KhungPhat";

const ID_TIEU_DE = "ten-video";

/** Hộp phát video, mở bằng NutVideo ở chỗ không có khung hình để phát ngay (banner). Đóng hộp thì gỡ luôn khung phát nên video dừng hẳn. */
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
          <KhungPhat v={v} className="block aspect-video w-full bg-ink" />
          <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
            <p className="min-w-0 text-sm text-pretty text-mute">{v.ghiChu}</p>
            {/* Đóng hộp trước rồi CuonMuot mới cuộn tới form hoặc mở popup tư vấn. */}
            <span onClickCapture={tat} className="flex-none">
              <NutLienKet href="/#lien-he">{chu("Nhận tư vấn")}</NutLienKet>
            </span>
          </div>
        </>
      ) : null}
    </HopThoai>
  );
}
