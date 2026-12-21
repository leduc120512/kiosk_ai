"use client";

import { useState, useTransition } from "react";
import type { KetQua } from "@/lib/kieu";

/** Chạy một action, giữ thông báo kết quả để hiện (dùng chung cho các nút, form). */
export function useHanhDong() {
  const [dang, batDau] = useTransition();
  const [tb, datTb] = useState<{ loi: boolean; chu: string } | null>(null);
  const chay = (fn: () => Promise<KetQua>, sau?: () => void) =>
    batDau(async () => {
      const kq = await fn();
      datTb(kq.ok ? { loi: false, chu: kq.thongBao ?? "Xong." } : { loi: true, chu: kq.loi });
      if (kq.ok) sau?.();
    });
  return { dang, tb, datTb, chay };
}

export function DongThongBao({ tb }: { tb: { loi: boolean; chu: string } | null }) {
  if (!tb) return null;
  return (
    <p role="status" className={`text-sm ${tb.loi ? "text-loi" : "text-ok"}`}>
      {tb.chu}
    </p>
  );
}
