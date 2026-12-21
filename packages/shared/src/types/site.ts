import type { Video } from "./noi-dung";

export interface MucMenu {
  nhan: string;
  duongDan: string;
  /** true: mục chưa làm, bấm vào hiện thông báo "đang phát triển". */
  dangPhatTrien?: boolean;
}

export interface MangXaHoi {
  facebook: string;
  youtube: string;
  tiktok: string;
  linkedin: string;
}

export interface ThongTinLienHe {
  /** Tên pháp lý trên giấy phép. Để trống: footer dùng tenDayDu. */
  tenPhapLy: string;
  /** Mã số doanh nghiệp / GPĐKKD kèm nơi cấp. Để trống: footer không hiện dòng này. */
  maSoDoanhNghiep: string;
  hotline: string;
  email: string;
  diaChi: string;
  /** Số Zalo (chỉ chữ số). Để trống: nút Zalo nổi mở popup liên hệ thay vì mở Zalo. */
  zalo: string;
  /** Tên trang Facebook (m.me/<ten>). Để trống: nút Messenger nổi mở popup liên hệ. */
  messenger: string;
  /** Từng dòng giờ làm việc, hiện ở footer. */
  gioLamViec: string[];
  /** Link mạng xã hội đầy đủ (https://...). Để trống: không hiện biểu tượng đó. */
  mangXaHoi: MangXaHoi;
}

export interface CauHinhSite {
  ten: string;
  tenDayDu: string;
  moTa: string;
  /** URL gốc, không có dấu "/" cuối. Dùng cho canonical, sitemap, OG. */
  urlGoc: string;
  ngonNgu: string;
  menuChinh: MucMenu[];
  lienHe: ThongTinLienHe;
  /** Chính sách, điều khoản ở footer. Trang chưa làm thì đặt dangPhatTrien. */
  chinhSach: MucMenu[];
  /** Video giới thiệu chung: ảnh đầu trang Giới thiệu và banner trang Giải pháp. Bỏ trống thì hai chỗ đó không có nút xem video. */
  videoGioiThieu?: Video;
}

/** Dữ liệu chung cả web lấy từ backend: chữ đã sửa ở quản trị (khoá là chữ gốc đã chuẩn hoá), thông tin chung đã xuất bản. */
export interface DuLieuChung {
  chu: Record<string, string>;
  /** null: chưa có bản trong quản trị, web dùng CAU_HINH_SITE trong code. */
  site: CauHinhSite | null;
}
