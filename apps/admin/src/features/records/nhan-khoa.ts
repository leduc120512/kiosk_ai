/** Nhãn tiếng Việt cho khoá dữ liệu của giải pháp, chính sách (ô sửa trong quản trị). */
export const NHAN_KHOA: Record<string, string> = {
  slug: "Đường dẫn", ten: "Tên", tenGon: "Tên gọn", chuNoi: "Phần chữ tô màu trong tiêu đề", moTa: "Mô tả", tieuDe: "Tiêu đề", nhan: "Nhãn",
  moTaNgan: "Mô tả ngắn (dưới tiêu đề)", noiDung: "Nội dung", anh: "Ảnh", anhNho: "Ảnh nhỏ (ô chọn nhanh)", anhNen: "Ảnh nền banner",
  anhNenMobile: "Ảnh nền trên điện thoại", moTaAnh: "Mô tả ảnh (alt)", moTaAnhNen: "Mô tả ảnh nền (alt)", tomTat: "Tóm tắt một câu",
  loiIch: "Câu nêu lợi ích (tiêu đề khối)", gioiThieu: "Giới thiệu", phuHop: "Phù hợp với", nhanDuoc: "Khách nhận được", viDu: "Ví dụ thực tế",
  nganh: "Ngành", tinhHuong: "Tình huống", aiLam: "AI làm gì", video: "Video", tep: "Tệp mp4", youtube: "Mã YouTube", anhBia: "Ảnh chờ video",
  thoiLuong: "Thời lượng (giây)", ghiChu: "Ghi chú", bieuTuong: "Biểu tượng", seo: "SEO", apDungTu: "Áp dụng từ", capNhat: "Cập nhật lần cuối",
  yChinh: "Ba ý chính trên banner", hinh: "Biểu tượng", muc: "Các mục", khoi: "Khối", chu: "Chữ", cot: "Tiêu đề cột", hang: "Các hàng",
  ds: "Danh sách", mau: "Màu", khi: "Mốc", doan: "Đoạn văn", tin: "Tin nhắn mẫu", cua: "Ai nói", viec: "Việc", ngay: "Số ngày",
  giaHan: "Gia hạn tối đa (ngày)", so: "Con số", chucDanh: "Chức danh", lienHe: "Liên hệ", tyLe: "Tỷ lệ", soTaiKhoan: "Số tài khoản",
  chuTaiKhoan: "Chủ tài khoản", nganHang: "Ngân hàng", ma: "Mã", giaTri: "Giá trị", kenh: "Kênh", gio: "Giờ", baiLienQuan: "Bài liên quan (slug bài viết)",
  mucDo: "Mức độ", haiCot: "Thẻ rộng hai cột",
  // Thông tin chung, menu
  tenDayDu: "Tên đầy đủ", urlGoc: "Địa chỉ web (https://...)", ngonNgu: "Ngôn ngữ", menuChinh: "Menu chính", chinhSach: "Liên kết chân trang",
  duongDan: "Đường dẫn", dangPhatTrien: "Đang phát triển (bấm chỉ hiện thông báo)", tenPhapLy: "Tên pháp lý trên giấy phép",
  maSoDoanhNghiep: "Mã số doanh nghiệp, nơi cấp", hotline: "Hotline", email: "Email", diaChi: "Địa chỉ", zalo: "Số Zalo (nút nổi)",
  messenger: "Tên trang Facebook (nút Messenger)", gioLamViec: "Giờ làm việc (mỗi dòng một mục)", mangXaHoi: "Mạng xã hội",
  facebook: "Facebook", tiktok: "TikTok", linkedin: "LinkedIn", videoGioiThieu: "Video giới thiệu chung",
};

export const TEN_KIEU_KHOI: Record<string, string> = {
  doan: "Đoạn văn", "luu-y": "Lưu ý", bang: "Bảng", "cac-buoc": "Các bước", "luoi-the": "Lưới thẻ", "khong-duoc": "Danh sách không được làm",
  "so-sanh": "So sánh hai bên", "moc-thoi-gian": "Mốc thời gian", "hoi-dap": "Hỏi đáp mẫu", "trang-thai": "Trạng thái", "thoi-han": "Biểu đồ thời hạn",
  "so-lon": "Con số lớn", "nguoi-phu-trach": "Người phụ trách", "dot-thanh-toan": "Các đợt thanh toán", "tai-khoan": "Tài khoản ngân hàng",
  "o-so": "Ô số liệu", "kenh-ho-tro": "Kênh hỗ trợ", "gio-lam-viec": "Giờ làm việc",
};

/** Ô chữ dài thì dùng ô nhiều dòng. */
export const KHOA_DAI = /^(noiDung|gioiThieu|moTa|chu|tinhHuong|aiLam|doan|dap)$/;
