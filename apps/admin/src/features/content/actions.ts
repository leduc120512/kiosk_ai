"use server";

import { revalidatePath } from "next/cache";
import { api, hanhDong, laSuaNoiKhac, layVe, maDuong, type Loi } from "@/lib/api";
import type { ChoSua, DongDanhSach, KetQua } from "@/lib/kieu";

/*
 * Thao tác ghi của mục Trang: ô chữ, danh sách lặp, xuất bản, bỏ mọi nháp.
 * Mỗi action chỉ gọi backend: backend kiểm đăng nhập (token), kiểm dữ liệu, ghi MongoDB, ghi nhật ký.
 */

/** Ghi nháp. Bị từ chối vì nơi khác vừa sửa thì cũng tải lại dữ liệu, để người dùng thấy bản mới mà chọn. */
async function ghiNhap(duong: string, body: object): Promise<void> {
  try {
    await api(duong, { method: "PUT", body });
  } catch (e) {
    if (laSuaNoiKhac(e)) revalidatePath("/", "layout");
    throw e;
  }
  revalidatePath("/", "layout");
}

/* ---------- Ô chữ ---------- */

/** `nen`: chữ người dùng thấy lúc bắt đầu sửa. Khác bản hiện có thì backend không ghi đè, trả `trung`. */
export async function luuChu(id: string, moi: string, nen?: string): Promise<KetQua> {
  return hanhDong(() => ghiNhap(`/website/noi-dung/chu/${maDuong(id)}`, { giaTri: moi, nen }));
}

export async function hoanTacChu(id: string): Promise<KetQua> {
  return hanhDong(async () => {
    await api(`/website/noi-dung/chu/${maDuong(id)}/hoan-tac`, { method: "POST" });
    revalidatePath("/", "layout");
  });
}

/* ---------- Danh sách lặp ---------- */

export async function luuDanhSach(id: string, dong: DongDanhSach[], nen?: DongDanhSach[]): Promise<KetQua> {
  return hanhDong(() => ghiNhap(`/website/noi-dung/danh-sach/${maDuong(id)}`, { dong, nen }));
}

export async function hoanTacDanhSach(id: string): Promise<KetQua> {
  return hanhDong(async () => {
    await api(`/website/noi-dung/danh-sach/${maDuong(id)}/hoan-tac`, { method: "POST" });
    revalidatePath("/", "layout");
  });
}

/* ---------- Xuất bản, bỏ mọi nháp ---------- */

/** Mọi chỗ sửa đang chờ, kèm chữ cũ, chữ mới. */
export async function dsChoXuatBan(): Promise<{ ok: true; ds: ChoSua[] } | Loi> {
  return layVe(async () => ({ ds: await api<ChoSua[]>("/website/noi-dung/cho-xuat-ban") }));
}

/** Xuất bản đúng các chỗ người dùng đã xem và chọn. */
export async function xuatBanNoiDung(ids: string[]): Promise<KetQua> {
  return hanhDong(async () => {
    const { soCho } = await api<{ soCho: number }>("/website/noi-dung/xuat-ban", { body: { ids } });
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

/* ---------- Nhật ký: xem lại, khôi phục chữ cũ ---------- */

export async function layChiTietNhatKy(id: string): Promise<{ ok: true; ds: ChoSua[] } | Loi> {
  return layVe(async () => ({ ds: await api<ChoSua[]>(`/website/nhat-ky/${maDuong(id)}`) }));
}

/** Đưa chữ cũ của một lần xuất bản về bản nháp (web chưa đổi). */
export async function khoiPhucChu(nhatKyId: string): Promise<KetQua> {
  return hanhDong(async () => {
    const { thongBao } = await api<{ thongBao: string }>("/website/noi-dung/khoi-phuc", { body: { nhatKyId } });
    revalidatePath("/", "layout");
    return thongBao;
  });
}
