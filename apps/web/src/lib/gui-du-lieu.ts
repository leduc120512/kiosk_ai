import { taoNguonGui, type KieuNguonDuLieu } from "@kiosk-web/shared/services";

const kieu: KieuNguonDuLieu = process.env.NEXT_PUBLIC_NGUON_DU_LIEU === "api" ? "api" : "tinh";

/**
 * Điểm DUY NHẤT form ở trình duyệt (component "use client") gửi dữ liệu đi: `guiDuLieu.guiXxx()`.
 * Không import `duLieu` (lib/du-lieu.ts) trong component client: nó kéo cả data tĩnh xuống trình duyệt.
 * Cùng cấu hình env với lib/du-lieu.ts.
 */
export const guiDuLieu = taoNguonGui(kieu, {
  urlGoc: process.env.NEXT_PUBLIC_API_URL ?? "",
});
