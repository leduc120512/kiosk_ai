"use client";

import { useState } from "react";
import { dinhDangSo, uocTinhTietKiem } from "@kiosk-web/shared/utils";
import { NutLienKet } from "@/components/ui/NutBam";

const THANH_KEO = [
  { khoa: "cauHoiMoiNgay", nhan: "Câu hỏi người dùng mỗi ngày", min: 20, max: 3000, buoc: 10, donVi: "" },
  { khoa: "phutMoiCau", nhan: "Thời gian nhân viên trả lời một câu", min: 1, max: 20, buoc: 1, donVi: " phút" },
  { khoa: "tyLeAiTraLoi", nhan: "Tỷ lệ câu AI tự trả lời được", min: 10, max: 90, buoc: 5, donVi: "%" },
] as const;

type KhoaThanh = (typeof THANH_KEO)[number]["khoa"];

/** Bộ ước tính (CSR): tương tác thuần ở trình duyệt, logic tính nằm ở packages/shared. */
export function KhoiUocTinh() {
  const [giaTri, setGiaTri] = useState<Record<KhoaThanh, number>>({ cauHoiMoiNgay: 300, phutMoiCau: 4, tyLeAiTraLoi: 60 });
  const kq = uocTinhTietKiem(giaTri);

  return (
    <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-[1.3fr_1fr]">
      <div className="grid gap-2.5 rounded-2xl border border-line bg-white p-7">
        {THANH_KEO.map((t) => (
          <label key={t.khoa} className="mt-2.5 grid gap-2 text-[0.9375rem] font-medium">
            <span className="flex justify-between gap-4">
              {t.nhan}
              <output className="font-semibold text-brand">{dinhDangSo(giaTri[t.khoa])}{t.donVi}</output>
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
      <div className="grid content-center gap-3 rounded-2xl bg-ink p-7 text-white">
        <span className="text-white/75">Mỗi tháng (22 ngày làm việc) tiết kiệm khoảng</span>
        <b className="text-5xl font-semibold leading-none tracking-tight">{dinhDangSo(kq.gioMoiThang)} giờ</b>
        <span className="text-white/75">
          tương đương khoảng {kq.soNhanSuTuongDuong.toLocaleString("vi-VN")} nhân sự làm toàn thời gian
        </span>
        <NutLienKet href="#lien-he" kieu="vien" className="mt-2.5 justify-self-start">
          Nhận tư vấn theo số liệu này
        </NutLienKet>
      </div>
    </div>
  );
}
