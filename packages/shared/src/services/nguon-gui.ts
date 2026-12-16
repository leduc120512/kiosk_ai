import { taoNguonApi, type CauHinhNguonApi } from "./nguon-api";
import type { KieuNguonDuLieu, NguonDuLieu } from "./nguon-du-lieu";

/**
 * Phần GỬI của nguồn dữ liệu (form chạy ở trình duyệt: liên hệ, nhận tin, ứng tuyển).
 * Tách khỏi nguonTinh vì nguonTinh import toàn bộ data tĩnh: form dùng nó thì cả data tin tức,
 * tuyển dụng, giải pháp bị tải xuống trình duyệt ở mọi trang.
 */
export type NguonGui = Pick<NguonDuLieu, "guiYeuCauTuVan" | "dangKyNhanTin" | "guiHoSoUngTuyen">;

/** Chưa có backend: không gửi đi đâu. Tư vấn chỉ báo đã nhận, hai form kia báo đang chạy thử. */
export const guiTinh: NguonGui = {
  async guiYeuCauTuVan() {
    return { daNhan: true };
  },
  async dangKyNhanTin() {
    return { daNhan: false, chayThu: true };
  },
  async guiHoSoUngTuyen() {
    return { daNhan: false, chayThu: true };
  },
};

/** Chọn nguồn gửi theo cấu hình, cùng quy tắc với taoNguonDuLieu. */
export function taoNguonGui(kieu: KieuNguonDuLieu, api?: CauHinhNguonApi): NguonGui {
  if (kieu === "api" && api?.urlGoc) return taoNguonApi(api);
  return guiTinh;
}
