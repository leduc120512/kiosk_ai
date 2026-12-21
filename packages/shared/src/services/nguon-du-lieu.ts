import type {
  BaiViet,
  ChinhSach,
  DuLieuTrangChu,
  GiaiPhap,
  DuLieuChung,
  HoSoUngTuyen,
  KemForm,
  KetQuaGui,
  KetQuaGuiTuVan,
  ViTriTuyenDung,
  YeuCauTuVan,
} from "../types";

/**
 * Hợp đồng lấy dữ liệu của web khách. Page và component CHỈ gọi qua interface này; bản cài là `taoNguonApi`
 * (cổng công khai /website/cong của apps/api). App mobile sau này dùng lại đúng hợp đồng này.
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
  /** Chữ đã sửa ở quản trị và thông tin chung (tên, liên hệ, menu, chân trang). */
  layDuLieuChung(): Promise<DuLieuChung>;
  guiYeuCauTuVan(yeuCau: YeuCauTuVan, kem?: KemForm): Promise<KetQuaGuiTuVan>;
  dangKyNhanTin(email: string, kem?: KemForm): Promise<KetQuaGui>;
  guiHoSoUngTuyen(hoSo: HoSoUngTuyen, kem?: KemForm): Promise<KetQuaGui>;
  /** Báo đã mở bài viết (cộng lượt xem, backend tự bỏ lượt xem lại). */
  demLuotXem(slug: string): Promise<void>;
}
