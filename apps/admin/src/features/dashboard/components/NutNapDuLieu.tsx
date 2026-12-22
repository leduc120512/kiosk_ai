"use client";

import { useState, useTransition } from "react";
import { napDuLieu } from "@/features/dashboard/actions";
import { NUT_CHINH } from "@/components/common/ui";
import { goiAnToan } from "@/lib/goi-an-toan";

/**
 * Nạp lần đầu (cơ sở dữ liệu trống), như bước cài đặt của WordPress. Chỉ hiện ở Bảng tin khi chưa có dữ liệu.
 * Không có nút nạp lại: nội dung đã sửa ở quản trị không bao giờ bị code ghi đè.
 */
export function NutNapDuLieu() {
  const [dang, batDau] = useTransition();
  const [tb, datTb] = useState<{ loi: boolean; chu: string } | null>(null);
  return (
    <div className="space-y-2">
      <button
        type="button"
        className={NUT_CHINH}
        disabled={dang}
        onClick={() =>
          batDau(async () => {
            const kq = await goiAnToan(napDuLieu);
            datTb(kq.ok ? { loi: false, chu: kq.thongBao ?? "Xong." } : { loi: true, chu: kq.loi });
          })
        }
      >
        {dang ? "Đang nạp..." : "Nạp dữ liệu ban đầu"}
      </button>
      {tb ? (
        <p role="status" className={`text-sm ${tb.loi ? "text-loi" : "text-ok"}`}>
          {tb.chu}
        </p>
      ) : null}
    </div>
  );
}
