/*
 * Loại hoạt động để lọc Nhật ký. Dòng nhật ký chỉ là một câu, nên phân loại theo phần câu đứng trước dấu “
 * (sau đó là tên bài, tên vị trí do người dùng đặt, có thể chứa bất kỳ chữ nào).
 */
export const LOAI_NHAT_KY = {
  "noi-dung": { ten: "Trang, giải pháp, chính sách", mau: "^[^“]*(mục Trang|giải pháp|chính sách|thông tin chung|dữ liệu gốc)" },
  "bai-viet": { ten: "Bài viết", mau: "^[^“]*(^|\\s)bài(\\s|$)" },
  anh: { ten: "Thư viện ảnh", mau: "^(sửa mô tả ảnh|tải ảnh|xoá ảnh)" },
  khach: { ten: "Khách liên hệ, nhận tin", mau: "^[^“]*(yêu cầu|nhận tin)" },
  "tuyen-dung": { ten: "Tuyển dụng", mau: "^[^“]*(hồ sơ|vị trí tuyển dụng)" },
  "tai-khoan": { ten: "Đăng nhập, tài khoản, phòng ban", mau: "^[^“]*(đăng nhập|mật khẩu|tài khoản|phòng ban)" },
  "xem-du-lieu": { ten: "Xem dữ liệu cá nhân", mau: "^(xem số điện thoại|xem email|tải CV|sao chép danh sách)" },
} as const;

export type LoaiNhatKy = keyof typeof LOAI_NHAT_KY;
export const laLoaiNhatKy = (v: unknown): v is LoaiNhatKy => typeof v === "string" && Object.hasOwn(LOAI_NHAT_KY, v);
