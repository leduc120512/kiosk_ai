"use client";

import { useGiaoDienStore } from "@kiosk-ai/shared/stores";
import { chu } from "@/lib/chu";

/** Nút chép số tài khoản. */
export function NutChep({ chu: so, nhan }: { chu: string; nhan: string }) {
  const hienThongBao = useGiaoDienStore((s) => s.hienThongBao);

  async function chep() {
    try {
      await navigator.clipboard.writeText(so);
      hienThongBao(chu("Đã chép số tài khoản."));
    } catch {
      hienThongBao(chu("Trình duyệt không cho chép, bạn chọn số rồi chép tay giúp."));
    }
  }

  return (
    <button
      type="button"
      onClick={chep}
      aria-label={nhan}
      className="min-h-10 rounded-full border border-white/30 px-4 text-sm font-medium transition hover:bg-white/10 active:scale-[0.97] print:hidden"
    >
      {chu("Chép")}
    </button>
  );
}
