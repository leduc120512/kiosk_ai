import { z } from "zod";

/* Luật mật khẩu mới (theo NIST: đủ dài, không giống tên đăng nhập; không bắt ghép ký tự đặc biệt). Form và backend dùng chung. */

export const MAT_KHAU_TOI_THIEU = 10;
export const MAT_KHAU_TOI_DA = 200;

export const matKhauMoiSchema = (taiKhoan: string) =>
  z
    .string()
    .min(MAT_KHAU_TOI_THIEU, `Mật khẩu cần ít nhất ${MAT_KHAU_TOI_THIEU} ký tự.`)
    .max(MAT_KHAU_TOI_DA, `Mật khẩu dài tối đa ${MAT_KHAU_TOI_DA} ký tự.`)
    .refine((v) => v.trim(), "Mật khẩu không được chỉ có khoảng trắng.")
    .refine((v) => !taiKhoan || !v.toLowerCase().includes(taiKhoan.toLowerCase()), "Mật khẩu không được chứa tên đăng nhập.")
    .refine((v) => new Set(v).size >= 4, "Mật khẩu quá đơn giản (lặp lại vài ký tự).");
