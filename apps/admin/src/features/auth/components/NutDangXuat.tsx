"use client";

import { useState } from "react";
import { qt } from "@/lib/duong-goc";

/** Đăng xuất: DELETE /quan-tri/phien (xoá phiên ở backend, xoá cookie) rồi về thẳng trang chủ web khách. */
export function NutDangXuat() {
  const [trangThai, datTrangThai] = useState<"san-sang" | "dang-ra" | "loi">("san-sang");
  const ra = async () => {
    datTrangThai("dang-ra");
    try {
      const res = await fetch(qt("/phien"), { method: "DELETE", headers: { "content-type": "application/json" } });
      if (!res.ok) throw new Error(String(res.status));
      window.location.assign("/");
    } catch {
      datTrangThai("loi");
    }
  };
  return (
    <button type="button" onClick={ra} disabled={trangThai === "dang-ra"} aria-live="polite" className="text-ink-3 transition hover:text-ink">
      {trangThai === "dang-ra" ? "Đang thoát..." : trangThai === "loi" ? "Chưa thoát được, bấm lại" : "Đăng xuất"}
    </button>
  );
}
