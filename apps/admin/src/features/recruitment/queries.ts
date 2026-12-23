import type { HoSoLuu, TrangThaiHoSo, ViTriLuu } from "@kiosk-ai/shared/types";
import { api, apiTrang, hoacNull, maDuong } from "@/lib/api";
import type { Trang } from "@/lib/phan-trang";

/*
 * Đọc vị trí tuyển dụng, hồ sơ ứng tuyển, lịch phỏng vấn: gọi backend (module website-tuyen-dung).
 * Số điện thoại backend trả về đã che; số đầy đủ chỉ lấy qua layVaGhiSo (lib/so-dien-thoai.ts, có ghi nhật ký).
 */

/** Vị trí tuyển dụng ít dòng: lấy một lần tối đa 200. */
const MOT_LAN = 200;

export type ViTriCoHoSo = ViTriLuu & { hoSo: { tong: number; moi: number; dat: number } };

export function dsViTri() {
  return api<ViTriCoHoSo[]>("/website/tuyen-dung/vi-tri", { query: { limit: MOT_LAN } });
}

export function motViTri(id: string) {
  // chuaXong: số hồ sơ chưa có kết quả, để nhắc trước khi đóng vị trí.
  return hoacNull(api<ViTriLuu & { chuaXong: number }>(`/website/tuyen-dung/vi-tri/${maDuong(id)}`));
}

/** Số cho các thẻ đầu trang Tuyển dụng (mọi hồ sơ, cả hồ sơ chung). */
export function demHoSo() {
  return api<{ tong: number; theoTrangThai: Record<string, number> }>("/website/tuyen-dung/dem");
}

/** `soTrung`: số hồ sơ khác cùng vị trí của cùng ứng viên (chung số điện thoại hoặc email). */
export type DongHoSo = Omit<HoSoLuu, "lichSu" | "gioiThieu" | "timKiem"> & { soTrung: number };
export type HoSoCungNguoi = { _id: string; viTri: string; luc: Date; trangThai: TrangThaiHoSo };

export function dsHoSo(viTri: string, tt: string, q: string, trang: number): Promise<Trang<DongHoSo>> {
  return apiTrang<DongHoSo>("/website/tuyen-dung/ho-so", trang, { viTri, tt, q });
}

export function motHoSo(ma: string) {
  return hoacNull(api<Omit<HoSoLuu, "timKiem"> & { cungNguoi: HoSoCungNguoi[] }>(`/website/tuyen-dung/ho-so/${maDuong(ma)}`));
}

export type DongLich = Pick<HoSoLuu, "_id" | "hoTen" | "viTri" | "phongVan">;

/** Hồ sơ đang hẹn phỏng vấn, sớm trước. */
export function lichPhongVan(trang: number): Promise<Trang<DongLich>> {
  return apiTrang<DongLich>("/website/tuyen-dung/lich-phong-van", trang);
}
