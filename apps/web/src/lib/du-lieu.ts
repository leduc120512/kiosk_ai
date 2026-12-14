import { taoNguonDuLieu, type KieuNguonDuLieu } from "@kiosk-web/shared/services";

const kieu: KieuNguonDuLieu = process.env.NEXT_PUBLIC_NGUON_DU_LIEU === "api" ? "api" : "tinh";

/**
 * Điểm DUY NHẤT web lấy dữ liệu. Page gọi `duLieu.layXxx()`.
 * Hiện tại: data tĩnh. Có backend: đặt NEXT_PUBLIC_NGUON_DU_LIEU=api + NEXT_PUBLIC_API_URL.
 */
export const duLieu = taoNguonDuLieu(kieu, {
  urlGoc: process.env.NEXT_PUBLIC_API_URL ?? "",
});
