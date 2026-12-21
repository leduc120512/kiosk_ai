"use server";

import { revalidatePath } from "next/cache";
import { api, hanhDong } from "@/lib/api";
import type { KetQua } from "@/lib/kieu";

/*
 * Nạp dữ liệu gốc lần đầu (cơ sở dữ liệu trống), như bước cài đặt của WordPress.
 * Chỉ gọi backend: backend kiểm đăng nhập (token), ghi MongoDB, ghi nhật ký.
 */

interface KetQuaNap {
  trang: number;
  chu: number;
  giaiPhap: number;
  chinhSach: number;
  baiViet: number;
  viTri: number;
  anh: number;
}

export async function napDuLieu(): Promise<KetQua> {
  return hanhDong(async () => {
    const kq = await api<KetQuaNap>("/website/nap-du-lieu", { body: {} });
    revalidatePath("/", "layout");
    return `Đã nạp ${kq.chu} ô chữ, ${kq.giaiPhap} giải pháp, ${kq.chinhSach} chính sách, ${kq.baiViet} bài viết, ${kq.viTri} vị trí, ${kq.anh} ảnh.`;
  });
}
