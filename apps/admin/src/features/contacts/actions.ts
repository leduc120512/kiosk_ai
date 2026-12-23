"use server";

import { revalidatePath } from "next/cache";
import { api, hanhDong, layVe, maDuong, type Loi } from "@/lib/api";
import type { KetQua, YeuCauLuu } from "@/lib/kieu";

/*
 * Thao tác trên yêu cầu tư vấn, đăng ký nhận tin. Chỉ gọi backend (module website-khach);
 * backend kiểm dữ liệu, ghi lịch sử bản ghi và nhật ký chung.
 */

export interface XuLyYeuCau {
  trangThai: string;
  phuTrach: string;
  ghiChu: string;
  /** Mốc lần sửa cuối của bản đang mở (mocSua). Bỏ trống là lưu đè. */
  nen?: string;
}

export async function luuYeuCau(maYc: string, moi: XuLyYeuCau): Promise<KetQua> {
  return hanhDong(async () => {
    const kq = await api<{ thongBao: string }>(`/website/khach/yeu-cau/${maDuong(maYc)}`, { method: "PATCH", body: moi });
    revalidatePath("/", "layout");
    return kq.thongBao;
  });
}

/** Mọi email đang nhận tin (để dán vào BCC), có ghi nhật ký. */
export async function layEmailNhanTin(): Promise<{ ok: true; ds: string[]; tong: number } | Loi> {
  return layVe(() => api<{ ds: string[]; tong: number }>("/website/khach/nhan-tin/chep-email", { method: "POST" }));
}

export async function huyNhanTin(email: string): Promise<KetQua> {
  return hanhDong(async () => {
    const kq = await api<{ thongBao: string }>("/website/khach/nhan-tin/huy", { body: { email } });
    revalidatePath("/lien-he");
    return kq.thongBao;
  });
}

export type YeuCauMoi = Pick<YeuCauLuu, "_id" | "hoTen" | "nhuCau" | "luc">;

/** 5 yêu cầu khách mới nhất chưa xử lý, cho chuông ở đầu trang. */
export async function layYeuCauMoi(): Promise<{ ok: true; ds: YeuCauMoi[] } | Loi> {
  return layVe(async () => ({ ds: (await api<YeuCauMoi[]>("/website/khach/yeu-cau", { query: { tt: "moi", limit: 5 } })).map(({ _id, hoTen, nhuCau, luc }) => ({ _id, hoTen, nhuCau, luc })) }));
}
