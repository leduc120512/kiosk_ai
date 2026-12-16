"use client";

import { useState } from "react";
import { NutBam } from "@/components/ui/NutBam";

/** Chép link trang đang xem để gửi cho người khác. */
export function NutChepLink({ className }: { className?: string }) {
  const [nhan, setNhan] = useState("Chép link gửi bạn bè");
  async function chep() {
    try {
      await navigator.clipboard.writeText(location.href);
      setNhan("Đã chép link");
    } catch {
      setNhan("Máy không cho chép");
    }
  }
  return (
    <NutBam kieu="vien" onClick={chep} aria-live="polite" className={className}>
      {nhan}
    </NutBam>
  );
}
