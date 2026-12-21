import { taoNguonApi, type CauHinhNguonApi } from "./nguon-api";
import type { NguonDuLieu } from "./nguon-du-lieu";

/**
 * Phần GỬI của nguồn dữ liệu (form chạy ở trình duyệt: liên hệ, nhận tin, ứng tuyển, đếm lượt xem).
 * Form ở client chỉ cần bốn hàm này, không kéo phần đọc trang theo.
 */
export type NguonGui = Pick<NguonDuLieu, "guiYeuCauTuVan" | "dangKyNhanTin" | "guiHoSoUngTuyen" | "demLuotXem">;

/** Nguồn gửi: đi thẳng tới cổng công khai của backend, cùng cấu hình với nguồn đọc. */
export function taoNguonGui(api: CauHinhNguonApi): NguonGui {
  return taoNguonApi(api);
}
