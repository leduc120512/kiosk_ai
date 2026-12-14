import type {
  BaiViet,
  DuLieuTrangChu,
  GiaiPhap,
  KetQuaGuiTuVan,
  ViTriTuyenDung,
  YeuCauTuVan,
} from "../types";

/**
 * Hợp đồng lấy dữ liệu. Page và component CHỈ gọi qua interface này,
 * không import thẳng data tĩnh, để sau đổi sang backend không phải sửa giao diện.
 */
export interface NguonDuLieu {
  layTrangChu(): Promise<DuLieuTrangChu>;
  layDanhSachGiaiPhap(): Promise<GiaiPhap[]>;
  layGiaiPhap(slug: string): Promise<GiaiPhap | null>;
  layDanhSachBaiViet(): Promise<BaiViet[]>;
  layBaiViet(slug: string): Promise<BaiViet | null>;
  layViTriTuyenDung(locTheoDiaDiem?: string): Promise<ViTriTuyenDung[]>;
  guiYeuCauTuVan(yeuCau: YeuCauTuVan): Promise<KetQuaGuiTuVan>;
}

export type KieuNguonDuLieu = "tinh" | "api";
