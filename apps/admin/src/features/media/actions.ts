"use server";

import { revalidatePath } from "next/cache";
import { api, hanhDong } from "@/lib/api";
import type { KetQua } from "@/lib/kieu";

/*
 * Thao tác thư viện ảnh: gọi backend (apps/api, /website/anh). Backend kiểm ảnh (chỉ .webp thật, dưới 1 MB),
 * ghi tệp vào thư mục ảnh của web (không ghi đè), ghi MongoDB và nhật ký. Xoá là xoá mềm, tệp vẫn giữ.
 */

export async function suaAlt(duong: string, alt: string): Promise<KetQua> {
  return hanhDong(async () => {
    await api("/website/anh/alt", { method: "PATCH", body: { duong, alt } });
    revalidatePath("/thu-vien");
    return "Đã lưu mô tả. Chỗ nào chọn ảnh này về sau sẽ gợi ý mô tả này.";
  });
}

/** Tải ảnh lên thư mục ảnh của web. Không ghi đè tệp đã có (trùng tên thì thêm số). */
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
    revalidatePath("/", "layout");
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
