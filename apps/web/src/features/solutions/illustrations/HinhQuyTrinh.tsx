"use client";

import { useEffect, useRef, useState } from "react";
import type { KhoaBieuTuong } from "@kiosk-ai/shared/types";
import { NetBieuTuong } from "@/components/ui/BieuTuong";
import { cho, useHoatCanhKhiHien } from "@/hooks/useHoatCanhKhiHien";
import { chu } from "@/lib/chu";
import { cn } from "@/lib/cn";
import { HuongDan, type BuocHuongDan } from "./HuongDan";
import { NutGoiY } from "./KhungHinh";

/** Chữ trong hình, gọi lúc dựng (chu() cần bảng chữ đã nạp). */
const layChu = () => ({
  thu: chu("Thử một yêu cầu mẫu"),
  buoc: [chu("AI phân loại"), chu("Chuyển đến"), chu("Tóm tắt gửi người nhận")],
  huongDan: [chu("Yêu cầu mới đến từ email, Zalo, phiếu"), chu("AI phân loại và chuyển đúng nơi"), chu("Người nhận đọc bản tóm tắt")],
});
const BIEU_TUONG_BUOC: KhoaBieuTuong[] = ["sao", "nguoi", "chat"];

/** Yêu cầu mẫu: nguồn đến và nội dung bốn bước (yêu cầu, loại, nơi nhận, tóm tắt). Mẫu đầu hiện lúc mới tải. */
const layYeuCau = (): { ten: string; bieuTuong: KhoaBieuTuong; nguon: string; noiDung: [string, string, string, string] }[] => [
  {
    ten: chu("Khiếu nại"),
    bieuTuong: "chungtu",
    nguon: chu("Email khách hàng, 08:12"),
    noiDung: [
      chu("Đơn DH-30592 giao thiếu 2 thùng, nhờ gửi bù trước thứ Sáu"),
      chu("Khiếu nại giao hàng, mức ưu tiên cao"),
      chu("Bộ phận kho vận, hạn xử lý 24 giờ"),
      chu("Khách báo đơn DH-30592 thiếu 2 thùng, cần giao bù trước thứ Sáu 18/12."),
    ],
  },
  {
    ten: chu("Báo giá"),
    bieuTuong: "chat",
    nguon: chu("Zalo đại lý, 09:40"),
    noiDung: [
      chu("Cho xin báo giá 50 thùng nước suối 500ml, giao tận nơi ở Long An"),
      chu("Yêu cầu báo giá, mức thường"),
      chu("Phòng kinh doanh, hạn trả lời trong ngày"),
      chu("Đại lý ở Long An cần báo giá 50 thùng nước suối 500ml, giao tận nơi."),
    ],
  },
  {
    ten: chu("Báo hỏng"),
    bieuTuong: "chungtu",
    nguon: chu("Phiếu nội bộ, 10:05"),
    noiDung: [
      chu("Máy in tầng 3 kẹt giấy từ sáng, phòng kế toán chưa in được hoá đơn"),
      chu("Sự cố thiết bị, mức thường"),
      chu("Phòng IT, hạn xử lý trong ngày"),
      chu("Máy in tầng 3 kẹt giấy từ sáng, cần kiểm tra khay 2 trước 11:00."),
    ],
  },
];
const SO_BUOC = 4;

/**
 * Một yêu cầu đi qua bốn bước, bước đang chạy sáng lên. Mỗi lần chọn một yêu cầu mẫu (khách bấm hoặc hướng dẫn tự chạy bấm),
 * bốn bước chạy một lượt với nội dung mới rồi dừng ở bản tóm tắt. Hướng dẫn mỗi vòng chọn yêu cầu kế tiếp.
 */
export function HinhQuyTrinh() {
  const CHU = layChu();
  const YEU_CAU = layYeuCau();
  const khung = useRef<HTMLDivElement>(null);
  const [buoc, setBuoc] = useState(0);
  const [mau, setMau] = useState(0);
  const yc = YEU_CAU[mau] ?? YEU_CAU[0]!;

  // Bốn bước chỉ chạy sau khi có yêu cầu được chọn, tới bước cuối thì dừng.
  const dangChay = useRef(false);
  const buocMoi = useRef(buoc);
  useEffect(() => {
    buocMoi.current = buoc;
  }, [buoc]);
  useHoatCanhKhiHien(
    khung,
    async (ok) => {
      await cho(850);
      if (!ok() || !dangChay.current) return;
      if (buocMoi.current < SO_BUOC - 1) setBuoc(buocMoi.current + 1);
      else dangChay.current = false;
    },
    () => setBuoc(0),
  );

  const chonMau = (i: number) => {
    setMau(i);
    setBuoc(0);
    buocMoi.current = 0;
    dangChay.current = true;
  };
  const mauKe = (mau + 1) % YEU_CAU.length;

  const buocHuongDan: BuocHuongDan[] = [
    { chu: CHU.huongDan[0] ?? "", dich: () => `mau-${mauKe}`, lam: () => chonMau(mauKe), dung: 900 },
    { chu: CHU.huongDan[1] ?? "", dich: "buoc-2", bam: false, dung: 1800 },
    { chu: CHU.huongDan[2] ?? "", dich: "buoc-3", bam: false, dung: 2200 },
  ];

  const hang = [
    { bieuTuong: yc.bieuTuong, nhan: yc.nguon },
    ...CHU.buoc.map((nhan, i) => ({ bieuTuong: BIEU_TUONG_BUOC[i] ?? "chat", nhan })),
  ];

  return (
    <HuongDan buoc={buocHuongDan} className="max-w-120">
      <div ref={khung} className="grid w-full max-w-120 gap-3.5">
        <div role="group" aria-label={CHU.thu} className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs text-mute">{CHU.thu}</span>
          {YEU_CAU.map((y, i) => (
            <NutGoiY key={y.ten} hd={`mau-${i}`} dangChon={i === mau} onClick={() => chonMau(i)}>
              {y.ten}
            </NutGoiY>
          ))}
        </div>
        <div className="relative grid gap-3.5 before:absolute before:inset-y-8 before:left-8 before:w-0.5 before:bg-[repeating-linear-gradient(var(--color-cham)_0_0.25rem,transparent_0.25rem_0.5rem)]">
          {hang.map((h, i) => (
            <div
              key={h.nhan}
              data-hd={`buoc-${i}`}
              className={cn(
                "relative flex items-center gap-3.5 rounded-2xl border bg-white px-3.5 py-3 transition duration-400 motion-reduce:transition-none",
                i === buoc ? "translate-x-1.5 border-brand shadow-lg shadow-brand/20" : "border-line",
              )}
            >
              <span
                className={cn(
                  "grid size-9 flex-none place-items-center rounded-xl transition-colors duration-400 motion-reduce:transition-none",
                  i === buoc ? "bg-brand text-white" : "bg-brand-nhat text-brand",
                )}
              >
                <NetBieuTuong khoa={h.bieuTuong} className="size-4.5" />
              </span>
              <span className="min-w-0">
                <small className="block text-xs text-mute">{h.nhan}</small>
                {/* Dòng yêu cầu và dòng tóm tắt giữ đủ chỗ hai dòng chữ: đổi mẫu không làm khung nhảy. */}
                <b
                  aria-live={i === SO_BUOC - 1 ? "polite" : undefined}
                  className={cn("block text-sm leading-snug font-medium", (i === 0 || i === SO_BUOC - 1) && "min-h-[2.75em]")}
                >
                  {yc.noiDung[i]}
                </b>
              </span>
            </div>
          ))}
        </div>
      </div>
    </HuongDan>
  );
}
