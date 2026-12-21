"use client";

import { useState } from "react";
import { NutBam } from "@/components/ui/NutBam";
import { chu } from "@/lib/chu";

/** Chép link trang đang xem để gửi cho người khác. */
export function NutChepLink({ className }: { className?: string }) {
  // Giữ trạng thái, không giữ chữ: chữ lấy lúc dựng (sửa được ở quản trị).
  const [trangThai, setTrangThai] = useState<"cho" | "da-chep" | "loi">("cho");
  async function chep() {
    try {
      await navigator.clipboard.writeText(location.href);
      setTrangThai("da-chep");
    } catch {
      setTrangThai("loi");
    }
  }
  const nhan = trangThai === "da-chep" ? chu("Đã chép link") : trangThai === "loi" ? chu("Máy không cho chép") : chu("Chép link gửi bạn bè");
  return (
    <NutBam kieu="vien" onClick={chep} aria-live="polite" className={className}>
      {nhan}
    </NutBam>
  );
}
