import { boDau } from "./tim-chu";

/* Hằng số, hàm của phần quản trị website dùng ở cả backend và trang quản trị. */

/** Nhu cầu khách chọn, và phòng ban nhận thư báo của nhu cầu đó (_id trong phong_ban). */
export const PHONG_BAN_THEO_NHU_CAU: Record<string, string> = {
  "Trợ lý AI cho phần mềm": "tu-van",
  "Kiosk AI": "tu-van",
  "AI đọc chứng từ": "tu-van",
  "Xây AI riêng": "tu-van",
  "Chưa rõ, cần tư vấn": "tu-van",
};

/** Chữ để tìm (bỏ dấu, chữ thường). */
export const chuTim = (...phan: (string | undefined)[]) => boDau(phan.filter(Boolean).join(" "));

/** Chuyên mục bài viết (giống ô lọc ở trang Tin tức). */
export const CHU_DE_BAI = ["Tin công ty", "Kiến thức AI", "Câu chuyện triển khai", "Dữ liệu và bảo mật", "Sự kiện"];

export const KHOA_BIEU_TUONG = ["benhvien", "nganhang", "hanhchinh", "banle", "giaoduc", "sanxuat", "chat", "kenh", "kiosk", "chungtu", "agent", "dulieu", "khien", "bieudo", "mat", "lop", "ma", "nguoi", "tainghe", "sach", "vi", "dongho", "tim", "tenlua", "vong", "phichcam", "lich", "sao", "khoa", "danhsach", "qua"] as const;
export const MAU_BIA = { xanh: "Xanh", toi: "Tối", nhat: "Nhạt", xam: "Xám" } as const;

/** Độ dài tối đa của đường dẫn bài viết. */
export const SLUG_TOI_DA = 100;

/** Đường dẫn từ tiêu đề: bỏ thẻ HTML, bỏ dấu, nối gạch ngang, không kết thúc bằng gạch khi bị cắt. */
export const taoSlug = (v: string, toiDa = SLUG_TOI_DA) =>
  boDau(v.replace(/<\/?[a-z][^>]*>/gi, " ").replace(/&(?:[a-z]+|#\d+);/gi, " "))
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, toiDa + 1)
    .replace(/^-+/, "")
    .slice(0, toiDa)
    .replace(/-+$/, "");

/**
 * Tiền tố đường dẫn của ảnh tải lên ở quản trị (lưu trong MongoDB, vd `/kho-anh/tai-len/anh.webp`). Tệp nằm ở kho riêng của backend,
 * phát công khai ở `<cổng công khai>/anh/...` (vd http://localhost:3070/website/cong/anh/tai-len/anh.webp). Web và quản trị đổi
 * tiền tố này sang địa chỉ đó. Ảnh giao diện `/images/...` vẫn nằm trong code web.
 */
export const TIEN_TO_KHO_ANH = "/kho-anh/";

/**
 * Khoá gọi route làm mới trang của web (apps/web /api/lam-moi), CHỈ dùng trên máy dev khi chưa khai LAM_MOI_KHOA.
 * Công khai trong mã nên bản chạy thật không bao giờ dùng (hai bên bắt buộc khai LAM_MOI_KHOA riêng).
 */
export const LAM_MOI_KHOA_DEV = "kiosk-lam-moi-chi-dung-tren-may-dev";
