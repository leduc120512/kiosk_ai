import type { NhanTinLuu, YeuCauLuu } from "@kiosk-ai/shared/types";
import { api, apiTrang, hoacNull, maDuong } from "@/lib/api";
import type { Trang } from "@/lib/phan-trang";

/*
 * Đọc yêu cầu tư vấn, đăng ký nhận tin, lần chặn spam cho các trang Liên hệ: gọi backend (module website-khach).
 * Số điện thoại backend trả về đã che; số đầy đủ chỉ lấy qua layVaGhiSo (lib/so-dien-thoai.ts, có ghi nhật ký).
 */

export type DongYeuCau = Omit<YeuCauLuu, "lichSu" | "ghiChu" | "moTa" | "timKiem">;

export function dsYeuCau(loc: string, q: string, trang: number): Promise<Trang<DongYeuCau>> {
  return apiTrang<DongYeuCau>("/website/khach/yeu-cau", trang, { tt: loc, q });
}

export function demLienHe() {
  return api<{ moi: number; tong: number; troLy: number; dangNhan: number; theoTrangThai: Record<string, number> }>("/website/khach/dem");
}

/** Số lần chặn spam theo loại trong N ngày. */
export function demChanSpam(ngay: number) {
  return api<Record<string, number>>("/website/khach/chan-spam", { query: { ngay } });
}

export function motYeuCau(ma: string) {
  return hoacNull(api<Omit<YeuCauLuu, "timKiem">>(`/website/khach/yeu-cau/${maDuong(ma)}`));
}

export function dsNhanTin(trang: number): Promise<Trang<NhanTinLuu>> {
  return apiTrang<NhanTinLuu>("/website/khach/nhan-tin", trang);
}
