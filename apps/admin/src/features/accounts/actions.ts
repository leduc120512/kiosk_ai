"use server";

import { revalidatePath } from "next/cache";
import { api, hanhDong, maDuong } from "@/lib/api";
import type { KetQua } from "@/lib/kieu";

/*
 * Quản lý tài khoản quản trị. Chỉ gọi backend (module website-auth, route /website/tai-khoan): backend kiểm luật mật khẩu,
 * chặn tự khoá, tự xoá, đăng xuất người bị khoá, ghi nhật ký.
 */

const xong = (thongBao: string) => {
  revalidatePath("/tai-khoan");
  return thongBao;
};

export async function taoTaiKhoan(g: { taiKhoan: string; hoTen: string; matKhau: string }): Promise<KetQua> {
  return hanhDong(async () => xong((await api<{ thongBao: string }>("/website/tai-khoan", { body: g })).thongBao));
}

export async function doiHoTen(id: string, hoTen: string): Promise<KetQua> {
  return hanhDong(async () => xong((await api<{ thongBao: string }>(`/website/tai-khoan/${maDuong(id)}`, { method: "PATCH", body: { hoTen } })).thongBao));
}

export async function datLaiMatKhau(id: string, matKhau: string): Promise<KetQua> {
  return hanhDong(async () => xong((await api<{ thongBao: string }>(`/website/tai-khoan/${maDuong(id)}/dat-lai-mat-khau`, { body: { matKhau } })).thongBao));
}

export async function khoaTaiKhoan(id: string, khoa: boolean): Promise<KetQua> {
  return hanhDong(async () => xong((await api<{ thongBao: string }>(`/website/tai-khoan/${maDuong(id)}/${khoa ? "khoa" : "mo-khoa"}`, { method: "POST" })).thongBao));
}

export async function xoaTaiKhoan(id: string): Promise<KetQua> {
  return hanhDong(async () => xong((await api<{ thongBao: string }>(`/website/tai-khoan/${maDuong(id)}`, { method: "DELETE" })).thongBao));
}
