"use client";

import { useEffect } from "react";
import { useGiaoDienStore } from "@kiosk-web/shared/stores";

/** Thông báo nổi (toast) dùng chung, gọi qua useGiaoDienStore().hienThongBao(...). */
export function ThongBao() {
  const thongBao = useGiaoDienStore((s) => s.thongBao);
  const tat = useGiaoDienStore((s) => s.tatThongBao);

  useEffect(() => {
    if (!thongBao) return;
    const hen = setTimeout(tat, 2800);
    return () => clearTimeout(hen);
  }, [thongBao, tat]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-24 left-1/2 z-80 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-xl transition ${thongBao ? "opacity-100" : "pointer-events-none -translate-y-3 opacity-0"}`}
    >
      {thongBao}
    </div>
  );
}
