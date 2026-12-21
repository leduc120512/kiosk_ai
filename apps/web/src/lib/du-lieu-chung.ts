import { cache } from "react";
import { datDuLieuChung } from "@kiosk-ai/shared/utils";
import type { DuLieuChung } from "@kiosk-ai/shared/types";
import { duLieu } from "./du-lieu";

/**
 * Nạp chữ đã sửa và thông tin chung (sửa ở trang quản trị) rồi đặt vào kho chạy (`chu()`, `laySite()` đọc).
 * MỌI page, layout, generateMetadata phải `await napChung()` trước khi dựng: layout và page dựng song song,
 * nên không trông vào chỗ khác đã nạp. Trong một lượt dựng chỉ gọi backend một lần (cache).
 */
export const napChung = cache(async (): Promise<DuLieuChung> => {
  const d = await duLieu.layDuLieuChung();
  datDuLieuChung(d);
  return d;
});

/** Mã chạy trong <head> (trước khi React chạy) để trình duyệt có cùng dữ liệu với máy chủ. Thoát "<" để không đóng thẻ script. */
export function maNapChung(d: DuLieuChung): string {
  return `globalThis.__kioskWeb=${JSON.stringify(d).replace(/</g, "\\u003c")};`;
}
