import type { ChuWeb, DanhSachWeb, TrangWeb } from "@/lib/kieu";
import { api, hoacNull, maDuong } from "@/lib/api";

/** Đọc chữ trên web (trang > section > ô chữ, danh sách lặp) qua backend (chỉ chạy ở máy chủ Next). */

/** Danh sách trang web dưới 20 mục: lấy một lần tối đa 200 dòng. */
const MOT_LAN = { limit: 200 };

export interface TrangTomTat {
  id: string;
  ten: string;
  soO: number;
  soSua: number;
}

/** Danh sách trang cho cột trái: số ô chữ, số chỗ sửa chưa xuất bản. */
export async function dsTrang(): Promise<TrangTomTat[]> {
  return api<TrangTomTat[]>("/website/noi-dung/trang", { query: MOT_LAN });
}

export interface TrangDayDu {
  trang: TrangWeb;
  chu: ChuWeb[];
  danhSach: DanhSachWeb[];
}

export async function trangDayDu(id: string): Promise<TrangDayDu | null> {
  return hoacNull(api<TrangDayDu>(`/website/noi-dung/trang/${maDuong(id)}`));
}

export interface KetQuaTim {
  trang: string;
  tenTrang: string;
  section: string;
  tenSection: string;
  o: ChuWeb[];
}

/** Tìm chữ trên toàn web: không phân biệt dấu, hoa thường; đủ mọi từ. Tối đa 80 ô. */
export async function timChu(q: string): Promise<{ ds: KetQuaTim[]; tong: number }> {
  if (!q.trim()) return { ds: [], tong: 0 };
  return api<{ ds: KetQuaTim[]; tong: number }>("/website/noi-dung/tim", { query: { q: q.slice(0, 200) } });
}
