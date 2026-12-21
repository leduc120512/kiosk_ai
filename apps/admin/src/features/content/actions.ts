"use server";

import { revalidatePath } from "next/cache";
import { api, hanhDong, maDuong } from "@/lib/api";
import type { DongDanhSach, KetQua } from "@/lib/kieu";

/*
 * Thao tác ghi của Trang web: ô chữ, danh sách lặp, xuất bản, bỏ mọi nháp.
 * Mỗi action chỉ gọi backend: backend kiểm đăng nhập (token), kiểm dữ liệu, ghi MongoDB, ghi nhật ký.
 */

/* ---------- Ô chữ ---------- */

export async function luuChu(id: string, moi: string): Promise<KetQua> {
  return hanhDong(async () => {
    await api(`/website/noi-dung/chu/${maDuong(id)}`, { method: "PUT", body: { giaTri: moi } });
    revalidatePath("/", "layout");
  });
}

export async function hoanTacChu(id: string): Promise<KetQua> {
  return hanhDong(async () => {
    await api(`/website/noi-dung/chu/${maDuong(id)}/hoan-tac`, { method: "POST" });
    revalidatePath("/", "layout");
  });
}

/* ---------- Danh sách lặp ---------- */

export async function luuDanhSach(id: string, dong: DongDanhSach[]): Promise<KetQua> {
  return hanhDong(async () => {
    await api(`/website/noi-dung/danh-sach/${maDuong(id)}`, { method: "PUT", body: { dong } });
    revalidatePath("/", "layout");
  });
}

export async function hoanTacDanhSach(id: string): Promise<KetQua> {
  return hanhDong(async () => {
    await api(`/website/noi-dung/danh-sach/${maDuong(id)}/hoan-tac`, { method: "POST" });
    revalidatePath("/", "layout");
  });
}

/* ---------- Xuất bản, bỏ mọi nháp ---------- */

export async function xuatBanNoiDung(): Promise<KetQua> {
  return hanhDong(async () => {
    const { soCho } = await api<{ soCho: number }>("/website/noi-dung/xuat-ban", { method: "POST" });
    revalidatePath("/", "layout");
    return `Đã xuất bản ${soCho} chỗ sửa.`;
  });
}

export async function boNhapNoiDung(): Promise<KetQua> {
  return hanhDong(async () => {
    await api("/website/noi-dung/bo-nhap", { method: "POST" });
    revalidatePath("/", "layout");
    return "Đã bỏ mọi chỗ sửa. Web giữ nguyên chữ đang chạy.";
  });
}
