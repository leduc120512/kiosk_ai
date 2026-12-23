"use client";

import { useSyncExternalStore } from "react";

/*
 * Ngăn kéo thanh bên ở màn dưới 1024px (điện thoại, máy tính bảng): đang mở hay đóng.
 * Trạng thái nằm ở <html data-mo-cot> để CSS trượt cột vào, nút ở đầu trang và cột cùng đọc một chỗ.
 */
const nghe = new Set<() => void>();
const theoDoi = (f: () => void) => {
  nghe.add(f);
  return () => void nghe.delete(f);
};
const dangMo = () => document.documentElement.hasAttribute("data-mo-cot");

export function datMoCot(mo: boolean) {
  if (dangMo() === mo) return;
  document.documentElement.toggleAttribute("data-mo-cot", mo);
  nghe.forEach((f) => f());
}

export const useMoCot = () => useSyncExternalStore(theoDoi, dangMo, () => false);

/** Màn đủ rộng để cột đứng cạnh nội dung (mốc lg, 64rem). */
export const manRong = () => window.matchMedia("(min-width: 64rem)").matches;
