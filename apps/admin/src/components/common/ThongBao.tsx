"use client";

import { useState, useTransition } from "react";
import { goiAnToan } from "@/lib/goi-an-toan";
import type { KetQua } from "@/lib/kieu";
import { baoNoi } from "./BaoNoi";

/**
 * Chạy một action, giữ thông báo kết quả để hiện (dùng chung cho các nút, form).
 * Xong thì báo nổi ở góc màn hình; lỗi thì vừa giữ ở `tb` để hiện cạnh chỗ bấm. Nút trong bảng không có chỗ hiện lỗi thì
 * truyền `loiNoi` để lỗi cũng báo nổi.
 */
export function useHanhDong({ loiNoi = false }: { loiNoi?: boolean } = {}) {
  const [dang, batDau] = useTransition();
  const [tb, datTb] = useState<{ loi: boolean; chu: string } | null>(null);
  const chay = (fn: () => Promise<KetQua>, sau?: () => void) => {
    datTb(null);
    batDau(async () => {
      const kq = await goiAnToan(fn);
      if (kq.ok) {
        if (kq.thongBao) baoNoi(kq.thongBao);
        sau?.();
      } else {
        datTb({ loi: true, chu: kq.loi });
        if (loiNoi) baoNoi(kq.loi, true);
      }
    });
  };
  return { dang, tb, datTb, chay };
}

/** Câu báo ngay cạnh chỗ bấm (thường là lỗi). */
export function DongThongBao({ tb, className = "" }: { tb: { loi: boolean; chu: string } | null; className?: string }) {
  if (!tb) return null;
  return (
    <p role={tb.loi ? "alert" : "status"} className={`text-sm ${tb.loi ? "text-loi" : "text-ok"} ${className}`}>
      {tb.chu}
    </p>
  );
}
