"use server";

import { revalidatePath } from "next/cache";
import { api, layVe, maDuong, type Loi } from "./api";

/*
 * Số điện thoại đầy đủ của khách (yêu cầu tư vấn ở Liên hệ, hồ sơ ở Tuyển dụng), dùng cho nút SoDienThoai.
 * Backend chỉ trả số đã che ở các API khác; lấy số đầy đủ thì backend ghi lại ai đã xem vào lịch sử bản ghi và nhật ký.
 */

export async function layVaGhiSo(loai: "yeu-cau" | "ho-so", maBg: string): Promise<{ ok: true; so: string } | Loi> {
  return layVe(async () => {
    const duong =
      loai === "yeu-cau" ? `/website/khach/yeu-cau/${maDuong(maBg)}/so-dien-thoai` : `/website/tuyen-dung/ho-so/${maDuong(maBg)}/so-dien-thoai`;
    const kq = await api<{ so: string }>(duong, { method: "POST" });
    revalidatePath(loai === "yeu-cau" ? `/lien-he/${maBg}` : `/tuyen-dung/ho-so/${maBg}`);
    return kq;
  });
}

/** Email đầy đủ của một ứng viên (danh sách, chi tiết chỉ có email đã che). */
export async function layVaGhiEmail(maHs: string): Promise<{ ok: true; so: string } | Loi> {
  return layVe(async () => {
    const { email } = await api<{ email: string }>(`/website/tuyen-dung/ho-so/${maDuong(maHs)}/email`, { method: "POST" });
    revalidatePath(`/tuyen-dung/ho-so/${maHs}`);
    return { so: email };
  });
}
