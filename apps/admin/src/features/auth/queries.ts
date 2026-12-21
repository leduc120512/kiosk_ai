import { api } from "@/lib/api";

export interface NguoiDangNhap {
  id: string;
  taiKhoan: string;
  ten: string;
  phaiDoiMatKhau: boolean;
}

/** Người đang đăng nhập (thanh bên, trang đổi mật khẩu, mục Tài khoản). */
export function toi(): Promise<NguoiDangNhap> {
  return api<NguoiDangNhap>("/website/auth/toi");
}

/** Đã có tài khoản quản trị nào chưa (chưa có thì màn đăng nhập chỉ cách tạo tài khoản đầu tiên). */
export async function coTaiKhoan(): Promise<boolean> {
  return (await api<{ coTaiKhoan: boolean }>("/website/auth/trang-thai")).coTaiKhoan;
}
