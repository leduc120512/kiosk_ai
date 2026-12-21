import { timingSafeEqual } from "node:crypto";
import { env } from "../../config/env.js";
import { unauthorized } from "../../lib/http.js";

/** Tên người dùng ghi vào nhật ký khi máy dev chưa khai tài khoản. */
export const TEN_MAY_DEV = "Quản trị (máy dev)";

const giong = (a: string, b: string): boolean => {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Máy dev chưa khai tài khoản thì vào thẳng. Bản chạy thật hay máy nghe ngoài localhost luôn phải có tài khoản (env.ts đã kiểm, thiếu thì không khởi động). */
export const coTaiKhoan = (): boolean => env.QUAN_TRI_TAI_KHOAN !== "" && env.QUAN_TRI_MAT_KHAU !== "";

/**
 * Kiểm tài khoản quản trị tạm (biến môi trường). Gộp vào ERP thì bỏ module này, dùng /auth/login của ERP:
 * token ERP có cùng dạng (sub, role), các route website dùng chung requireAuth.
 */
export function kiemDangNhap(taiKhoan: string, matKhau: string): { sub: string; ten: string; role: "admin" } {
  if (!coTaiKhoan()) return { sub: "may-dev", ten: TEN_MAY_DEV, role: "admin" };
  // So cả hai rồi mới kết luận, không dừng sớm (chống đoán theo thời gian).
  const dungTk = giong(taiKhoan, env.QUAN_TRI_TAI_KHOAN);
  const dungMk = giong(matKhau, env.QUAN_TRI_MAT_KHAU);
  if (!dungTk || !dungMk) throw unauthorized("Sai tài khoản hoặc mật khẩu.");
  return { sub: taiKhoan, ten: taiKhoan, role: "admin" };
}
