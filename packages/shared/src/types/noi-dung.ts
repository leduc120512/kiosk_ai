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
  | "dulieu"
  | "khien"
  | "bieudo"
  | "mat"
  | "lop"
  | "ma"
  | "nguoi"
  | "tainghe"
  | "sach"
  | "vi"
  | "dongho"
  | "tim"
  | "tenlua"
  | "vong"
  | "phichcam"
  | "lich"
  | "sao"
  | "khoa"
  | "danhsach"
  | "qua";

/** Video bật trong hộp phát (NutVideo). Phải có `tep` hoặc `youtube`. */
export interface Video {
  ten: string;
  /** File mp4 (H.264) trong public/video, vd "/video/kiosk.mp4", hoặc video tải lên ở quản trị "/kho-video/kiosk.mp4". Thay video thì đổi luôn tên file vì trình duyệt giữ bản cũ rất lâu. */
  tep?: string;
  /** Mã video YouTube (phần sau "v="). Có mã này thì phát từ YouTube, không dùng `tep`. */
  youtube?: string;
  /** Ảnh hiện trong lúc chờ video, webp 1280x720 trong public/images/video. */
  anhBia: string;
  /** Giây. */
  thoiLuong: number;
  /** Dòng nhỏ dưới video, vd "Hoạt cảnh minh hoạ, dữ liệu mẫu." */
  ghiChu?: string;
}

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
  /** Câu nói thêm, trên web hiện ra khi rê chuột vào thẻ (ChuDoLen), trên mobile hiện sẵn. */
  chiTiet?: string;
  /** Trang giải pháp tương ứng, vd "/giai-phap/chatbot-da-kenh". */
  duongDan?: string;
}

export interface GiaiPhap {
  slug: string;
  bieuTuong: KhoaBieuTuong;
  nhan: string;
  tieuDe: string;
  moTaNgan: string;
  noiDung: string[];
  /** Khung hình bên cạnh chữ hiện gì: "chu" (hoạt cảnh chữ, mặc định), "video" (`video`, tự phát khi cuộn tới), "anh" (`anh`). */
  loaiKhung?: "chu" | "video" | "anh";
  /** Ảnh webp trong khung hình (khi `loaiKhung` là "anh"), cũng là ảnh chia sẻ của trang chi tiết. */
  anh?: string;
  /** Mô tả ảnh (alt) của `anh`. */
  moTaAnh?: string;
  /** Ảnh nhỏ webp trên ô chọn nhanh ở banner trang Giải pháp. */
  anhNho: string;
  /**
   * Ảnh nền banner đầu trang chi tiết: webp trong public/images, rộng từ 960px (ảnh nhỏ hơn bị vỡ khi phủ cả banner),
   * đúng nội dung giải pháp, không trùng ảnh banner trang Giải pháp và không dùng chung với giải pháp khác.
   * Thiếu thì banner chỉ có nền tối.
   */
  anhNen?: string;
  /** Mô tả ảnh nền (alt). Có `anhNen` thì phải có. */
  moTaAnhNen?: string;
  /** Ảnh nền riêng cho mobile (dưới 640px), khung dọc 3:4. Thiếu thì mobile dùng `anhNen`. Cùng nội dung nên dùng chung alt. */
  anhNenMobile?: string;
  /** Tên gọn, dùng ở ô chọn nhanh và nhãn khối trang Giải pháp. */
  ten: string;
  /** Một câu ngắn dưới tên gọn. */
  tomTat: string;
  /** Câu nêu lợi ích, làm tiêu đề khối (h2) ở trang Giải pháp. */
  loiIch: string;
  gioiThieu: string;
  phuHop: string[];
  nhanDuoc: string[];
  /**
   * Tình huống minh hoạ (không phải khách hàng thật), hiện ở trang chi tiết. Không ghi tên đơn vị hay con số kết quả.
   * Để tuỳ chọn vì nguồn API có thể chưa trả trường này; thiếu thì trang chi tiết ẩn khối ví dụ.
   */
  viDu?: ViDuGiaiPhap[];
  /** Có video thì hiện nút "Xem video" ở trang chủ, trang chi tiết; `loaiKhung` là "video" thì tự phát trong khung hình. */
  video?: Video;
}

/** Một tình huống minh hoạ cách dùng giải pháp. */
export interface ViDuGiaiPhap {
  /** Ngành hoặc loại đơn vị, vd "Shop thời trang online". */
  nganh: string;
  /** Việc đang gặp, kể bằng việc hằng ngày. */
  tinhHuong: string;
  /** AI làm gì trong tình huống đó. */
  aiLam: string;
}

export interface BuocTrienKhai {
  id: string;
  tieuDe: string;
  moTa: string;
  /** Ảnh webp trong public/images. */
  anh: string;
  moTaAnh: string;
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

/** Màu ảnh bìa vẽ sẵn, dùng khi bài chưa có ảnh. */
export type MauBia = "xanh" | "toi" | "nhat" | "xam";

export interface BaiViet {
  slug: string;
  chuDe: string;
  tieuDe: string;
  tomTat: string;
  noiDung: string[];
  anh?: string;
  /** Mô tả ảnh (alt). Có `anh` thì phải có. */
  moTaAnh?: string;
  /** Có video thì ảnh bìa có nút phát ngay tại ảnh, cả trong bài lẫn ở thẻ bài trong danh sách. */
  video?: Video;
  /** Ảnh bìa vẽ sẵn khi chưa có `anh`. */
  bieuTuong: KhoaBieuTuong;
  mauBia: MauBia;
  phutDoc: number;
  /** Bài to ở đầu trang Tin tức. */
  noiBat?: boolean;
  /** Ẩn khỏi Google: vẫn xem được trên web nhưng có noindex, không vào sitemap (bài chưa biên tập xong, bài nội bộ). */
  khongIndex?: boolean;
  /** ISO 8601. */
  ngayDang: string;
  tacGia: string;
}

export interface ViTriTuyenDung {
  id: string;
  ten: string;
  bieuTuong: KhoaBieuTuong;
  /** Ngành nghề, cũng là ô lọc ở trang Tuyển dụng. */
  phongBan: string;
  diaDiem: string;
  hinhThuc: "toan-thoi-gian" | "ban-thoi-gian" | "thuc-tap";
  kinhNghiem: string;
  /** Triệu đồng mỗi tháng, không có `den` là "từ ... trở lên". Bỏ trống là thoả thuận. */
  luong?: { tu: number; den?: number };
  /** ISO 8601. Quá hạn thì không hiện nữa. */
  hanNop: string;
  viecLam: string[];
  yeuCau: string[];
  diemCong: string[];
  /** Cần người ngay: nhãn "Tuyển gấp" (đỏ, chấm nhấp nháy) thay "Đang tuyển", và được xếp lên đầu danh sách. */
  tuyenGap?: boolean;
  /** Ẩn khỏi Google: có noindex, không vào sitemap (tin chưa chốt lương, hạn nộp). */
  khongIndex?: boolean;
}

export interface DuLieuTrangChu {
  nganhNghe: NganhNghe[];
  tinhNang: TinhNang[];
  giaiPhapNoiBat: GiaiPhap[];
  buocTrienKhai: BuocTrienKhai[];
  goiDichVu: GoiDichVu[];
  cauHoi: CauHoi[];
}
