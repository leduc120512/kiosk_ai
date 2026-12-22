const MUI_GIO = "Asia/Ho_Chi_Minh";
const NGAY = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: MUI_GIO });
const GIO = new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: MUI_GIO });

/** Ngày kiểu Việt Nam: 19/12/2026. */
export const ngay = (d: Date | string | null | undefined) => (d ? NGAY.format(new Date(d)) : "");

/** Ngày giờ kiểu Việt Nam, ngày đứng trước cho dễ dò theo cột: 19/12/2026 10:25. */
export const ngayGio = (d: Date | null | undefined) => (d ? `${NGAY.format(d)} ${GIO.format(d)}` : "");

/** Tên người làm để hiện ra: việc chạy bằng lệnh trên máy chủ chỉ ghi "Hệ thống", bỏ tên lệnh trong ngoặc. */
export const tenNguoiLam = (ai: string) => ai.replace(/\s*\(lệnh[^)]*\)$/, "");
