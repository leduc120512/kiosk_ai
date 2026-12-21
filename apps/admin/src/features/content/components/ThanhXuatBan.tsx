"use client";

import { useState, useTransition } from "react";
import { boNhapNoiDung, xuatBanNoiDung } from "@/features/content/actions";
import { NUT_CHINH, NUT_PHU } from "@/components/common/ui";

/** Nút Xuất bản mọi chỗ sửa, Bỏ mọi chỗ sửa (có hỏi lại). */
export function ThanhXuatBan({ soSua }: { soSua: number }) {
  const [dang, batDau] = useTransition();
  const [hoi, datHoi] = useState(false);
  const [tb, datTb] = useState<{ loi: boolean; chu: string } | null>(null);
  const chay = (viec: () => Promise<{ ok: true; thongBao?: string } | { ok: false; loi: string }>) =>
    batDau(async () => {
      const kq = await viec();
      datHoi(false);
      datTb(kq.ok ? { loi: false, chu: kq.thongBao ?? "Xong." } : { loi: true, chu: kq.loi });
    });
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {tb ? (
        <p role="status" className={`text-sm ${tb.loi ? "text-loi" : "text-ok"}`}>
          {tb.chu}
        </p>
      ) : null}
      {hoi ? (
        <>
          <span className="text-sm text-loi">Bỏ {soSua} chỗ sửa? Web giữ nguyên chữ đang chạy.</span>
          <button type="button" className={NUT_PHU} disabled={dang} onClick={() => chay(boNhapNoiDung)}>
            Bỏ thay đổi
          </button>
          <button type="button" className={NUT_PHU} onClick={() => datHoi(false)}>
            Thôi
          </button>
        </>
      ) : soSua ? (
        <button type="button" className={NUT_PHU} onClick={() => datHoi(true)}>
          Bỏ {soSua} chỗ sửa
        </button>
      ) : null}
      <button type="button" className={NUT_CHINH} disabled={!soSua || dang} onClick={() => chay(xuatBanNoiDung)}>
        {dang ? "Đang xuất bản..." : `Xuất bản${soSua ? ` (${soSua})` : ""}`}
      </button>
    </div>
  );
}
