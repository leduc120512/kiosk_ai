"use client";

import { useState, type CSSProperties } from "react";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { HuongDan, type BuocHuongDan } from "./HuongDan";

/** Chữ trong hình, gọi lúc dựng (chu() cần bảng chữ đã nạp). */
const layChu = () => ({
  chao: chu("Xin chào, hôm nay bạn cần khám gì?"),
  dangNghe: chu("Đang nghe: “tôi hay đau dạ dày”"),
  daDoc: chu("Đã đọc CCCD, thẻ BHYT còn hạn"),
  chonThuTuc: chu("Chọn thủ tục trên kiosk"),
  soThuTu: chu("Số thứ tự của bạn"),
  huongDan: [chu("Người bệnh nói hoặc chạm để chọn"), chu("Kiosk hướng dẫn và in số thứ tự"), chu("Chọn việc khác, phiếu in lại ngay")],
});

/** Mỗi lựa chọn: lời hướng dẫn hiện trên kiosk và phiếu in ra. Lựa chọn đầu là trạng thái lúc chưa bấm. */
const layLuaChon = (): { ten: string; huongDan: string; so: string; noi: string; cho: string }[] => [
  {
    ten: chu("Khám Nội tiêu hoá, có BHYT"),
    huongDan: chu("Mang CCCD, lên tầng 2 khu B"),
    so: "A-047",
    noi: chu("Phòng 204, khoa Nội"),
    cho: chu("Chờ khoảng 12 phút"),
  },
  {
    ten: chu("Khám theo yêu cầu"),
    huongDan: chu("Đóng phí ở quầy 5 rồi vào khám"),
    so: "D-015",
    noi: chu("Phòng 108, khu dịch vụ"),
    cho: chu("Chờ khoảng 5 phút"),
  },
  {
    ten: chu("Lấy kết quả xét nghiệm"),
    huongDan: chu("Kết quả máu có sau 14:00"),
    so: "X-203",
    noi: chu("Quầy 9, tầng 1"),
    cho: chu("Chờ khoảng 3 phút"),
  },
];

/**
 * Kiosk ở sảnh bệnh viện: nghe người bệnh nói, đọc CCCD và thẻ BHYT, in phiếu số thứ tự.
 * Khách bấm một thủ tục: kiosk hiện lời hướng dẫn và in lại phiếu của thủ tục đó.
 */
export function HinhKiosk() {
  const CHU = layChu();
  const LUA_CHON = layLuaChon();
  const [chon, setChon] = useState(0);
  const [daBam, setDaBam] = useState(false);
  const lc = LUA_CHON[chon] ?? LUA_CHON[0]!;
  const chonThuTuc = (i: number) => {
    setChon(i);
    setDaBam(true);
  };
  const buocHuongDan: BuocHuongDan[] = [
    { chu: CHU.huongDan[0] ?? "", dich: "lc-1", lam: () => chonThuTuc(1), dung: 1200 },
    { chu: CHU.huongDan[1] ?? "", dich: "phieu", bam: false, dung: 2200 },
    { chu: CHU.huongDan[2] ?? "", dich: "lc-2", lam: () => chonThuTuc(2), dung: 2600 },
  ];

  return (
    <HuongDan
      buoc={buocHuongDan}
      datLai={() => {
        setChon(0);
        setDaBam(false);
      }}
      className="max-w-128"
    >
      <div className="flex flex-wrap items-center justify-center gap-7">
        <div className="grid w-72 max-w-full justify-items-center">
          <div className="w-full rounded-[0.48125rem] bg-ink p-3 shadow-2xl shadow-ink/30">
            <div className="grid gap-3 rounded-[0.28437rem] bg-white px-4 py-4.5">
              <p className="text-[1.0625rem] leading-snug font-semibold">{CHU.chao}</p>
              {/* Chưa bấm: dòng đang nghe giọng nói. Đã bấm: lời hướng dẫn của thủ tục, cùng một chỗ nên không nhảy. */}
              <p aria-live="polite" className="flex min-h-5 items-center gap-2 text-[0.8125rem] text-brand">
                {daBam ? (
                  <span key={chon} className="animate-hien-vao motion-reduce:animate-none">
                    {lc.huongDan}
                  </span>
                ) : (
                  <>
                    <b className="flex h-3.5 items-center gap-0.5">
                      {[0, 150, 300, 450].map((tre) => (
                        <i key={tre} className="h-1.25 w-0.75 animate-song rounded-full bg-brand" style={{ animationDelay: `${tre}ms` }} />
                      ))}
                    </b>
                    {CHU.dangNghe}
                  </>
                )}
              </p>
              <p className="flex items-center gap-2 text-xs text-thanh-cong-dam">
                <i className="size-1.75 flex-none rounded-full bg-thanh-cong" />
                {CHU.daDoc}
              </p>
              <div role="group" aria-label={CHU.chonThuTuc} className="grid gap-1.75 text-sm">
                {LUA_CHON.map((t, i) => (
                  <button
                    key={t.ten}
                    type="button"
                    data-hd={`lc-${i}`}
                    aria-pressed={i === chon}
                    onClick={() => chonThuTuc(i)}
                    className={cn(
                      "rounded-lg border px-3 py-2.25 text-left transition-colors focus-visible:outline-offset-1 motion-reduce:transition-none",
                      i === chon ? "border-brand bg-brand-nhat font-medium text-brand" : "border-line hover:border-brand-vien hover:bg-soft",
                    )}
                  >
                    {t.ten}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <i className="h-12 w-11 bg-ink/90" />
          <i className="h-3 w-38 rounded-full bg-ink/90" />
        </div>
        <div className="hien-lan" style={{ "--tt": 1.5 } as CSSProperties}>
          {/* Đổi key để phiếu "in" lại mỗi lần khách chọn thủ tục khác. */}
          <div
            key={chon}
            data-hd="phieu"
            aria-live="polite"
            className={cn(
              "grid w-43 rotate-3 justify-items-center gap-0.5 rounded-lg border-b-2 border-dashed border-cham bg-white px-4 pt-4.5 pb-5 text-center shadow-xl shadow-ink/15",
              daBam && "animate-in-phieu motion-reduce:animate-none",
            )}
          >
            <small className="text-xs text-mute">{CHU.soThuTu}</small>
            <b className="text-4xl leading-tight font-semibold tracking-tight">{lc.so}</b>
            <span className="text-xs text-txt">{lc.noi}</span>
            <span className="text-xs text-mute">{lc.cho}</span>
          </div>
        </div>
      </div>
    </HuongDan>
  );
}
