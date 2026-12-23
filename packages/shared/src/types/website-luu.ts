/** Kiểu dữ liệu lưu trong MongoDB của phần quản trị website (backend ghi, trang quản trị đọc qua API). Bảng có tiền tố web_. */
import type { Video, ViTriTuyenDung } from "./noi-dung";

/** Một trang của web (hoặc nhóm "Toàn web"), kèm danh sách section theo đúng thứ tự trên web. */
export interface TrangWeb {
  _id: string;
  ten: string;
  /** Đường dẫn trên web, trống với nhóm "Toàn web". */
  url: string;
  thuTu: number;
  section: SectionWeb[];
}

export interface SectionWeb {
  id: string;
  ten: string;
  /** Một dòng nói section nằm đâu, gồm gì. */
  mo: string;
  /** Tệp code chứa chữ của section (để lập trình viên tìm). */
  tep: string[];
  /** Nội dung từng mục sửa ở mục khác của quản trị (bai-viet, tuyen-dung, giai-phap, chinh-sach). */
  muc?: string;
  /** Khoá danh sách lặp của section trong bảng danh_sach_web. */
  ds?: string;
}

/** Một ô chữ trên web. _id dạng "trang|section|số thứ tự". */
export interface ChuWeb {
  _id: string;
  trang: string;
  section: string;
  thuTu: number;
  nhan: string;
  tep: string;
  /** Dòng trong tệp code lúc kê (0 nếu không rõ). */
  dong: number;
  /** Chữ gốc trong code, dùng để kiểm giữ đủ chỗ {…}. */
  goc: string;
  /** Chữ đang chạy trên web. */
  giaTri: string;
  /** Chữ đang sửa, chưa xuất bản. null nếu không sửa. */
  banNhap: string | null;
  /** Chữ bỏ dấu, chữ thường của giaTri và banNhap, để tìm. */
  timKiem: string;
  suaBoi?: string;
  suaLuc?: Date;
}

export interface CotDanhSach {
  k: string;
  nhan: string;
}
export type DongDanhSach = Record<string, string>;

/** Danh sách lặp trong một section (tính năng, các bước, gói giá, câu hỏi, ngành). _id dạng "trang|section". */
export interface DanhSachWeb {
  _id: string;
  trang: string;
  section: string;
  /** Khoá trong DU_LIEU_TRANG_CHU. */
  nguon: string;
  cot: CotDanhSach[];
  /** Cột nhập nhiều dòng (mỗi dòng một ý) thì lưu nối bằng xuống dòng. */
  cotNhieuDong: string[];
  giaTri: DongDanhSach[];
  banNhap: DongDanhSach[] | null;
  suaBoi?: string;
  suaLuc?: Date;
}

/** Bản ghi có nháp và phiên bản (giải pháp, chính sách). _id là slug. */
export interface BanGhiNoiDung<T> {
  _id: string;
  thuTu: number;
  giaTri: T;
  banNhap: T | null;
  phienBan: number;
  xuatBanLuc: Date | null;
  xuatBanBoi?: string;
  suaBoi?: string;
  suaLuc?: Date;
}

/** Một chỗ sửa ở mục Trang: ô chữ (chuỗi) hoặc cả danh sách lặp (mảng dòng), chữ đang chạy và chữ mới. */
export interface ChoSua {
  id: string;
  trang: string;
  /** Nằm ở đâu, vd "Trang chủ › Banner". */
  noi: string;
  cu: string | DongDanhSach[];
  moi: string | DongDanhSach[];
  /** Cột của danh sách lặp (chỉ có khi là danh sách). */
  cot?: CotDanhSach[];
}

export interface NhatKy {
  /** Tên lúc thao tác. */
  ai: string;
  /** Id tài khoản. Dòng ghi trước 23/12/2026 và dòng của hệ thống không có. */
  aiId?: string;
  viec: string;
  luc: Date;
  /** Xuất bản ở mục Trang: từng chỗ đã đổi, để xem lại và khôi phục chữ cũ. */
  chiTiet?: ChoSua[];
  /** Xuất bản giải pháp, chính sách, thông tin chung: cả bản trước đó, để khôi phục. */
  banCu?: { loai: string; slug: string; giaTri: unknown };
}

/** Một dòng nhật ký trả ra trang quản trị: chi tiết lấy riêng khi bấm xem. */
export type DongNhatKy = Omit<NhatKy, "aiId" | "chiTiet" | "banCu"> & { id: string; soChiTiet: number };

/** Kết quả trả về của mọi server action. `trung`: chỗ này vừa được sửa ở nơi khác, chưa lưu để khỏi đè lên. */
export type KetQua = { ok: true; thongBao?: string } | { ok: false; loi: string; trung?: true };

/* ---------- Các mục làm theo bản xem trước (Khách liên hệ, Bài viết, Tuyển dụng, Thư viện ảnh, Thông tin chung) ---------- */

/** Một dòng lịch sử của một bản ghi (ai làm gì, lúc nào). */
export interface DongLichSu {
  luc: Date;
  ai: string;
  viec: string;
}

export type TrangThaiYeuCau = "moi" | "da-lien-he" | "dang-tu-van" | "da-bao-gia" | "thanh-cong" | "khong-phu-hop" | "rac";
export type NguonYeuCau = "form-lien-he" | "popup-lien-he" | "tro-ly";

/** Yêu cầu tư vấn khách để lại (form, popup, trợ lý). _id là mã yêu cầu, vd KA-261219-0001. */
export interface YeuCauLuu {
  _id: string;
  luc: Date;
  hoTen: string;
  soDienThoai: string;
  congTy: string;
  nhuCau: string;
  moTa: string;
  nguon: NguonYeuCau;
  /** Trang khách đang xem lúc gửi. */
  trang: string;
  trangThai: TrangThaiYeuCau;
  phuTrach: string;
  ghiChu: string;
  /** Lần lưu phần xử lý gần nhất, để hai người không đè lên nhau. */
  suaBoi?: string;
  suaLuc?: Date;
  /** Bằng chứng đồng ý xử lý dữ liệu cá nhân (docs/BACKEND.md mục 6.2). */
  dongY?: { luc: Date; phienBan: number };
  lichSu: DongLichSu[];
  /** Chữ bỏ dấu của tên, số, mã, công ty, để tìm. */
  timKiem: string;
}

export type TrangThaiNhanTin = "cho-xac-nhan" | "dang-nhan" | "da-huy";

/** Email đăng ký nhận bản tin. _id là email (chữ thường). */
export interface NhanTinLuu {
  _id: string;
  trangThai: TrangThaiNhanTin;
  nguon: string;
  luc: Date;
  huyLuc?: Date;
}

export type TrangThaiBai = "nhap" | "da-dang" | "an" | "da-xoa";

/** Bài viết. Giữ đúng các trường của BaiViet (packages/shared) để web đọc thẳng. _id là slug. */
export interface BaiVietLuu {
  _id: string;
  slug: string;
  chuDe: string;
  tieuDe: string;
  tomTat: string;
  noiDung: string[];
  anh: string;
  moTaAnh: string;
  bieuTuong: string;
  mauBia: string;
  phutDoc: number;
  noiBat: boolean;
  khongIndex: boolean;
  /** Video phát ngay tại ảnh bìa (tệp mp4 của web hoặc YouTube). Không có thì bỏ trường. */
  video?: Video;
  /** ISO 8601. */
  ngayDang: string;
  tacGia: string;
  trangThai: TrangThaiBai;
  luotXem: number;
  suaBoi?: string;
  suaLuc?: Date;
  xoaLuc?: Date;
}

export type TrangThaiViTri = "dang-tuyen" | "tam-dung" | "da-dong";

/** Vị trí tuyển dụng: các trường của ViTriTuyenDung (packages/shared) + phần quản trị. _id là id vị trí. */
export interface ViTriLuu {
  _id: string;
  giaTri: ViTriTuyenDung;
  trangThai: TrangThaiViTri;
  soLuong: number;
  /** Lý do khi tạm dừng, đóng. */
  lyDo?: string;
  thuTu: number;
  suaBoi?: string;
  suaLuc?: Date;
}

export type TrangThaiHoSo = "moi" | "da-xem" | "phong-van" | "dat" | "khong-dat";

/** Hồ sơ ứng tuyển. _id là mã hồ sơ, vd HS-261219-0001. */
export interface HoSoLuu {
  _id: string;
  /** id vị trí, rỗng là hồ sơ chung. */
  viTri: string;
  hoTen: string;
  soDienThoai: string;
  email: string;
  kinhNghiem: string;
  lienKet: string;
  gioiThieu: string;
  /** CV ứng viên gửi: tên tệp gốc, dung lượng, đuôi tệp lưu trong kho riêng của backend (tệp tên là mã hồ sơ). */
  cv?: { ten: string; kb: number; duoi?: ".pdf" | ".doc" | ".docx" };
  nguon: string;
  luc: Date;
  trangThai: TrangThaiHoSo;
  phongVan?: { ngay: string; gio: string; nguoi: string[]; diaDiem: string };
  ketQua?: { diem?: string; nhanXet?: string; lyDo?: string };
  /** Lần lưu phần xử lý gần nhất, để hai người không đè lên nhau. */
  suaBoi?: string;
  suaLuc?: Date;
  dongY?: { luc: Date; phienBan: number };
  lichSu: DongLichSu[];
  timKiem: string;
}

/** Ảnh trong thư viện. `duong` là đường dẫn web, vd /images/cuahang.webp. */
export interface AnhLuu {
  _id: string;
  ten: string;
  duong: string;
  thuMuc: string;
  rong: number;
  cao: number;
  kb: number;
  alt: string;
  luc: Date;
  /** Xoá mềm: ảnh giao diện không còn trong code web, hoặc ảnh tải lên đã bị xoá khỏi thư viện (tệp trong kho vẫn giữ). */
  xoaLuc?: Date;
}

/**
 * Một chỗ đang dùng ảnh. Đường dẫn luôn bắt đầu bằng "/", không kèm tên miền: mở theo đúng host người dùng đang đứng.
 */
export interface ChoDungAnh {
  ten: string;
  /** Trang trên web khách, vd "/tin-tuc/abc". null khi chưa hiện trên web (bản nháp, bài đang ẩn). */
  xem: string | null;
  /** Màn sửa trong quản trị, chưa gồm "/quan-tri", vd "/bai-viet/abc". null khi ảnh nằm trong code. */
  sua: string | null;
}

/** Phòng ban nhận yêu cầu, tài khoản SMTP gửi thư (mật khẩu chỉ ghi, không trả ra giao diện). */
export interface PhongBanLuu {
  _id: string;
  ten: string;
  email: string;
  thuTu: number;
  /**
   * Tên nhân viên của phòng (sửa ở Thông tin chung > Phòng ban). Gộp tên của mọi phòng là danh sách người nhận việc
   * (giao yêu cầu tư vấn, phỏng vấn ứng viên). Gộp vào ERP thì lấy từ Nhân sự ERP.
   */
  thanhVien?: string[];
  smtp?: { may: string; cong: number; baoMat: "ssl" | "starttls"; taiKhoan: string; coMatKhau: boolean };
  /** Mật khẩu SMTP đã mã hoá (AES-256-GCM, khoá ở biến SMTP_KHOA). Không bao giờ gửi ra trình duyệt. */
  smtpMatKhau?: string;
  suaBoi?: string;
  suaLuc?: Date;
}

/** Một lượt gửi ở cổng công khai (đếm giới hạn). Tự xoá sau 24 giờ. */
export interface LuotGui {
  khoa: string;
  luc: Date;
}

/** Một lần chặn spam. Tự xoá sau 30 ngày. IP đã che phần cuối. */
export interface ChanSpam {
  luc: Date;
  loai: string;
  cong: string;
  ip: string;
  /** Số lần bị chặn gộp trong một phút (bản ghi cũ không có thì tính 1). */
  soLan?: number;
}

/**
 * Tài khoản đăng nhập trang quản trị (bảng web_nguoi_dung). Mật khẩu chỉ lưu bản băm scrypt, không bao giờ gửi ra API.
 * Gộp vào ERP thì bỏ bảng này, dùng tài khoản ERP.
 */
export interface NguoiDungLuu {
  _id: string;
  /** Tên đăng nhập, chữ thường, không dấu, duy nhất trong các tài khoản chưa xoá. */
  taiKhoan: string;
  hoTen: string;
  matKhauBam: string;
  trangThai: TrangThaiTaiKhoan;
  /** Mật khẩu do người khác đặt (tạo mới, đặt lại): lần đăng nhập tới phải đổi rồi mới dùng được quản trị. */
  phaiDoiMatKhau: boolean;
  taoLuc: Date;
  taoBoi: string;
  suaLuc: Date;
  dangNhapLuc?: Date;
  /** Xoá mềm: tài khoản xoá không đăng nhập được, không hiện trong danh sách, tên đăng nhập dùng lại được. */
  daXoa: boolean;
  xoaLuc?: Date;
}

export type TrangThaiTaiKhoan = "hoat-dong" | "da-khoa";

/** Một phiên đăng nhập (bảng web_phien). Đăng xuất, đổi mật khẩu, khoá tài khoản thì xoá phiên; tới hạn tự xoá. */
export interface PhienLuu {
  _id: string;
  nguoiDungId: string;
  taoLuc: Date;
  hetHan: Date;
}

/** Tài khoản trả ra trang quản trị (không có mật khẩu). */
export interface TaiKhoan {
  id: string;
  taiKhoan: string;
  hoTen: string;
  trangThai: TrangThaiTaiKhoan;
  phaiDoiMatKhau: boolean;
  taoLuc: Date;
  taoBoi: string;
  dangNhapLuc: Date | null;
}

/** Bộ đếm theo ngày để sinh mã yêu cầu, hồ sơ (KA-261219-0001). _id: "KA-261219". */
export interface BoDem {
  _id: string;
  so: number;
}
