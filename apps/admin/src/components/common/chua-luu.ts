"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import type { KetQua } from "@/lib/kieu";

/*
 * Sổ các chỗ đang sửa mà chưa lưu trong một trang có nhiều form nhỏ (ô chữ, danh sách ở mục Trang; từng phòng ban).
 * Form nhỏ ghi tên mình vào sổ kèm hàm lưu; thanh lưu ở đầu trang đọc sổ để hiện "Chưa lưu" và lưu tất cả một lần.
 */
type Luu = () => Promise<KetQua>;

const so = new Map<string, Luu>();
const nghe = new Set<() => void>();
const bao = () => nghe.forEach((f) => f());
const dangKy = (f: () => void) => {
  nghe.add(f);
  return () => nghe.delete(f);
};

/** Ghi vào sổ khi `khi` đúng, tự gỡ khi đã lưu hoặc rời trang. */
export function useGhiChuaLuu(id: string, khi: boolean, luu: Luu) {
  const moi = useRef(luu);
  useEffect(() => {
    moi.current = luu;
  });
  useEffect(() => {
    if (!khi) return;
    so.set(id, () => moi.current());
    bao();
    return () => {
      so.delete(id);
      bao();
    };
  }, [id, khi]);
}

/* Sổ các ô đang báo lỗi: còn ô lỗi thì khoá nút Xuất bản. */
const oLoi = new Set<string>();

export function useGhiLoi(id: string, khi: boolean) {
  useEffect(() => {
    if (!khi) return;
    oLoi.add(id);
    bao();
    return () => {
      oLoi.delete(id);
      bao();
    };
  }, [id, khi]);
}

/** Số ô đang báo lỗi. */
export const useSoLoi = () => useSyncExternalStore(dangKy, () => oLoi.size, () => 0);

/** Số chỗ đang chưa lưu. */
export const useSoChuaLuu = () => useSyncExternalStore(dangKy, () => so.size, () => 0);

/** Lưu lần lượt mọi chỗ trong sổ; chỗ nào lỗi thì dừng và trả lỗi đó. */
export async function luuHetChuaLuu(thongBao: string): Promise<KetQua> {
  if (!so.size) return { ok: true };
  for (const luu of [...so.values()]) {
    const kq = await luu();
    if (!kq.ok) return kq;
  }
  return { ok: true, thongBao };
}
