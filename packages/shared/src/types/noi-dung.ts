/** Kiểu dữ liệu nội dung trang. Khi có backend, API trả về đúng các kiểu này. */

/** Khoá biểu tượng, web vẽ bằng SVG, mobile vẽ bằng bộ icon riêng. */
export type KhoaBieuTuong =
  | "benhvien"
  | "nganhang"
  | "hanhchinh"
  | "banle"
  | "giaoduc"
  | "sanxuat"
  | "chat"
  | "kenh"
  | "kiosk"
  | "chungtu"
  | "agent"
  | "dulieu";

export interface NganhNghe {
  id: string;
  bieuTuong: KhoaBieuTuong;
  ten: string;
}

export interface TinhNang {
  id: string;
  bieuTuong: KhoaBieuTuong;
  tieuDe: string;
  moTa: string;
}

export interface GiaiPhap {
  slug: string;
  bieuTuong: KhoaBieuTuong;
  nhan: string;
  tieuDe: string;
  moTaNgan: string;
  noiDung: string[];
  /** Ảnh webp trong public/images, vd "/images/giai-phap/tro-ly.webp". */
  anh?: string;
}

export interface BuocTrienKhai {
  id: string;
  tieuDe: string;
  moTa: string;
}

export interface GoiDichVu {
  id: string;
  ten: string;
  moTa: string;
  gia: string;
  ghiChuGia: string;
  nutBam: string;
  noiBat: boolean;
  quyenLoi: string[];
}

export interface CauHoi {
  id: string;
  hoi: string;
  dap: string;
}

export interface BaiViet {
  slug: string;
  tieuDe: string;
  tomTat: string;
  noiDung: string[];
  anh?: string;
  /** ISO 8601. */
  ngayDang: string;
  tacGia: string;
}

export interface ViTriTuyenDung {
  id: string;
  ten: string;
  phongBan: string;
  diaDiem: string;
  hinhThuc: "toan-thoi-gian" | "ban-thoi-gian" | "thuc-tap";
  hanNop: string;
  moTa: string;
}

export interface DuLieuTrangChu {
  nganhNghe: NganhNghe[];
  tinhNang: TinhNang[];
  giaiPhapNoiBat: GiaiPhap[];
  buocTrienKhai: BuocTrienKhai[];
  goiDichVu: GoiDichVu[];
  cauHoi: CauHoi[];
}
