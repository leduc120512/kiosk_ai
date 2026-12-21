import type { BaiVietLuu } from "@/lib/kieu";
import { api, apiTrang, hoacNull } from "@/lib/api";
import type { Trang } from "@/lib/phan-trang";

/** Đọc bài viết cho các trang quản trị: gọi backend (chỉ chạy ở máy chủ Next). */

/** Bài trong danh sách (backend không gửi nội dung bài). */
export type BaiTomTat = Omit<BaiVietLuu, "noiDung">;

export async function dsBaiViet(tab: string, chuDe: string, q: string, trang: number): Promise<Trang<BaiTomTat>> {
  return apiTrang<BaiTomTat>("/website/bai-viet", trang, { trangThai: tab || "tat-ca", chuDe, q: q.trim() });
}

export async function demBaiViet(): Promise<Record<string, number>> {
  return api<Record<string, number>>("/website/bai-viet/dem");
}

/** Một bài theo id; không có thì null. */
export async function motBai(id: string): Promise<BaiVietLuu | null> {
  if (!/^[a-z0-9-]{1,100}$/.test(id)) return null;
  return hoacNull(api<BaiVietLuu>(`/website/bai-viet/${id}`));
}
