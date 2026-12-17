/**
 * Kiểu dữ liệu 7 trang chính sách, điều khoản (link ở footer). Một trang gồm nhiều mục đánh số, mỗi mục gồm nhiều khối.
 *
 * Chữ trong trang viết được 2 ký hiệu:
 * - `[[14 ngày]]`: thông tin TẠM, chờ chốt. Web tô vàng, và trang còn chỗ này thì chưa cho Google lập chỉ mục. Chốt xong thì bỏ ngoặc.
 * - `{ho-tro-bao-hanh|chính sách hỗ trợ}`: link sang trang chính sách khác (slug, rồi tới chữ hiện ra).
 */

/** Khoá biểu tượng hai lớp màu, web vẽ ở features/chinh-sach/HinhHaiLop.tsx. */
export type KhoaHinh =
  | "an"
  | "bieudo"
  | "but"
  | "camlai"
  | "can"
  | "canhan"
  | "canhbao"
  | "chat"
  | "chon"
  | "chungtu"
  | "cookie"
  | "dienthoai"
  | "dongho"
  | "dulieu"
  | "dung"
  | "ghim"
  | "gui"
  | "hoadon"
  | "hopdong"
  | "khien"
  | "khoa"
  | "kiemlai"
  | "kiosk"
  | "lich"
  | "lop"
  | "ma"
  | "mat"
  | "may"
  | "maychu"
  | "maydam"
  | "motnguoi"
  | "nganhang"
  | "nguoi"
  | "qua"
  | "robot"
  | "sao"
  | "tai"
  | "tainghe"
  | "tenlua"
  | "thu"
  | "tienve"
  | "toanha"
  | "vantay"
  | "vi"
  | "vong"
  | "xacnhan"
  | "xoa";

/** Thẻ có biểu tượng, tiêu đề và một câu mô tả. */
export interface TheCoHinh {
  hinh: KhoaHinh;
  tieuDe: string;
  moTa: string;
}

/** Nhãn bo tròn: xám là trung tính, xanh là một phần, xanh lá là có lợi cho khách. */
export interface NhanMau {
  mau: "xam" | "xanh" | "xanhla";
  chu: string;
}

/** Một ô bảng: chữ thường, hoặc chữ kèm biểu tượng, chấm mức độ; hoặc một nhãn màu. */
export type OBang = string | { chu: string; hinh: KhoaHinh } | { chu: string; mucDo: "khan-cap" | "cao" | "thuong" } | { nhan: NhanMau };

/** Một cột trong khối so sánh hai bên. `khong`: danh sách những thứ không có (gạch ngang thay dấu tích). */
export interface CotSoSanh {
  ten: string;
  hinh: KhoaHinh;
  mau: "xanh" | "xam" | "xanhla" | "khong";
  ds: string[];
}

export interface MocThoiGian {
  mau: "vang" | "cam" | "do" | "den" | "xanh" | "xam";
  khi: string;
  tieuDe: string;
  moTa: string;
}

export interface TinNhanMau {
  cua: "khach" | "ai";
  chu: string;
  /** Dòng nhỏ dưới câu trả lời của AI, vd nguồn tài liệu. */
  ghiChu?: { hinh: KhoaHinh; chu: string };
}

export type KhoiChinhSach =
  | { kieu: "doan"; chu: string }
  | { kieu: "luu-y"; chu: string }
  /** Cột đầu của mỗi hàng là tên hàng. */
  | { kieu: "bang"; cot: string[]; hang: OBang[][] }
  | { kieu: "cac-buoc"; ds: TheCoHinh[] }
  /** `haiCot`: thẻ rộng, biểu tượng nằm bên trái chữ. */
  | { kieu: "luoi-the"; ds: TheCoHinh[]; haiCot?: boolean }
  | { kieu: "khong-duoc"; ds: string[] }
  | { kieu: "so-sanh"; ds: CotSoSanh[] }
  | { kieu: "moc-thoi-gian"; ds: MocThoiGian[] }
  | { kieu: "hoi-dap"; doan: string[]; tin: TinNhanMau[] }
  | { kieu: "trang-thai"; ds: (TheCoHinh & { nhan: NhanMau })[] }
  /** Biểu đồ thanh: số ngày thực hiện và số ngày gia hạn tối đa. */
  | { kieu: "thoi-han"; ds: { viec: string; ngay: number; giaHan: number }[] }
  | { kieu: "so-lon"; so: string; nhan: string; chu: string }
  | { kieu: "nguoi-phu-trach"; ten: string; chucDanh: string; lienHe: { hinh: KhoaHinh; chu: string }[] }
  /** `tyLe` dạng "40%", bề rộng thanh tính theo số này. */
  | { kieu: "dot-thanh-toan"; ds: { tyLe: string; tieuDe: string; moTa: string }[] }
  | { kieu: "tai-khoan"; soTaiKhoan: string; chuTaiKhoan: string; nganHang: string; noiDung: { ma: string; nhan: string }[]; viDu: string }
  | { kieu: "o-so"; ds: { hinh: KhoaHinh; nhan: string; giaTri: string; moTa: string }[] }
  | { kieu: "kenh-ho-tro"; ds: { kenh: "hotline" | "zalo" | "email"; giaTri: string; moTa: string }[] }
  | { kieu: "gio-lam-viec"; ds: { ngay: string; gio: string }[] };

export interface MucChinhSach {
  ten: string;
  khoi: KhoiChinhSach[];
}

export interface ChinhSach {
  /** Cũng là đường dẫn trang, vd "dieu-khoan-dich-vu" ra "/dieu-khoan-dich-vu". Khớp với CAU_HINH_SITE.chinhSach. */
  slug: string;
  /** Tên trang, cũng là h1. */
  ten: string;
  /** Phần cuối của `ten` được tô màu trong h1. */
  chuNoi: string;
  /** Câu dẫn dưới h1. */
  moTa: string;
  /** Tiêu đề và mô tả cho Google, độ dài theo docs/SEO.md. */
  seo: { tieuDe: string; moTa: string };
  /** Ảnh banner .webp trong public/images. */
  anh: string;
  moTaAnh: string;
  /** Ngày bắt đầu áp dụng, dạng hiện ra cho người đọc. */
  apDungTu: string;
  /** ISO 8601. */
  capNhat: string;
  /** Ba ý chính nổi trên mép banner. */
  yChinh: TheCoHinh[];
  muc: MucChinhSach[];
  /** Slug bài viết hiện ở cuối trang. */
  baiLienQuan: string[];
}
