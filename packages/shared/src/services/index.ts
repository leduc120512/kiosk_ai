import { taoNguonApi, type CauHinhNguonApi } from "./nguon-api";
import type { KieuNguonDuLieu, NguonDuLieu } from "./nguon-du-lieu";
import { nguonTinh } from "./nguon-tinh";

export * from "./nguon-du-lieu";
export * from "./nguon-api";
export * from "./nguon-gui";
export { nguonTinh } from "./nguon-tinh";
export * from "./tro-ly";

/** Chọn nguồn dữ liệu theo cấu hình. Thiếu urlGoc thì quay về nguồn tĩnh. */
export function taoNguonDuLieu(kieu: KieuNguonDuLieu, api?: CauHinhNguonApi): NguonDuLieu {
  if (kieu === "api" && api?.urlGoc) return taoNguonApi(api);
  return nguonTinh;
}
