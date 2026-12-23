"use server";

import type { Video } from "@kiosk-ai/shared/types";
import { revalidatePath } from "next/cache";
import { api, hanhDong, layVe, maDuong, type Loi } from "@/lib/api";
import type { KetQua } from "@/lib/kieu";

/*
 * Thao tác bài viết: gọi backend (apps/api, /website/bai-viet). Backend kiểm dữ liệu, ghi MongoDB, ghi nhật ký.
 * Xoá là xoá mềm (trạng thái "da-xoa"), khôi phục được; id bài không bao giờ đổi.
 */

/** Phần người sửa gửi lên (mọi thứ khác máy chủ tự điền). */
export interface BaiGui {
  tieuDe: string;
  slug: string;
  tomTat: string;
  /** Các đoạn cách nhau một dòng trống. */
  noiDung: string;
  chuDe: string;
  anh: string;
  moTaAnh: string;
  bieuTuong: string;
  mauBia: string;
  noiBat: boolean;
  khongIndex: boolean;
  /** null: bài không có video. */
  video: Video | null;
  tacGia: string;
}

/** Lưu bài. `idBai` null là bài mới (id giữ cố định, đổi đường dẫn chỉ đổi trường slug, không xoá bản ghi). `dang`: true là đăng (hoặc cập nhật bài đang đăng), false là lưu nháp. `nen`: mốc lần sửa cuối của bản đang mở (mocSua), bỏ trống là lưu đè. */
export async function luuBai(idBai: string | null, g: BaiGui, dang: boolean, nen?: string): Promise<{ ok: true; id: string; thongBao: string } | Loi> {
  return layVe(async () => {
    const than = { bai: g, dang, nen };
    const { id } = idBai ? await api<{ id: string }>(`/website/bai-viet/${maDuong(idBai)}`, { method: "PUT", body: than }) : await api<{ id: string }>("/website/bai-viet", { body: than });
    revalidatePath("/", "layout");
    return { id, thongBao: dang ? "Đã xuất bản, web đã cập nhật." : "Đã lưu nháp." };
  });
}

/** Tiêu đề bài khác đang dùng đường dẫn này (null: còn trống). `bo`: bài đang sửa. */
export async function kiemDuongDan(slug: string, bo: string | null): Promise<{ ok: true; trung: string | null } | Loi> {
  return layVe(() => api<{ trung: string | null }>(`/website/bai-viet/kiem-duong-dan?${new URLSearchParams({ slug, bo: bo ?? "" })}`));
}

export type ViecBai = "dang" | "an" | "xoa" | "khoi-phuc";

const TEN_VIEC: Record<ViecBai, string> = { dang: "xuất bản", an: "ẩn", xoa: "xoá", "khoi-phuc": "khôi phục" };

/** Đổi trạng thái một hay nhiều bài. Bài không hợp lệ cho việc này thì bỏ qua. */
export async function doiTrangThaiBai(dsId: string[], viec: ViecBai): Promise<KetQua> {
  return hanhDong(async () => {
    const kq = await api<{ soBai: number; boQua: number }>("/website/bai-viet/trang-thai", { body: { ds: dsId.slice(0, 200), viec } });
    revalidatePath("/", "layout");
    return `Đã ${TEN_VIEC[viec]} ${kq.soBai} bài.${kq.boQua ? ` Bỏ qua ${kq.boQua} bài không hợp lệ.` : ""}`;
  });
}

/** Ghim, bỏ ghim Nổi bật (chỉ bài đang đăng). */
export async function ghimBai(id: string): Promise<KetQua> {
  return hanhDong(async () => {
    const { noiBat } = await api<{ noiBat: boolean }>(`/website/bai-viet/${maDuong(id)}/ghim`, { method: "POST" });
    revalidatePath("/bai-viet");
    return `${noiBat ? "Đã ghim" : "Đã bỏ ghim"} Nổi bật, web đã cập nhật.`;
  });
}
