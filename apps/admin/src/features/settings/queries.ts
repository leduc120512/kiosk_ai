import type { PhongBanLuu } from "@kiosk-ai/shared/types";
import { api } from "@/lib/api";

/*
 * Đọc phòng ban (thành viên, email nhận thư báo, tài khoản gửi thư) cho trang Thông tin, và danh sách người
 * nhận việc cho trang Liên hệ, Tuyển dụng. Gọi backend (module website-phong-ban).
 */

/** Phòng ban, người nhận việc đều ít dòng: lấy một lần tối đa 200. */
const MOT_LAN = 200;

export type PhongBan = Omit<PhongBanLuu, "smtpMatKhau"> & { thanhVien: string[] };

export function dsPhongBan() {
  return api<PhongBan[]>("/website/phong-ban", { query: { limit: MOT_LAN } });
}

/** Máy chủ backend đã khai khoá mã hoá mật khẩu SMTP chưa. */
export async function coKhoaMaHoa() {
  return (await api<{ coKhoaMaHoa: boolean }>("/website/phong-ban/ma-hoa")).coKhoaMaHoa;
}

/** Người nhận việc (giao yêu cầu, phỏng vấn): thành viên của mọi phòng ban. */
export function dsNguoiNhanViec() {
  return api<string[]>("/website/phong-ban/nguoi", { query: { limit: MOT_LAN } });
}
