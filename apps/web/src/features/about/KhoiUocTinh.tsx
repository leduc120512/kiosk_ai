"use client";

import { useState } from "react";
import { dinhDangSo, uocTinhTietKiem } from "@kiosk-ai/shared/utils";
import { NutLienKet } from "@/components/ui/NutBam";
import { chu } from "@/lib/chu";

type KhoaThanh = "cauHoiMoiNgay" | "phutMoiCau" | "tyLeAiTraLoi";

interface ThanhKeo {
  khoa: KhoaThanh;
  nhan: string;
  min: number;
  max: number;
  buoc: number;
  /** Số đã định dạng kèm đơn vị. */
  hienSo: (so: string) => string;
}

/** Gọi lúc dựng (chu() cần bảng chữ đã nạp). */
const layThanhKeo = (): ThanhKeo[] => [
  { khoa: "cauHoiMoiNgay", nhan: chu("Câu hỏi người dùng mỗi ngày"), min: 20, max: 3000, buoc: 10, hienSo: (so) => so },
  { khoa: "phutMoiCau", nhan: chu("Thời gian nhân viên trả lời một câu"), min: 1, max: 20, buoc: 1, hienSo: (so) => chu("{so} phút", { so }) },
  { khoa: "tyLeAiTraLoi", nhan: chu("Tỷ lệ câu AI tự trả lời được"), min: 10, max: 90, buoc: 5, hienSo: (so) => `${so}%` },
];

/**
 * Bộ ước tính (CSR): tương tác thuần ở trình duyệt, logic tính nằm ở packages/shared.
 * Web: thẻ thanh kéo và thẻ kết quả cạnh nhau. Mobile: gộp một thẻ, kết quả là dải đậm ở đáy để vừa kéo vừa thấy số đổi.
 */
export function KhoiUocTinh() {
  const [giaTri, setGiaTri] = useState<Record<KhoaThanh, number>>({ cauHoiMoiNgay: 300, phutMoiCau: 4, tyLeAiTraLoi: 60 });
  const kq = uocTinhTietKiem(giaTri);
  const THANH_KEO = layThanhKeo();

  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[0.48125rem] border border-line bg-white sm:grid-cols-[1.3fr_1fr] sm:gap-4 sm:overflow-visible sm:rounded-none sm:border-0 sm:bg-transparent">
      <div className="grid gap-2 px-4.5 pt-2.5 pb-3 sm:gap-2.5 sm:rounded-2xl sm:border sm:border-line sm:bg-white sm:p-7">
        {THANH_KEO.map((t) => (
          <label key={t.khoa} className="mt-2 grid gap-0.5 text-sm font-medium sm:mt-2.5 sm:gap-2 sm:text-[0.9375rem]">
            <span className="flex justify-between gap-4">
              {t.nhan}
              <output className="font-semibold whitespace-nowrap text-brand">{t.hienSo(dinhDangSo(giaTri[t.khoa]))}</output>
            </span>
            <input
              type="range"
              min={t.min}
              max={t.max}
              step={t.buoc}
              value={giaTri[t.khoa]}
              onChange={(e) => setGiaTri((cu) => ({ ...cu, [t.khoa]: Number(e.target.value) }))}
              className="min-h-8 w-full accent-brand"
            />
          </label>
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 bg-ink px-4.5 pt-4 pb-4.5 text-white sm:grid-cols-1 sm:content-center sm:gap-3 sm:rounded-2xl sm:p-7">
        <span className="col-span-full text-xs text-white/75 sm:text-base">{chu("Mỗi tháng (22 ngày làm việc) tiết kiệm khoảng")}</span>
        <b className="text-[1.875rem] leading-none font-semibold tracking-tight sm:text-4xl">{chu("{so} giờ", { so: dinhDangSo(kq.gioMoiThang) })}</b>
        <span className="col-span-full text-[0.8125rem] text-white/75 sm:text-base">
          {chu("tương đương khoảng {so} nhân sự", { so: kq.soNhanSuTuongDuong.toLocaleString("vi-VN") })}
          <span className="hidden sm:inline"> {chu("làm toàn thời gian")}</span>
        </span>
        <NutLienKet
          href="/#lien-he"
          kieu="vien"
          className="col-start-2 row-start-2 min-h-10 px-4 text-[0.8125rem] sm:col-start-1 sm:row-start-auto sm:mt-2.5 sm:min-h-11 sm:justify-self-start sm:px-5 sm:text-sm"
        >
          {chu("Nhận tư vấn")}
          <span className="hidden sm:inline">
            {"\u00a0"}
            {chu("theo số liệu này")}
          </span>
        </NutLienKet>
      </div>
    </div>
  );
}
