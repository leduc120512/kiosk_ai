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

export interface KetQuaGuiTuVan {
  daNhan: boolean;
  maYeuCau?: string;
}
