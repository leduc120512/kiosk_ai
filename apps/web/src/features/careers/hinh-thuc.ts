import type { ViTriTuyenDung } from "@kiosk-ai/shared/types";
import { chu } from "@/lib/chu";

/** Tên hình thức làm việc. Hàm (không phải hằng) để `chu()` chạy lúc dựng, khi đã có bảng chữ. */
export function layTenHinhThuc(): Record<ViTriTuyenDung["hinhThuc"], string> {
  return {
    "toan-thoi-gian": chu("Toàn thời gian"),
    "ban-thoi-gian": chu("Bán thời gian"),
    "thuc-tap": chu("Thực tập"),
  };
}
