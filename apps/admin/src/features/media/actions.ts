"use server";

import { revalidatePath } from "next/cache";
import { api, hanhDong, layVe, type Loi } from "@/lib/api";
import { dsAnh } from "./queries";
import type { KetQua } from "@/lib/kieu";

/*
 * Thao tác thư viện ảnh: gọi backend (apps/api, /website/anh). Backend kiểm ảnh (chỉ .webp thật, dưới 1 MB),
 * ghi tệp vào kho ảnh của backend (không ghi đè), ghi MongoDB và nhật ký. Xoá là xoá mềm, tệp vẫn giữ.
 */

export async function suaAlt(duong: string, alt: string): Promise<KetQua> {
  return hanhDong(async () => {
    await api("/website/anh/alt", { method: "PATCH", body: { duong, alt } });
    revalidatePath("/thu-vien");
    return "Đã lưu mô tả. Chỗ nào chọn ảnh này về sau sẽ gợi ý mô tả này.";
  });
}

/** Tải MỘT ảnh lên kho ảnh của backend (tải nhiều ảnh thì gọi lần lượt, xong hết trình duyệt mới làm mới trang). Trùng tên thì thêm số, không ghi đè. */
export async function taiAnh(fd: FormData): Promise<KetQua> {
  const tep = fd.get("tep");
  if (!(tep instanceof File) || !tep.size) return { ok: false, loi: "Chọn một tệp ảnh." };
  return hanhDong(async () => {
    // Gửi lại đúng ba phần backend cần (phần chữ trước, tệp sau).
    const gui = new FormData();
    gui.set("thuMuc", String(fd.get("thuMuc") ?? ""));
    gui.set("alt", String(fd.get("alt") ?? ""));
    gui.set("tep", tep, tep.name);
    const { duong } = await api<{ duong: string }>("/website/anh", { form: gui });
    return `Đã tải lên ${duong}.`;
  });
}

/** Xoá mềm ảnh khỏi thư viện (tệp giữ nguyên). Ảnh đang dùng thì backend không cho xoá. */
export async function xoaAnh(duong: string): Promise<KetQua> {
  return hanhDong(async () => {
    await api("/website/anh", { method: "DELETE", query: { duong } });
    revalidatePath("/", "layout");
    return "Đã xoá khỏi thư viện.";
  });
}

/** Danh sách ảnh để chọn trong form (lấy khi mở hộp chọn, không tải sẵn theo trang). */
export async function layAnhChon(): Promise<{ ok: true; ds: { duong: string; ten: string; thuMuc: string; alt: string }[] } | Loi> {
  return layVe(async () => ({ ds: (await dsAnh()).map((a) => ({ duong: a.duong, ten: a.ten, thuMuc: a.thuMuc, alt: a.alt })) }));
}

export interface VideoChon {
  duong: string;
  ten: string;
  kichThuoc: number;
}

/** Video đã tải lên, mới nhất trước (lấy khi mở phần chọn video). */
export async function layVideoChon(): Promise<{ ok: true; ds: VideoChon[] } | Loi> {
  return layVe(async () => ({ ds: await api<VideoChon[]>("/website/video", { query: { limit: 200 } }) }));
}

/** Mở một lần tải video: backend giữ chỗ đường dẫn, trả cỡ mỗi phần. */
export async function moTaiVideo(tenTep: string, kichThuoc: number): Promise<{ ok: true; duong: string; coPhan: number } | Loi> {
  return layVe(() => api<{ duong: string; coPhan: number }>("/website/video", { body: { tenTep, kichThuoc } }));
}

/** Gửi một phần video (ô `duong`, `i`, tệp `tep`). Cắt phần để không vượt giới hạn thân yêu cầu của máy chủ. */
export async function taiPhanVideo(fd: FormData): Promise<KetQua> {
  const tep = fd.get("tep");
  if (!(tep instanceof File) || !tep.size) return { ok: false, loi: "Thiếu phần video." };
  return hanhDong(async () => {
    const gui = new FormData();
    gui.set("duong", String(fd.get("duong") ?? ""));
    gui.set("i", String(fd.get("i") ?? ""));
    gui.set("tep", tep, "phan");
    await api("/website/video/phan", { form: gui });
  });
}

export async function xongTaiVideo(duong: string): Promise<KetQua> {
  return hanhDong(async () => {
    await api("/website/video/xong", { body: { duong } });
    return "Đã tải video lên.";
  });
}
