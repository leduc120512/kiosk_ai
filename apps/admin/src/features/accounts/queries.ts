import { apiTrang } from "@/lib/api";
import type { TaiKhoan } from "@/lib/kieu";
import type { Trang } from "@/lib/phan-trang";

/** Danh sách tài khoản quản trị (chưa xoá), cũ trước mới sau. */
export function dsTaiKhoan(trang: number): Promise<Trang<TaiKhoan>> {
  return apiTrang<TaiKhoan>("/website/tai-khoan", trang);
}
