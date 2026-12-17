import type {
  BaiViet,
  ChinhSach,
  DuLieuTrangChu,
  GiaiPhap,
  HoSoUngTuyen,
  KetQuaGui,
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
  /** Các trang chính sách, điều khoản ở footer. */
  layDanhSachChinhSach(): Promise<ChinhSach[]>;
  layChinhSach(slug: string): Promise<ChinhSach | null>;
  /** Chỉ trả vị trí còn hạn nộp. */
  layViTriTuyenDung(): Promise<ViTriTuyenDung[]>;
  guiYeuCauTuVan(yeuCau: YeuCauTuVan): Promise<KetQuaGuiTuVan>;
  dangKyNhanTin(email: string): Promise<KetQuaGui>;
  guiHoSoUngTuyen(hoSo: HoSoUngTuyen): Promise<KetQuaGui>;
}

export type KieuNguonDuLieu = "tinh" | "api";
