"use server";

import { revalidatePath } from "next/cache";
import type { CauHinhSite, ChinhSach, GiaiPhap } from "@kiosk-ai/shared/types";
import { api, hanhDong, laSuaNoiKhac, LoiApi, maDuong } from "@/lib/api";
import type { KetQua } from "@/lib/kieu";

/*
 * Thao tác ghi bản ghi có nháp, xuất bản, phiên bản: giải pháp, chính sách, thông tin chung.
 * Mỗi action chỉ gọi backend: backend kiểm đăng nhập (token), kiểm dữ liệu, ghi MongoDB, ghi nhật ký.
 */

const LOAI = ["giai-phap", "chinh-sach", "cau-hinh"] as const;
type Loai = (typeof LOAI)[number];

/** Server action gọi thẳng được bằng POST: kiểm loại lúc chạy, không chỉ dựa vào kiểu TypeScript. */
function kiemLoai(loai: string): Loai {
  const l = LOAI.find((x) => x === loai);
  if (!l) throw new LoiApi(400, "BAD_REQUEST", "Loại bản ghi không hợp lệ.");
  return l;
}

/** Bị từ chối vì nơi khác vừa sửa thì cũng tải lại dữ liệu, để người dùng thấy bản mới mà chọn. */
async function goi<T>(duong: string, o: { method?: "PUT"; body: object }): Promise<T> {
  try {
    return await api<T>(duong, o);
  } catch (e) {
    if (laSuaNoiKhac(e)) revalidatePath("/", "layout");
    throw e;
  }
}

/** `nen`: mốc lần sửa cuối của bản đang mở (mocSua). Bỏ trống là chấp nhận lưu đè. */
export async function luuBanNhap(loai: Loai, slug: string, moi: GiaiPhap | ChinhSach | CauHinhSite, nen?: string): Promise<KetQua> {
  return hanhDong(async () => {
    const { conNhap } = await goi<{ conNhap: boolean }>(`/website/ban-ghi/${kiemLoai(loai)}/${maDuong(slug)}/ban-nhap`, { method: "PUT", body: { giaTri: moi, nen } });
    revalidatePath("/", "layout");
    return conNhap ? "Đã lưu nháp." : "Giống bản đang chạy, không còn nháp.";
  });
}

export async function xuatBan(loai: Loai, slug: string, nen?: string): Promise<KetQua> {
  return hanhDong(async () => {
    const { phienBan } = await goi<{ phienBan: number }>(`/website/ban-ghi/${kiemLoai(loai)}/${maDuong(slug)}/xuat-ban`, { body: { nen } });
    revalidatePath("/", "layout");
    return `Đã xuất bản bản ${phienBan}.`;
  });
}

export async function boBanNhap(loai: Loai, slug: string): Promise<KetQua> {
  return hanhDong(async () => {
    await api(`/website/ban-ghi/${kiemLoai(loai)}/${maDuong(slug)}/bo-nhap`, { method: "POST" });
    revalidatePath("/", "layout");
    return "Đã bỏ thay đổi.";
  });
}

/** Đổi thứ tự giải pháp (thứ tự trên menu, trang chủ, trang Giải pháp dịch vụ). */
export async function doiThuTuGiaiPhap(slug: string, huong: -1 | 1): Promise<KetQua> {
  return hanhDong(async () => {
    await api(`/website/ban-ghi/giai-phap/${maDuong(slug)}/thu-tu`, { body: { huong } });
    revalidatePath("/", "layout");
    return "Đã đổi thứ tự, web đã cập nhật.";
  });
}
