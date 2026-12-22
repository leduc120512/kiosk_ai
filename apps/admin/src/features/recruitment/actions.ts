"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import type { ViTriTuyenDung } from "@kiosk-ai/shared/types";
import { api, hanhDong, layVe, maDuong, type Loi } from "@/lib/api";
import type { KetQua } from "@/lib/kieu";

/*
 * Thao tác trên hồ sơ ứng tuyển, vị trí tuyển dụng. Chỉ gọi backend (module website-tuyen-dung);
 * backend kiểm dữ liệu, ghi lịch sử bản ghi và nhật ký chung.
 */

/* ---------- Hồ sơ ứng tuyển ---------- */

export interface XuLyHoSo {
  trangThai: string;
  /** Ngày dạng YYYY-MM-DD, giờ HH:MM. */
  phongVan: { ngay: string; gio: string; nguoi: string[]; diaDiem: string } | null;
  ketQua: { diem: string; nhanXet: string; lyDo: string };
  /** Mốc lần sửa cuối của bản đang mở (mocSua). Bỏ trống là lưu đè. */
  nen?: string;
}

export async function luuHoSo(maHs: string, moi: XuLyHoSo): Promise<KetQua> {
  return hanhDong(async () => {
    const kq = await api<{ thongBao: string }>(`/website/tuyen-dung/ho-so/${maDuong(maHs)}`, { method: "PATCH", body: moi });
    revalidatePath("/", "layout");
    return kq.thongBao;
  });
}

/** Mở hồ sơ "Mới" thì chuyển "Đã xem". Lỗi thì bỏ qua (lần mở sau thử lại). */
export async function danhDauDaXem(maHs: string): Promise<void> {
  try {
    const kq = await api<{ daDoi: boolean }>(`/website/tuyen-dung/ho-so/${maDuong(maHs)}/da-xem`, { method: "POST" });
    if (kq.daDoi) revalidatePath("/", "layout");
  } catch (e) {
    unstable_rethrow(e);
  }
}

/* ---------- Vị trí tuyển dụng ---------- */

export interface ViTriGui {
  giaTri: ViTriTuyenDung;
  trangThai: string;
  soLuong: number;
  lyDo: string;
  /** Như XuLyHoSo.nen. */
  nen?: string;
}

export async function luuViTri(idCu: string | null, g: ViTriGui): Promise<{ ok: true; id: string; thongBao: string } | Loi> {
  return layVe(async () => {
    const kq = idCu
      ? await api<{ id: string; thongBao: string }>(`/website/tuyen-dung/vi-tri/${maDuong(idCu)}`, { method: "PUT", body: g })
      : await api<{ id: string; thongBao: string }>("/website/tuyen-dung/vi-tri", { method: "POST", body: g });
    revalidatePath("/", "layout");
    return kq;
  });
}
