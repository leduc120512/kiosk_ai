import { useEffect, useSyncExternalStore } from "react";

/*
 * Chữ đang gõ mà chưa lưu, và ô đang đứng, để khung xem trước đổi theo ngay từng phím. Để ngoài React: 366 ô chữ không phải
 * vẽ lại khi một ô đổi. Mã ô của danh sách lặp là maDong(id danh sách, dòng, cột).
 */
const song = new Map<string, string>();
const nghe = new Set<() => void>();
const ngheO = new Set<(id: string) => void>();
const bao = () => nghe.forEach((f) => f());

export const maDong = (ds: string, dong: number, cot: string) => `${ds}:${dong}:${cot}`;

/** Chữ đang hiện trong ô: đang gõ dở thì lấy chữ đang gõ, không thì `macDinh` (bản nháp hoặc bản đang chạy). */
export const chuDangGo = (id: string, macDinh: string) => song.get(id) ?? macDinh;

export function theoDoiChu(f: () => void): () => void {
  nghe.add(f);
  return () => void nghe.delete(f);
}

export function theoDoiO(f: (id: string) => void): () => void {
  ngheO.add(f);
  return () => void ngheO.delete(f);
}

/** Báo con trỏ vừa vào ô này. */
export const baoVaoO = (id: string) => ngheO.forEach((f) => f(id));

/** Ghi chữ đang gõ khi `khi` đúng, tự gỡ khi đã lưu. */
export function useBaoChu(id: string, chu: string, khi: boolean) {
  useEffect(() => {
    if (!khi) return;
    song.set(id, chu);
    bao();
    return () => {
      song.delete(id);
      bao();
    };
  }, [id, chu, khi]);
}

/** Như useBaoChu cho cả một danh sách lặp. */
export function useBaoDanhSach(ds: string, dong: Record<string, string>[], khi: boolean) {
  useEffect(() => {
    if (!khi) return;
    const ma = dong.flatMap((r, i) => Object.entries(r).map(([k, v]) => [maDong(ds, i, k), v] as const));
    for (const [id, v] of ma) song.set(id, v);
    bao();
    return () => {
      for (const [id] of ma) song.delete(id);
      bao();
    };
  }, [ds, dong, khi]);
}

/** Đọc chữ đang gõ của một ô trong component. */
export const useChuDangGo = (id: string, macDinh: string) =>
  useSyncExternalStore(
    theoDoiChu,
    () => chuDangGo(id, macDinh),
    () => macDinh,
  );
