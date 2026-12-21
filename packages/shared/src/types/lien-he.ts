export const NHU_CAU_TU_VAN = [
  "Trợ lý AI cho phần mềm",
  "Kiosk AI",
  "AI đọc chứng từ",
  "Xây AI riêng",
  "Chưa rõ, cần tư vấn",
] as const;

export type NhuCauTuVan = (typeof NHU_CAU_TU_VAN)[number];

export interface YeuCauTuVan {
  hoTen: string;
  soDienThoai: string;
  congTy?: string;
  nhuCau: NhuCauTuVan;
  moTa?: string;
}

/** Kết quả gửi đăng ký nhận tin, hồ sơ ứng tuyển. */
export interface KetQuaGui {
  daNhan: boolean;
}

export interface KetQuaGuiTuVan {
  daNhan: boolean;
  maYeuCau?: string;
}

/**
 * Thông tin kèm theo mỗi lần gửi form (không phải dữ liệu khách điền): khách gửi từ đâu, bằng chứng đồng ý,
 * hai dấu hiệu chống bot (ô bẫy, mốc mở form). Backend kiểm lại hết.
 */
export interface KemForm {
  /** Form nào gửi: form cuối trang, popup, khung trợ lý. */
  nguon?: "form-lien-he" | "popup-lien-he" | "tro-ly";
  /** Đường dẫn trang khách đang xem. */
  trang?: string;
  /** Khách đã tích ô đồng ý xử lý dữ liệu cá nhân. */
  dongY?: boolean;
  /** Mốc mở form (Date.now()). */
  moLuc?: number;
  /** Giá trị ô bẫy (người thật để trống). */
  bay?: string;
}
