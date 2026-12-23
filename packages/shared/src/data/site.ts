import type { CauHinhSite } from "../types";
import { VIDEO_GIOI_THIEU } from "./video";

/** Cấu hình site tĩnh. Khi có backend có thể chuyển sang API cấu hình. */
export const CAU_HINH_SITE: CauHinhSite = {
  ten: "Kiosk AI",
  tenDayDu: "Kiosk AI, Giải pháp Công nghệ số",
  moTa: "Trợ lý AI gắn vào phần mềm có sẵn, kiosk tự phục vụ và AI đọc chứng từ cho doanh nghiệp.",
  // Chưa có domain: điền khi chốt. Còn là localhost thì web tự lấy NEXT_PUBLIC_SITE_URL (xem utils/dia-chi-web.ts).
  urlGoc: "http://localhost:3050",
  ngonNgu: "vi",
  menuChinh: [
    { nhan: "Trang chủ", duongDan: "/" },
    { nhan: "Giới thiệu", duongDan: "/ve-chung-toi" },
    { nhan: "Giải pháp dịch vụ", duongDan: "/giai-phap" },
    { nhan: "Bảng giá", duongDan: "/#goi" },
    { nhan: "Tin tức", duongDan: "/tin-tuc" },
    { nhan: "Tuyển dụng", duongDan: "/tuyen-dung" },
  ],
  lienHe: {
    tenPhapLy: "",
    maSoDoanhNghiep: "",
    hotline: "Điền sau",
    email: "Điền sau",
    // Tháng 7/2025 Hà Nội bỏ cấp quận: 136 Hồ Tùng Mậu (khu Goldmark City) thuộc phường Phú Diễn.
    diaChi: "136 Hồ Tùng Mậu, phường Phú Diễn, TP. Hà Nội",
    // Điền khi có: zalo là số điện thoại Zalo, messenger là tên trang Facebook.
    zalo: "",
    messenger: "",
    gioLamViec: ["Thứ 2 đến Thứ 6: 8h00 đến 17h30", "Thứ 7: 8h00 đến 12h00"],
    mangXaHoi: { facebook: "", youtube: "", tiktok: "", linkedin: "" },
  },
  chinhSach: [
    { nhan: "Điều khoản dịch vụ", duongDan: "/dieu-khoan-dich-vu" },
    { nhan: "Chính sách bảo mật thông tin", duongDan: "/chinh-sach-bao-mat" },
    { nhan: "Bảo vệ dữ liệu cá nhân", duongDan: "/bao-ve-du-lieu-ca-nhan" },
    { nhan: "Chính sách thanh toán", duongDan: "/chinh-sach-thanh-toan" },
    { nhan: "Chính sách dùng thử", duongDan: "/chinh-sach-dung-thu" },
    { nhan: "Hỗ trợ và bảo hành", duongDan: "/ho-tro-bao-hanh" },
    { nhan: "Huỷ dịch vụ và hoàn tiền", duongDan: "/huy-dich-vu-hoan-tien" },
  ],
  videoGioiThieu: VIDEO_GIOI_THIEU,
};
